import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Platform, ActivityIndicator, Modal,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSupabase } from '../../context/SupabaseContext';
import { fetchAbsensiMahasiswaPerMatkul, type AbsensiPerMatkul } from '../../services/absensiApi';
import { fetchNilaiTugasMahasiswa } from '../../services/lmsApi';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import { outerContainerStyle, innerContainerStyle } from '../../utils/responsive';
import { formatTanggalAbsensi } from '../../utils/qrAbsensi';
import type { NilaiTugasHistori } from '../../services/tugasApi';

const PRIMARY = '#10B981';

type TabType = 'absensi' | 'nilai_tugas';

const getGradeLetter = (n: number) => {
  if (n >= 85) return 'A';
  if (n >= 70) return 'B';
  if (n >= 55) return 'C';
  if (n >= 40) return 'D';
  return 'E';
};

const getGradeColor = (n: number) => {
  if (n >= 70) return '#10B981';
  if (n >= 55) return '#F59E0B';
  return '#EF4444';
};

const getStatusCfg = (s: string) => {
  switch (s) {
    case 'hadir': return { label: 'Hadir',  color: '#10B981', bg: '#ECFDF5' };
    case 'izin':  return { label: 'Izin',   color: '#3B82F6', bg: '#EFF6FF' };
    case 'sakit': return { label: 'Sakit',  color: '#F59E0B', bg: '#FFFBEB' };
    case 'alfa':  return { label: 'Alfa',   color: '#EF4444', bg: '#FEF2F2' };
    default:      return { label: s,        color: '#64748B', bg: '#F1F5F9' };
  }
};

const formatDate = (s: string) => {
  const d = new Date(s);
  if (isNaN(d.getTime())) return s;
  const days   = ['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agt','Sep','Okt','Nov','Des'];
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

const getTipeLabel = (t: string) => {
  if (t === 'link_drive')   return 'Drive';
  if (t === 'link_youtube') return 'YouTube';
  return 'PDF';
};

const MahasiswaHistoriScreen = () => {
  const { user } = useSupabase();
  const [activeTab, setActiveTab] = useState<TabType>('absensi');

  // ── Absensi per matkul ───────────────────────────────────────────────────
  const [absensiPerMatkul, setAbsensiPerMatkul] = useState<AbsensiPerMatkul[]>([]);
  const [loadingAbsensi, setLoadingAbsensi] = useState(true);

  // Detail modal absensi
  const [detailModal, setDetailModal] = useState(false);
  const [detailMatkul, setDetailMatkul] = useState<AbsensiPerMatkul | null>(null);

  // ── Nilai tugas per matkul ───────────────────────────────────────────────
  const [nilaiTugas, setNilaiTugas] = useState<NilaiTugasHistori[]>([]);
  const [loadingNilai, setLoadingNilai] = useState(true);

  // Matkul filter untuk tab nilai
  const [selectedMatkulFilter, setSelectedMatkulFilter] = useState<string | null>(null);

  // ── Badge "nilai baru" — hilang setelah tab dibuka ───────────────────────
  // Menyimpan jumlah nilai yang sudah dilihat agar badge bisa dihitung
  const [seenNilaiCount, setSeenNilaiCount] = useState<number>(0);
  const storageKey = user?.id ? `seen_nilai_count_${user.id}` : null;

  // Load jumlah yang sudah pernah dilihat dari storage
  const loadSeenCount = useCallback(async () => {
    if (!storageKey) return;
    try {
      const val = await AsyncStorage.getItem(storageKey);
      setSeenNilaiCount(val ? parseInt(val, 10) : 0);
    } catch { /* ignore */ }
  }, [storageKey]);

  // Tandai sudah dilihat — simpan jumlah dinilai saat ini
  const markNilaiAsSeen = useCallback(async (totalDinilai: number) => {
    if (!storageKey) return;
    try {
      await AsyncStorage.setItem(storageKey, String(totalDinilai));
      setSeenNilaiCount(totalDinilai);
    } catch { /* ignore */ }
  }, [storageKey]);

  // ── Load ─────────────────────────────────────────────────────────────────
  const loadAbsensi = useCallback(async () => {
    if (!user?.id) return;
    try {
      setAbsensiPerMatkul(await fetchAbsensiMahasiswaPerMatkul(user.id));
    } finally {
      setLoadingAbsensi(false);
    }
  }, [user?.id]);

  const loadNilai = useCallback(async () => {
    if (!user?.id) return;
    try {
      setNilaiTugas(await fetchNilaiTugasMahasiswa(user.id));
    } finally {
      setLoadingNilai(false);
    }
  }, [user?.id]);

  useFocusEffect(useCallback(() => {
    setLoadingAbsensi(true);
    setLoadingNilai(true);
    loadAbsensi();
    loadNilai();
    loadSeenCount();
  }, [loadAbsensi, loadNilai, loadSeenCount]));

  useRealtimeRefresh(['absensi', 'jadwal'], loadAbsensi, !!user?.id);
  useRealtimeRefresh(['pengumpulan_tugas'], loadNilai, !!user?.id);

  // ── Statistik global absensi ─────────────────────────────────────────────
  const totalHadir = absensiPerMatkul.reduce((s, m) => s + m.hadir, 0);
  const totalIzin  = absensiPerMatkul.reduce((s, m) => s + m.izin + m.sakit, 0);
  const totalAlfa  = absensiPerMatkul.reduce((s, m) => s + m.alfa, 0);
  const totalSesi  = absensiPerMatkul.reduce((s, m) => s + m.total, 0);
  const persen     = totalSesi ? Math.round((totalHadir / totalSesi) * 100) : 0;

  // ── Statistik nilai ──────────────────────────────────────────────────────
  const sudahDinilai = nilaiTugas.filter((n) => n.nilai_tugas !== null).length;
  const rataRata = sudahDinilai > 0
    ? Math.round(
        nilaiTugas.filter((n) => n.nilai_tugas !== null)
          .reduce((s, n) => s + n.nilai_tugas!, 0) / sudahDinilai
      )
    : 0;

  // Daftar matkul unik untuk filter tab nilai
  const matkulUnik = [...new Map(
    nilaiTugas.map((n) => [n.matkul_nama, n.matkul_nama])
  ).entries()].map(([k]) => k);

  // ── Badge: hitung nilai BARU yang belum pernah dilihat ──────────────────
  // Badge = jumlah dinilai sekarang - jumlah yang sudah pernah dilihat
  const badgeCount = Math.max(0, sudahDinilai - seenNilaiCount);

  // Handler tap tab nilai — langsung hilangkan badge
  const handleOpenNilaiTab = () => {
    setActiveTab('nilai_tugas');
    if (badgeCount > 0) {
      markNilaiAsSeen(sudahDinilai);
    }
  };

  const nilaiFiltered = selectedMatkulFilter
    ? nilaiTugas.filter((n) => n.matkul_nama === selectedMatkulFilter)
    : nilaiTugas;

  return (
    <View style={outerContainerStyle as any}>
      <View style={[innerContainerStyle as any, { flex: 1 }]}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Histori</Text>
          <Text style={styles.headerSub}>Riwayat kehadiran & nilai tugas per mata kuliah</Text>
        </View>

        {/* Tab Bar */}
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'absensi' && styles.tabBtnActive]}
            onPress={() => setActiveTab('absensi')}
          >
            <Ionicons name="calendar-outline" size={16} color={activeTab === 'absensi' ? PRIMARY : '#94A3B8'} />
            <Text style={[styles.tabText, activeTab === 'absensi' && styles.tabTextActive]}>Absensi</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'nilai_tugas' && styles.tabBtnActive]}
            onPress={handleOpenNilaiTab}
          >
            <Ionicons name="star-outline" size={16} color={activeTab === 'nilai_tugas' ? PRIMARY : '#94A3B8'} />
            <Text style={[styles.tabText, activeTab === 'nilai_tugas' && styles.tabTextActive]}>Nilai Tugas</Text>
            {badgeCount > 0 && (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>{badgeCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* ═══════════════════ TAB ABSENSI ═══════════════════ */}
        {activeTab === 'absensi' && (
          <>
            {/* Summary global */}
            <View style={styles.summaryRow}>
              <View style={[styles.summaryBox, { backgroundColor: '#ECFDF5', flex: 1.2 }]}>
                <Text style={[styles.summaryNum, { color: PRIMARY, fontSize: 26 }]}>{persen}%</Text>
                <Text style={styles.summaryLbl}>Kehadiran</Text>
              </View>
              <View style={[styles.summaryBox, { backgroundColor: '#ECFDF5' }]}>
                <Text style={[styles.summaryNum, { color: PRIMARY }]}>{totalHadir}</Text>
                <Text style={styles.summaryLbl}>Hadir</Text>
              </View>
              <View style={[styles.summaryBox, { backgroundColor: '#EFF6FF' }]}>
                <Text style={[styles.summaryNum, { color: '#3B82F6' }]}>{totalIzin}</Text>
                <Text style={styles.summaryLbl}>Izin/Sakit</Text>
              </View>
              <View style={[styles.summaryBox, { backgroundColor: '#FEF2F2' }]}>
                <Text style={[styles.summaryNum, { color: '#EF4444' }]}>{totalAlfa}</Text>
                <Text style={styles.summaryLbl}>Alfa</Text>
              </View>
            </View>

            {/* Progress bar */}
            <View style={styles.progressWrap}>
              <View style={styles.progressBg}>
                <View style={[styles.progressFill, { width: `${persen}%` as any }]} />
              </View>
              <Text style={styles.progressLabel}>{totalSesi} total sesi</Text>
            </View>

            {loadingAbsensi ? (
              <ActivityIndicator style={{ marginTop: 32 }} color={PRIMARY} />
            ) : (
              <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
                {absensiPerMatkul.length === 0 ? (
                  <View style={styles.emptyBox}>
                    <Ionicons name="calendar-outline" size={48} color="#CBD5E1" />
                    <Text style={styles.emptyText}>Belum ada riwayat absensi</Text>
                  </View>
                ) : (
                  absensiPerMatkul.map((item) => {
                    const hadirPct = item.total ? Math.round((item.hadir / item.total) * 100) : 0;
                    const barColor = hadirPct >= 75 ? PRIMARY : hadirPct >= 50 ? '#F59E0B' : '#EF4444';
                    return (
                      <TouchableOpacity
                        key={`${item.matkul_id}_${item.dosen_id}`}
                        style={styles.matkulCard}
                        onPress={() => { setDetailMatkul(item); setDetailModal(true); }}
                        activeOpacity={0.75}
                      >
                        {/* Stripe kiri */}
                        <View style={[styles.cardStripe, { backgroundColor: barColor }]} />
                        <View style={styles.cardBody}>

                          {/* Nama matkul + dosen */}
                          <Text style={styles.cardMatkulNama} numberOfLines={1}>{item.matkul_nama}</Text>
                          <View style={styles.dosenRow}>
                            <Ionicons name="person-outline" size={12} color="#64748B" />
                            <Text style={styles.cardDosenNama} numberOfLines={1}>{item.dosen_nama}</Text>
                          </View>

                          {/* Progress bar per matkul */}
                          <View style={styles.miniProgressWrap}>
                            <View style={styles.miniProgressBg}>
                              <View style={[styles.miniProgressFill, { width: `${hadirPct}%` as any, backgroundColor: barColor }]} />
                            </View>
                            <Text style={[styles.miniProgressLabel, { color: barColor }]}>{hadirPct}%</Text>
                          </View>

                          {/* Stat chips */}
                          <View style={styles.statChipRow}>
                            <View style={[styles.statChip, { backgroundColor: '#ECFDF5' }]}>
                              <Text style={[styles.statChipNum, { color: PRIMARY }]}>{item.hadir}</Text>
                              <Text style={styles.statChipLbl}>Hadir</Text>
                            </View>
                            <View style={[styles.statChip, { backgroundColor: '#EFF6FF' }]}>
                              <Text style={[styles.statChipNum, { color: '#3B82F6' }]}>{item.izin + item.sakit}</Text>
                              <Text style={styles.statChipLbl}>Izin/Sakit</Text>
                            </View>
                            <View style={[styles.statChip, { backgroundColor: '#FEF2F2' }]}>
                              <Text style={[styles.statChipNum, { color: '#EF4444' }]}>{item.alfa}</Text>
                              <Text style={styles.statChipLbl}>Alfa</Text>
                            </View>
                            <View style={[styles.statChip, { backgroundColor: '#F1F5F9' }]}>
                              <Text style={[styles.statChipNum, { color: '#64748B' }]}>{item.total}</Text>
                              <Text style={styles.statChipLbl}>Total</Text>
                            </View>
                          </View>

                          <Text style={styles.tapHint}>Tap untuk detail per tanggal »</Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })
                )}
              </ScrollView>
            )}
          </>
        )}

        {/* ═══════════════════ TAB NILAI TUGAS ═══════════════════ */}
        {activeTab === 'nilai_tugas' && (
          <>
            {/* Summary nilai */}
            <View style={styles.summaryRow}>
              <View style={[styles.summaryBox, { backgroundColor: '#FFFBEB', flex: 1.2 }]}>
                <Text style={[styles.summaryNum, { color: '#F59E0B', fontSize: 26 }]}>{rataRata}</Text>
                <Text style={styles.summaryLbl}>Rata-rata</Text>
              </View>
              <View style={[styles.summaryBox, { backgroundColor: '#ECFDF5' }]}>
                <Text style={[styles.summaryNum, { color: PRIMARY }]}>{sudahDinilai}</Text>
                <Text style={styles.summaryLbl}>Dinilai</Text>
              </View>
              <View style={[styles.summaryBox, { backgroundColor: '#F1F5F9' }]}>
                <Text style={[styles.summaryNum, { color: '#64748B' }]}>{nilaiTugas.length - sudahDinilai}</Text>
                <Text style={styles.summaryLbl}>Menunggu</Text>
              </View>
              <View style={[styles.summaryBox, { backgroundColor: '#F1F5F9' }]}>
                <Text style={[styles.summaryNum, { color: '#0F172A' }]}>{nilaiTugas.length}</Text>
                <Text style={styles.summaryLbl}>Total</Text>
              </View>
            </View>

            {/* Filter chip per matkul */}
            {matkulUnik.length > 1 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.filterBar}
                contentContainerStyle={styles.filterScroll}
              >
                <TouchableOpacity
                  style={[styles.filterChip, !selectedMatkulFilter && styles.filterChipOn]}
                  onPress={() => setSelectedMatkulFilter(null)}
                >
                  <Text style={[styles.filterChipText, !selectedMatkulFilter && styles.filterChipTextOn]}>
                    Semua
                  </Text>
                </TouchableOpacity>
                {matkulUnik.map((mk) => (
                  <TouchableOpacity
                    key={mk}
                    style={[styles.filterChip, selectedMatkulFilter === mk && styles.filterChipOn]}
                    onPress={() => setSelectedMatkulFilter(mk)}
                  >
                    <Text style={[styles.filterChipText, selectedMatkulFilter === mk && styles.filterChipTextOn]}
                      numberOfLines={1}>
                      {mk}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            {loadingNilai ? (
              <ActivityIndicator style={{ marginTop: 32 }} color={PRIMARY} />
            ) : (
              <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
                {nilaiFiltered.length === 0 ? (
                  <View style={styles.emptyBox}>
                    <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
                    <Text style={styles.emptyText}>Belum ada tugas yang dikumpulkan</Text>
                  </View>
                ) : (
                  nilaiFiltered.map((item) => {
                    const sudahNilai  = item.nilai_tugas !== null;
                    const gradeColor  = sudahNilai ? getGradeColor(item.nilai_tugas!) : '#94A3B8';
                    return (
                      <View key={item.id} style={styles.nilaiCard}>
                        <View style={[styles.cardStripe, { backgroundColor: sudahNilai ? gradeColor : '#E2E8F0' }]} />
                        <View style={styles.nilaiBody}>

                          {/* Badge matkul + tipe */}
                          <View style={styles.nilaiTopRow}>
                            <View style={styles.matkulBadge}>
                              <Text style={styles.matkulBadgeText} numberOfLines={1}>{item.matkul_nama}</Text>
                            </View>
                            <View style={styles.tipeBadge}>
                              <Text style={styles.tipeBadgeText}>{getTipeLabel(item.tipe_pengumpulan)}</Text>
                            </View>
                          </View>

                          <Text style={styles.nilaiJudul} numberOfLines={2}>{item.judul_tugas}</Text>
                          <Text style={styles.nilaiTanggal}>Dikumpulkan: {formatDate(item.submitted_at)}</Text>

                          {sudahNilai ? (
                            <View style={styles.nilaiResultRow}>
                              <View style={[styles.nilaiCircle, { borderColor: gradeColor }]}>
                                <Text style={[styles.nilaiAngka, { color: gradeColor }]}>{item.nilai_tugas}</Text>
                                <Text style={[styles.nilaiHuruf, { color: gradeColor }]}>{getGradeLetter(item.nilai_tugas!)}</Text>
                              </View>
                              <View style={{ flex: 1 }}>
                                <Text style={styles.dinilaiLabel}>
                                  Dinilai {item.dinilai_at ? formatDate(item.dinilai_at) : ''}
                                </Text>
                                {item.feedback ? (
                                  <View style={styles.feedbackBox}>
                                    <Ionicons name="chatbubble-ellipses-outline" size={12} color="#64748B" />
                                    <Text style={styles.feedbackText} numberOfLines={3}>{item.feedback}</Text>
                                  </View>
                                ) : null}
                              </View>
                            </View>
                          ) : (
                            <View style={styles.menungguBox}>
                              <Ionicons name="hourglass-outline" size={14} color="#94A3B8" />
                              <Text style={styles.menungguText}>Menunggu penilaian dosen</Text>
                            </View>
                          )}
                        </View>
                      </View>
                    );
                  })
                )}
              </ScrollView>
            )}
          </>
        )}

      </View>

      {/* ═══════ Modal Detail Absensi Per Tanggal ═══════ */}
      <Modal visible={detailModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>

            {/* Header modal */}
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  {detailMatkul?.matkul_nama}
                </Text>
                <View style={styles.dosenRow}>
                  <Ionicons name="person-outline" size={13} color="#64748B" />
                  <Text style={styles.modalDosen}>{detailMatkul?.dosen_nama}</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setDetailModal(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Ringkasan kecil */}
            {detailMatkul && (
              <View style={styles.modalSummaryRow}>
                {[
                  { label: 'Hadir',      val: detailMatkul.hadir,              color: PRIMARY,    bg: '#ECFDF5' },
                  { label: 'Izin/Sakit', val: detailMatkul.izin + detailMatkul.sakit, color: '#3B82F6', bg: '#EFF6FF' },
                  { label: 'Alfa',       val: detailMatkul.alfa,               color: '#EF4444',  bg: '#FEF2F2' },
                  { label: 'Total',      val: detailMatkul.total,              color: '#64748B',  bg: '#F1F5F9' },
                ].map((s) => (
                  <View key={s.label} style={[styles.modalSummaryBox, { backgroundColor: s.bg }]}>
                    <Text style={[styles.modalSummaryNum, { color: s.color }]}>{s.val}</Text>
                    <Text style={styles.modalSummaryLbl}>{s.label}</Text>
                  </View>
                ))}
              </View>
            )}

            {/* List detail per tanggal */}
            <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
              {(detailMatkul?.detail ?? []).map((d) => {
                const cfg = getStatusCfg(d.status);
                return (
                  <View key={d.id} style={styles.detailRow}>
                    <View style={[styles.detailStripe, { backgroundColor: cfg.color }]} />
                    <Text style={styles.detailTanggal}>{formatTanggalAbsensi(d.tanggal)}</Text>
                    <View style={[styles.detailBadge, { backgroundColor: cfg.bg }]}>
                      <Text style={[styles.detailBadgeText, { color: cfg.color }]}>{cfg.label}</Text>
                    </View>
                  </View>
                );
              })}
            </ScrollView>

            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setDetailModal(false)}>
              <Text style={styles.modalCloseBtnText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
};

const styles = StyleSheet.create({
  // ── Header ──────────────────────────────────────────────────────────────
  header: {
    backgroundColor: PRIMARY,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 22,
    paddingHorizontal: 24,
  },
  headerTitle: { color: '#FFF', fontSize: 22, fontWeight: '800' },
  headerSub: { color: '#D1FAE5', fontSize: 13, marginTop: 4 },

  // ── Tab Bar ──────────────────────────────────────────────────────────────
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderColor: '#F1F5F9',
  },
  tabBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 14,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabBtnActive: { borderBottomColor: PRIMARY },
  tabText: { fontSize: 13, fontWeight: '600', color: '#94A3B8' },
  tabTextActive: { color: PRIMARY },
  tabBadge: {
    backgroundColor: PRIMARY, borderRadius: 99,
    paddingHorizontal: 6, paddingVertical: 1,
  },
  tabBadgeText: { fontSize: 10, fontWeight: '700', color: '#FFF' },

  // ── Summary bar ──────────────────────────────────────────────────────────
  summaryRow: {
    flexDirection: 'row', gap: 6,
    paddingHorizontal: 12, paddingVertical: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1, borderColor: '#F1F5F9',
  },
  summaryBox: {
    flex: 1, borderRadius: 10, padding: 8, alignItems: 'center',
  },
  summaryNum: { fontSize: 20, fontWeight: '800', color: PRIMARY },
  summaryLbl: { fontSize: 9, color: '#64748B', fontWeight: '600', marginTop: 2, textAlign: 'center' },

  // ── Progress bar global ──────────────────────────────────────────────────
  progressWrap: {
    paddingHorizontal: 16, paddingVertical: 10,
    backgroundColor: '#FFF', borderBottomWidth: 1, borderColor: '#F1F5F9',
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  progressBg: { flex: 1, height: 8, backgroundColor: '#E2E8F0', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: PRIMARY, borderRadius: 4 },
  progressLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '600' },

  // ── Filter chips (nilai) ─────────────────────────────────────────────────
  filterBar: {
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderColor: '#F1F5F9',
    maxHeight: 52,
  },
  filterScroll: { paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  filterChip: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20,
    borderWidth: 1, borderColor: '#E2E8F0', backgroundColor: '#F8FAFC',
    maxWidth: 160,
  },
  filterChipOn: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  filterChipText: { fontSize: 12, fontWeight: '600', color: '#64748B' },
  filterChipTextOn: { color: '#FFF' },

  // ── List ─────────────────────────────────────────────────────────────────
  listContent: { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 100 },
  emptyBox: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 14, color: '#94A3B8', marginTop: 12, fontWeight: '500' },

  // ── Kartu absensi per matkul ─────────────────────────────────────────────
  matkulCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF', marginBottom: 10,
    overflow: 'hidden', borderWidth: 1, borderColor: '#E8E8E8',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  cardStripe: { width: 5, alignSelf: 'stretch' },
  cardBody: { flex: 1, padding: 14 },
  cardMatkulNama: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  dosenRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 10 },
  cardDosenNama: { fontSize: 12, color: '#64748B', flex: 1 },

  // mini progress per matkul
  miniProgressWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  miniProgressBg: { flex: 1, height: 6, backgroundColor: '#E2E8F0', borderRadius: 3, overflow: 'hidden' },
  miniProgressFill: { height: '100%', borderRadius: 3 },
  miniProgressLabel: { fontSize: 11, fontWeight: '700', minWidth: 34, textAlign: 'right' },

  // stat chips
  statChipRow: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  statChip: { flex: 1, borderRadius: 8, paddingVertical: 6, alignItems: 'center' },
  statChipNum: { fontSize: 16, fontWeight: '800' },
  statChipLbl: { fontSize: 9, color: '#64748B', fontWeight: '600', marginTop: 1 },
  tapHint: { fontSize: 11, color: '#94A3B8', textAlign: 'right' },

  // ── Kartu nilai tugas ────────────────────────────────────────────────────
  nilaiCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF', marginBottom: 10,
    overflow: 'hidden', borderWidth: 1, borderColor: '#F1F5F9',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  nilaiBody: { flex: 1, padding: 14 },
  nilaiTopRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  matkulBadge: {
    backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 6, maxWidth: '65%',
  },
  matkulBadgeText: { fontSize: 11, color: PRIMARY, fontWeight: '700' },
  tipeBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  tipeBadgeText: { fontSize: 11, color: '#64748B', fontWeight: '600' },
  nilaiJudul: { fontSize: 14, fontWeight: '700', color: '#0F172A', marginBottom: 3 },
  nilaiTanggal: { fontSize: 11, color: '#94A3B8', marginBottom: 10 },
  nilaiResultRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  nilaiCircle: {
    width: 56, height: 56, borderRadius: 14,
    borderWidth: 2, justifyContent: 'center', alignItems: 'center',
    backgroundColor: '#FAFAFA',
  },
  nilaiAngka: { fontSize: 18, fontWeight: '800' },
  nilaiHuruf: { fontSize: 11, fontWeight: '700' },
  dinilaiLabel: { fontSize: 11, color: '#94A3B8', marginBottom: 5 },
  feedbackBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 5,
    backgroundColor: '#F8FAFC', padding: 8, borderRadius: 8,
  },
  feedbackText: { fontSize: 12, color: '#64748B', flex: 1, lineHeight: 18 },
  menungguBox: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#F8FAFC', padding: 8, borderRadius: 8,
  },
  menungguText: { fontSize: 12, color: '#94A3B8', fontWeight: '500' },

  // ── Modal detail absensi ─────────────────────────────────────────────────
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 20, paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'flex-start',
    marginBottom: 14, gap: 10,
  },
  modalTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
  modalDosen: { fontSize: 12, color: '#64748B', marginLeft: 4 },
  closeBtn: { padding: 4 },
  modalSummaryRow: {
    flexDirection: 'row', gap: 6, marginBottom: 16,
  },
  modalSummaryBox: {
    flex: 1, borderRadius: 10, paddingVertical: 8, alignItems: 'center',
  },
  modalSummaryNum: { fontSize: 18, fontWeight: '800' },
  modalSummaryLbl: { fontSize: 9, color: '#64748B', fontWeight: '600', marginTop: 2 },
  detailRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: '#F8FAFC',
    gap: 10,
  },
  detailStripe: { width: 4, height: 36, borderRadius: 2 },
  detailTanggal: { flex: 1, fontSize: 13, fontWeight: '500', color: '#0F172A' },
  detailBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 8 },
  detailBadgeText: { fontSize: 12, fontWeight: '700' },
  modalCloseBtn: {
    marginTop: 16, backgroundColor: '#F1F5F9',
    paddingVertical: 13, borderRadius: 12, alignItems: 'center',
  },
  modalCloseBtnText: { fontSize: 14, fontWeight: '700', color: '#334155' },
});

export default MahasiswaHistoriScreen;

import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  Platform, ScrollView, KeyboardAvoidingView, Modal, Linking, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AdminScreenHeader from '../../components/AdminScreenHeader';
import { useSupabase } from '../../context/SupabaseContext';
import {
  fetchMatkul, fetchKelas,
  fetchTugas, fetchPengumpulanByTugasIds, upsertNilaiTugas, deletePengumpulan,
} from '../../services/lmsApi';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import type { Matkul, Kelas, Tugas } from '../../types';
import type { PengumpulanDetail } from '../../services/tugasApi';
import { colors as themeColors } from '../../theme/colors';

const PenilaianScreen = ({ navigation, route }: any) => {
  const { user } = useSupabase();
  // Params dari KelolaTugasScreen (opsional)
  const filterKelasIdParam: string | null = route?.params?.filterKelasId ?? null;
  const filterTugasIdParam: string | null = route?.params?.filterTugasId ?? null;

  // ── State ──────────────────────────────────────────────────────────────────
  const [matkulList, setMatkulList] = useState<Matkul[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [tugasList, setTugasList] = useState<Tugas[]>([]);
  const [pengumpulanList, setPengumpulanList] = useState<PengumpulanDetail[]>([]);
  const [selectedKelas, setSelectedKelas] = useState<string | null>(null);
  const [expandedTugas, setExpandedTugas] = useState<string | null>(null);
  const [loadingPengumpulan, setLoadingPengumpulan] = useState(false);
  const [nilaiTugasMap, setNilaiTugasMap] = useState<Record<string, string>>({});
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});
  const [savingNilai, setSavingNilai] = useState<string | null>(null);

  // ── Alert ──────────────────────────────────────────────────────────────────
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertType, setAlertType] = useState<'success' | 'error'>('success');
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMsg, setAlertMsg] = useState('');

  const showAlert = (type: 'success' | 'error', title: string, msg: string) => {
    setAlertType(type); setAlertTitle(title); setAlertMsg(msg); setAlertVisible(true);
  };

  // ── Konfirmasi hapus pengumpulan ───────────────────────────────────────────
  const [confirmHapusVisible, setConfirmHapusVisible] = useState(false);
  const [hapusTargetId, setHapusTargetId] = useState<string | null>(null);
  const [hapusTargetName, setHapusTargetName] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleHapusPengumpulan = (id: string, nama: string) => {
    setHapusTargetId(id);
    setHapusTargetName(nama);
    setConfirmHapusVisible(true);
  };

  const confirmHapus = async () => {
    if (!hapusTargetId) return;
    setConfirmHapusVisible(false);
    setDeletingId(hapusTargetId);
    try {
      await deletePengumpulan(hapusTargetId);
      setPengumpulanList((prev) => prev.filter((p) => p.id !== hapusTargetId));
      showAlert('success', 'Berhasil', 'Pengumpulan berhasil dihapus.');
    } catch (e: any) {
      showAlert('error', 'Gagal', e?.message ?? 'Gagal menghapus pengumpulan.');
    } finally {
      setDeletingId(null);
      setHapusTargetId(null);
    }
  };

  // ── Load Data ──────────────────────────────────────────────────────────────
  const loadPengumpulan = useCallback(async () => {
    if (!user?.id) return;
    setLoadingPengumpulan(true);
    try {
      const [allMatkul, allKelas, allTugas] = await Promise.all([fetchMatkul(), fetchKelas(), fetchTugas()]);
      setMatkulList(allMatkul);
      setKelasList(allKelas);
      setTugasList(allTugas);
      const pengumpulan = await fetchPengumpulanByTugasIds(allTugas.map((t) => t.id));
      setPengumpulanList(pengumpulan);
      const nm: Record<string, string> = {};
      const fm: Record<string, string> = {};
      pengumpulan.forEach((p) => {
        if (p.nilai_tugas !== null) nm[p.id] = String(p.nilai_tugas);
        if (p.feedback) fm[p.id] = p.feedback;
      });
      setNilaiTugasMap(nm);
      setFeedbackMap(fm);
      if (!selectedKelas && allKelas.length > 0) setSelectedKelas(allKelas[0].id);
      if (filterKelasIdParam) setSelectedKelas(filterKelasIdParam);
      if (filterTugasIdParam) setExpandedTugas(filterTugasIdParam);
    } finally {
      setLoadingPengumpulan(false);
    }
  }, [user?.id]);

  useFocusEffect(useCallback(() => { loadPengumpulan(); }, [loadPengumpulan]));
  useRealtimeRefresh(['pengumpulan_tugas', 'tugas'], loadPengumpulan, !!user?.id);

  const handleSimpanNilaiTugas = async (pengumpulanId: string) => {
    const nilaiStr = nilaiTugasMap[pengumpulanId];
    if (!nilaiStr || nilaiStr.trim() === '') {
      showAlert('error', 'Peringatan', 'Masukkan nilai terlebih dahulu (0-100).');
      return;
    }
    const nilai = parseInt(nilaiStr, 10);
    if (isNaN(nilai) || nilai < 0 || nilai > 100) {
      showAlert('error', 'Peringatan', 'Nilai harus antara 0 sampai 100.');
      return;
    }
    setSavingNilai(pengumpulanId);
    try {
      await upsertNilaiTugas({
        pengumpulan_id: pengumpulanId,
        nilai_tugas: nilai,
        feedback: feedbackMap[pengumpulanId]?.trim() || undefined,
      });
      // Update local state
      setPengumpulanList((prev) =>
        prev.map((p) =>
          p.id === pengumpulanId
            ? { ...p, nilai_tugas: nilai, feedback: feedbackMap[pengumpulanId] ?? null, dinilai_at: new Date().toISOString() }
            : p
        )
      );
      showAlert('success', 'Nilai Tersimpan ✅', `Nilai ${nilai} berhasil diberikan.`);
    } catch (e: any) {
      console.error('upsertNilaiTugas error:', e);
      const msg = e?.message ?? '';
      if (msg.includes('permission') || msg.includes('policy') || msg.includes('violates')) {
        showAlert('error', 'Akses Ditolak', 'Anda tidak memiliki izin untuk menilai tugas ini. Pastikan mata kuliah sudah terdaftar di profil dosen.');
      } else {
        showAlert('error', 'Error', `Gagal menyimpan nilai: ${msg || 'Coba lagi.'}`);
      }
    } finally {
      setSavingNilai(null);
    }
  };

  const getTipeIcon = (tipe: string): any => {
    if (tipe === 'link_drive') return 'cloud-outline';
    if (tipe === 'link_youtube') return 'logo-youtube';
    return 'document-attach-outline';
  };

  const getTipeColor = (tipe: string) => {
    if (tipe === 'link_drive') return '#2563EB';
    if (tipe === 'link_youtube') return '#EF4444';
    return '#DC2626';
  };

  const getTipeLabel = (tipe: string) => {
    if (tipe === 'link_drive') return 'Google Drive';
    if (tipe === 'link_youtube') return 'YouTube';
    return 'PDF';
  };

  const formatDate = (s: string) => {
    const d = new Date(s);
    if (isNaN(d.getTime())) return s;
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} ${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
  };

  // Tugas untuk kelas yang dipilih
  const tugasForKelas = tugasList.filter((t) => t.kelas_id === selectedKelas);

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}>
      {/* Header */}
      <AdminScreenHeader
        title="Pengumpulan Tugas"
        onBack={() => navigation?.goBack?.()}
      />
        <View style={{ flex: 1 }}>
      {/* Filter kelas */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar} contentContainerStyle={styles.filterContent}>
        {kelasList.map((k) => (
          <TouchableOpacity
            key={k.id}
            style={[styles.filterChip, selectedKelas === k.id && styles.filterChipOn]}
            onPress={() => { setSelectedKelas(k.id); setExpandedTugas(null); }}
          >
            <Text style={[styles.filterChipText, selectedKelas === k.id && styles.filterChipTextOn]}>
              Kelas {k.nama}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loadingPengumpulan ? (
        <ActivityIndicator style={{ marginTop: 40 }} size="large" color={themeColors.primaryDark} />
      ) : (
        <ScrollView contentContainerStyle={styles.pengumpulanContent}>
              {tugasForKelas.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
                  <Text style={styles.emptyTitle}>Belum ada tugas</Text>
                  <Text style={styles.emptyDesc}>Belum ada tugas untuk kelas ini</Text>
                </View>
              ) : (
                tugasForKelas.map((tugas, idx) => {
                  const submissions = pengumpulanList.filter((p) => p.tugas_id === tugas.id);
                  const isExpanded = expandedTugas === tugas.id;
                  return (
                    <View key={tugas.id} style={styles.tugasGroup}>
                      {/* Header tugas — bisa di-tap untuk expand */}
                      <TouchableOpacity
                        style={styles.tugasGroupHeader}
                        onPress={() => setExpandedTugas(isExpanded ? null : tugas.id)}
                        activeOpacity={0.8}
                      >
                        <View style={styles.tugasGroupLeft}>
                          <View style={styles.tugasNoBadge}>
                            <Text style={styles.tugasNoText}>{idx + 1}</Text>
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.tugasGroupTitle} numberOfLines={1}>{tugas.judul}</Text>
                            <Text style={styles.tugasGroupMeta}>
                              {matkulList.find((m) => m.id === tugas.matkul_id)?.nama ?? '-'} · {submissions.length} pengumpulan
                            </Text>
                          </View>
                        </View>
                        <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={18} color="#94A3B8" />
                      </TouchableOpacity>

                      {/* Daftar pengumpulan mahasiswa */}
                      {isExpanded && (
                        <View style={styles.submissionList}>
                          {submissions.length === 0 ? (
                            <Text style={styles.noSubmission}>Belum ada yang mengumpulkan</Text>
                          ) : (
                            submissions.map((sub) => (
                              <View key={sub.id} style={[styles.submissionCard, deletingId === sub.id && { opacity: 0.5 }]}>
                                <View style={styles.submissionTop}>
                                  <View style={styles.submissionAvatar}>
                                    <Text style={styles.submissionAvatarText}>
                                      {(sub.mahasiswa_name ?? '-').charAt(0).toUpperCase()}
                                    </Text>
                                  </View>
                                  <View style={{ flex: 1 }}>
                                    <Text style={styles.submissionName}>{sub.mahasiswa_name}</Text>
                                    <Text style={styles.submissionNim}>NIM: {sub.mahasiswa_nim}</Text>
                                    <Text style={styles.submissionTime}>Dikumpulkan: {formatDate(sub.submitted_at)}</Text>
                                  </View>
                                  <View style={{ alignItems: 'flex-end', gap: 6 }}>
                                    <View style={[styles.tipeBadge, { backgroundColor: getTipeColor(sub.tipe_pengumpulan) + '18' }]}>
                                      <Ionicons name={getTipeIcon(sub.tipe_pengumpulan)} size={13} color={getTipeColor(sub.tipe_pengumpulan)} />
                                      <Text style={[styles.tipeBadgeText, { color: getTipeColor(sub.tipe_pengumpulan) }]}>
                                        {getTipeLabel(sub.tipe_pengumpulan)}
                                      </Text>
                                    </View>
                                    <TouchableOpacity
                                      style={styles.hapusSubBtn}
                                      onPress={() => handleHapusPengumpulan(sub.id, sub.mahasiswa_name ?? '-')}
                                      activeOpacity={0.7}
                                    >
                                      <Ionicons name="trash-outline" size={13} color="#EF4444" />
                                      <Text style={styles.hapusSubBtnText}>Hapus</Text>
                                    </TouchableOpacity>
                                  </View>
                                </View>

                                {/* File / Link */}
                                {sub.tipe_pengumpulan === 'pdf' && (sub.file_url || sub.file_nama) && (
                                  <TouchableOpacity
                                    style={styles.fileRow}
                                    onPress={() => sub.file_url ? Linking.openURL(sub.file_url) : null}
                                    activeOpacity={sub.file_url ? 0.7 : 1}
                                  >
                                    <Ionicons name="document-text" size={15} color="#DC2626" />
                                    <Text style={styles.fileText} numberOfLines={1}>
                                      {sub.file_nama ?? 'Lihat PDF'}
                                    </Text>
                                    {sub.file_url && (
                                      <Ionicons name="open-outline" size={13} color="#DC2626" />
                                    )}
                                  </TouchableOpacity>
                                )}
                                {(sub.tipe_pengumpulan === 'link_drive' || sub.tipe_pengumpulan === 'link_youtube') && sub.link_url && (
                                  <TouchableOpacity
                                    style={styles.linkRow}
                                    onPress={() => Linking.openURL(sub.link_url!)}
                                    activeOpacity={0.7}
                                  >
                                    <Ionicons name={getTipeIcon(sub.tipe_pengumpulan)} size={15} color={getTipeColor(sub.tipe_pengumpulan)} />
                                    <Text style={[styles.linkText, { color: getTipeColor(sub.tipe_pengumpulan) }]} numberOfLines={1}>
                                      {sub.link_url}
                                    </Text>
                                    <Ionicons name="open-outline" size={13} color={getTipeColor(sub.tipe_pengumpulan)} />
                                  </TouchableOpacity>
                                )}

                                {/* Catatan */}
                                {sub.catatan ? (
                                  <View style={styles.catatanRow}>
                                    <Ionicons name="chatbubble-outline" size={13} color="#64748B" />
                                    <Text style={styles.catatanText}>{sub.catatan}</Text>
                                  </View>
                                ) : null}

                                {/* ── Input Nilai Tugas Inline ── */}
                                <View style={styles.nilaiTugasBox}>
                                  <View style={styles.nilaiTugasHeader}>
                                    <Ionicons name="star" size={14} color="#F59E0B" />
                                    <Text style={styles.nilaiTugasLabel}>NILAI TUGAS</Text>
                                    {sub.nilai_tugas !== null && (
                                      <View style={styles.nilaiSudahBadge}>
                                        <Text style={styles.nilaiSudahText}>
                                          {sub.nilai_tugas} / 100
                                        </Text>
                                      </View>
                                    )}
                                  </View>
                                  <View style={styles.nilaiInputRow}>
                                    <TextInput
                                      style={styles.nilaiInput}
                                      placeholder={sub.nilai_tugas !== null ? String(sub.nilai_tugas) : '0 - 100'}
                                      placeholderTextColor="#94A3B8"
                                      keyboardType="numeric"
                                      maxLength={3}
                                      value={nilaiTugasMap[sub.id] ?? (sub.nilai_tugas !== null ? String(sub.nilai_tugas) : '')}
                                      onChangeText={(v) => {
                                        const n = v.replace(/[^0-9]/g, '');
                                        setNilaiTugasMap((prev) => ({ ...prev, [sub.id]: n }));
                                      }}
                                    />
                                    <TouchableOpacity
                                      style={[styles.nilaiSimpanBtn, savingNilai === sub.id && { opacity: 0.6 }]}
                                      onPress={() => handleSimpanNilaiTugas(sub.id)}
                                      disabled={savingNilai === sub.id}
                                      activeOpacity={0.8}
                                    >
                                      {savingNilai === sub.id ? (
                                        <ActivityIndicator size="small" color="#FFF" />
                                      ) : (
                                        <>
                                          <Ionicons name="checkmark" size={14} color="#FFF" />
                                          <Text style={styles.nilaiSimpanText}>
                                            {sub.nilai_tugas !== null ? 'Update' : 'Simpan'}
                                          </Text>
                                        </>
                                      )}
                                    </TouchableOpacity>
                                  </View>
                                  <TextInput
                                    style={styles.feedbackInput}
                                    placeholder="Feedback untuk mahasiswa (opsional)..."
                                    placeholderTextColor="#94A3B8"
                                    value={feedbackMap[sub.id] ?? (sub.feedback ?? '')}
                                    onChangeText={(v) => setFeedbackMap((prev) => ({ ...prev, [sub.id]: v }))}
                                    multiline
                                  />
                                </View>
                              </View>
                            ))
                          )}
                        </View>
                      )}
                    </View>
                  );
                })
              )}
            </ScrollView>
      )}
        </View>

      {/* Alert Modal */}
      <Modal visible={alertVisible} transparent animationType="fade" onRequestClose={() => setAlertVisible(false)}>
        <View style={styles.alertOverlay}>
          <View style={styles.alertBox}>
            <View style={[styles.alertIconCircle, { backgroundColor: alertType === 'success' ? '#ECFDF5' : '#FEF2F2' }]}>
              <Ionicons name={alertType === 'success' ? 'checkmark-circle' : 'close-circle'} size={40} color={alertType === 'success' ? '#10B981' : '#EF4444'} />
            </View>
            <Text style={styles.alertTitleText}>{alertTitle}</Text>
            <Text style={styles.alertMessageText}>{alertMsg}</Text>
            <TouchableOpacity style={[styles.alertButton, { backgroundColor: alertType === 'success' ? '#10B981' : '#EF4444' }]} onPress={() => setAlertVisible(false)}>
              <Text style={styles.alertButtonText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Konfirmasi Hapus Pengumpulan */}
      <Modal visible={confirmHapusVisible} transparent animationType="fade" onRequestClose={() => setConfirmHapusVisible(false)}>
        <View style={styles.alertOverlay}>
          <View style={styles.alertBox}>
            <View style={[styles.alertIconCircle, { backgroundColor: '#FEF2F2' }]}>
              <Ionicons name="trash" size={36} color="#EF4444" />
            </View>
            <Text style={styles.alertTitleText}>Hapus Pengumpulan?</Text>
            <Text style={styles.alertMessageText}>
              Yakin ingin menghapus pengumpulan tugas dari{'\n'}
              <Text style={{ fontWeight: '700', color: '#0F172A' }}>{hapusTargetName}</Text>?
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, width: '100%' }}>
              <TouchableOpacity
                style={[styles.alertButton, { backgroundColor: '#F1F5F9', flex: 1 }]}
                onPress={() => setConfirmHapusVisible(false)}
              >
                <Text style={[styles.alertButtonText, { color: '#64748B' }]}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.alertButton, { backgroundColor: '#EF4444', flex: 1 }]}
                onPress={confirmHapus}
              >
                <Text style={styles.alertButtonText}>Hapus</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },

  // Tab bar
  tabBar: {
    flexDirection: 'row', backgroundColor: '#FFF',
    borderBottomWidth: 1, borderColor: '#F1F5F9',
  },
  tabBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 14,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabBtnActive: { borderBottomColor: themeColors.primaryDark },
  tabBtnText: { fontSize: 13, fontWeight: '600', color: '#94A3B8' },
  tabBtnTextActive: { color: themeColors.primaryDark },

  // Filter kelas
  filterBar: { backgroundColor: '#FFF', borderBottomWidth: 1, borderColor: '#F1F5F9', maxHeight: 52 },
  filterContent: { paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  filterChip: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20,
    borderWidth: 1, borderColor: '#E2E8F0', backgroundColor: '#F8FAFC',
  },
  filterChipOn: { backgroundColor: themeColors.primaryDark, borderColor: themeColors.primaryDark },
  filterChipText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  filterChipTextOn: { color: '#FFF' },

  // Pengumpulan content
  pengumpulanContent: { padding: 16, paddingBottom: 100 },

  tugasGroup: {
    backgroundColor: '#FFF', borderRadius: 16, marginBottom: 12,
    borderWidth: 1, borderColor: '#E2E8F0', overflow: 'hidden',
  },
  tugasGroupHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 14,
  },
  tugasGroupLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  tugasNoBadge: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: themeColors.primaryDark, justifyContent: 'center', alignItems: 'center',
  },
  tugasNoText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  tugasGroupTitle: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  tugasGroupMeta: { fontSize: 12, color: '#64748B', marginTop: 2 },

  submissionList: { borderTopWidth: 1, borderColor: '#F1F5F9', padding: 12, gap: 10 },
  noSubmission: { fontSize: 13, color: '#94A3B8', textAlign: 'center', paddingVertical: 12 },

  submissionCard: {
    backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  submissionTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  submissionAvatar: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: themeColors.primaryDark, justifyContent: 'center', alignItems: 'center',
  },
  submissionAvatarText: { color: '#FFF', fontSize: 14, fontWeight: '700' },
  submissionName: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  submissionNim: { fontSize: 11, color: '#94A3B8' },
  submissionTime: { fontSize: 11, color: '#94A3B8' },
  tipeBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
  },
  tipeBadgeText: { fontSize: 11, fontWeight: '700' },

  hapusSubBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#FEF2F2', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6,
  },
  hapusSubBtnText: { fontSize: 11, fontWeight: '600', color: '#EF4444' },

  fileRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#FEF2F2', padding: 8, borderRadius: 8,
  },
  fileText: { fontSize: 12, color: '#DC2626', fontWeight: '500', flex: 1 },
  linkRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#EFF6FF', padding: 8, borderRadius: 8,
  },
  linkText: { fontSize: 12, fontWeight: '500', flex: 1 },
  catatanRow: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 6,
    marginTop: 6, backgroundColor: '#F1F5F9', padding: 8, borderRadius: 8,
  },
  catatanText: { fontSize: 12, color: '#64748B', flex: 1 },

  // Nilai tugas inline
  nilaiTugasBox: {
    marginTop: 10, backgroundColor: '#FFFBEB',
    borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: '#FDE68A',
  },
  nilaiTugasHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8,
  },
  nilaiTugasLabel: {
    fontSize: 11, fontWeight: '700', color: '#92400E', letterSpacing: 0.5, flex: 1,
  },
  nilaiSudahBadge: {
    backgroundColor: '#F59E0B', borderRadius: 8,
    paddingHorizontal: 8, paddingVertical: 2,
  },
  nilaiSudahText: { fontSize: 11, fontWeight: '700', color: '#FFF' },
  nilaiInputRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  nilaiInput: {
    flex: 1, backgroundColor: '#FFF', borderWidth: 1.5, borderColor: '#FDE68A',
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8,
    fontSize: 16, fontWeight: '700', color: '#0F172A', textAlign: 'center',
  },
  nilaiSimpanBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: themeColors.primaryDark, borderRadius: 8,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  nilaiSimpanText: { fontSize: 12, fontWeight: '700', color: '#FFF' },
  feedbackInput: {
    backgroundColor: '#FFF', borderWidth: 1, borderColor: '#FDE68A',
    borderRadius: 8, padding: 10, fontSize: 12, color: '#0F172A',
    minHeight: 44,
  },

  // Nilai tab
  scrollContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 110 },
  selectorLabel: { fontSize: 16, fontWeight: 'bold', color: '#1E293B', marginBottom: 12 },
  pillsContainer: { marginBottom: 16 },
  pillsContent: { gap: 8 },
  pill: {
    backgroundColor: '#FFF', borderRadius: 20, paddingVertical: 10, paddingHorizontal: 18,
    borderWidth: 1.5, borderColor: '#E2E8F0', marginRight: 8,
  },
  pillActive: { backgroundColor: themeColors.primaryDark, borderColor: themeColors.primaryDark },
  pillText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  pillTextActive: { color: '#FFF' },
  matkulInfoCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#ECFDF5',
    borderRadius: 16, padding: 14, marginBottom: 20, borderWidth: 1, borderColor: '#A7F3D0',
  },
  matkulInfoIcon: {
    width: 44, height: 44, borderRadius: 14, backgroundColor: '#D1FAE5',
    justifyContent: 'center', alignItems: 'center', marginRight: 14,
  },
  matkulInfoText: { flex: 1 },
  matkulInfoName: { fontSize: 15, fontWeight: 'bold', color: '#065F46' },
  matkulInfoDetail: { fontSize: 12, color: '#047857', marginTop: 2 },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  listHeaderText: { fontSize: 16, fontWeight: 'bold', color: '#1E293B' },
  listHeaderCount: { fontSize: 13, color: '#94A3B8' },
  emptyState: { alignItems: 'center', paddingVertical: 50 },
  emptyTitle: { fontSize: 17, fontWeight: 'bold', color: '#64748B', marginTop: 12 },
  emptyDesc: { fontSize: 13, color: '#94A3B8', textAlign: 'center', marginTop: 6, paddingHorizontal: 30 },
  studentCard: {
    backgroundColor: '#FFF', borderRadius: 18, padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2,
  },
  studentTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  studentAvatar: {
    width: 42, height: 42, borderRadius: 14, backgroundColor: themeColors.primaryDark,
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  avatarText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
  studentInfo: { flex: 1 },
  studentName: { fontSize: 15, fontWeight: '600', color: '#1E293B' },
  studentNim: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  gradeBadge: { width: 38, height: 38, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  gradeBadgeText: { fontSize: 16, fontWeight: 'bold' },
  gradeInputRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 4,
  },
  gradeLabel: { fontSize: 13, color: '#64748B', marginRight: 10 },
  gradeInput: { flex: 1, fontSize: 16, fontWeight: 'bold', color: '#1E293B', paddingVertical: 10, textAlign: 'right' },
  simpanBtn: {
    flexDirection: 'row', backgroundColor: themeColors.primaryDark, borderRadius: 16,
    paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 10,
    shadowColor: themeColors.primaryDark, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
  },
  simpanBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },

  // Alert
  alertOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.45)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  alertBox: {
    backgroundColor: '#FFF', borderRadius: 20, padding: 24, alignItems: 'center',
    width: '100%', maxWidth: 320,
  },
  alertIconCircle: { width: 72, height: 72, borderRadius: 36, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  alertTitleText: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 8, textAlign: 'center' },
  alertMessageText: { fontSize: 14, color: '#475569', textAlign: 'center', lineHeight: 20, marginBottom: 20 },
  alertButton: { width: '100%', paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  alertButtonText: { color: '#FFF', fontSize: 14, fontWeight: '700' },
});

export default PenilaianScreen;

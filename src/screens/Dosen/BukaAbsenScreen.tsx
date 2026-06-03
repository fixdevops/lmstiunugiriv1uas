import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Platform, Alert, ScrollView, Modal, ActivityIndicator, Linking, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AbsensiQrCard from '../../components/AbsensiQrCard';
import { useSupabase } from '../../context/SupabaseContext';
import { fetchKelas, fetchMatkul, fetchMahasiswaByKelas } from '../../services/lmsApi';
import {
  bukaAbsensiSesi,
  refreshQrToken,
  tutupAbsensiSesi,
  inputIzinManual,
  fetchAbsensiSesi,
  fetchSesiAktif,
  resolveJadwalIdForAbsensi,
  fetchDetailIzin,
  getIzinFileSignedUrl,
} from '../../services/absensiApi';
import { showAlert, showConfirm, showSuccess } from '../../utils/alertUtils';
import { outerContainerStyle, innerContainerStyle } from '../../utils/responsive';
import AdminScreenHeader from '../../components/AdminScreenHeader';
import type { AbsensiSesi, AbsensiRecord } from '../../services/absensiApi';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import type { Matkul, Kelas, User } from '../../types';
import { supabase } from '../../lib/supabase';

const QR_REFRESH_MS = 5 * 60 * 1000;
const PRIMARY = '#10B981';

const BukaAbsenScreen = ({ navigation }: any) => {
  const { user } = useSupabase();

  // Data dari profil dosen
  const [matkulList, setMatkulList] = useState<Matkul[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [mahasiswaList, setMahasiswaList] = useState<User[]>([]);

  // Pilihan dosen
  const [selectedMatkul, setSelectedMatkul] = useState<Matkul | null>(null);
  const [selectedKelas, setSelectedKelas] = useState<Kelas | null>(null);

  // Sesi
  const [sesi, setSesi] = useState<AbsensiSesi | null>(null);
  const [absensiList, setAbsensiList] = useState<AbsensiRecord[]>([]);
  const [loadingBuka, setLoadingBuka] = useState(false);
  const [loadingTutup, setLoadingTutup] = useState(false);

  // QR Timer
  const [qrToken, setQrToken] = useState<string | null>(null);
  const [qrSecondsLeft, setQrSecondsLeft] = useState(300);
  const qrTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const qrRefreshRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const qrInitialTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Izin Modal
  const [izinModal, setIzinModal] = useState(false);
  const [izinTarget, setIzinTarget] = useState<User | null>(null);
  const [izinStatus, setIzinStatus] = useState<'izin' | 'sakit'>('izin');
  const [savingIzin, setSavingIzin] = useState(false);

  // Detail Izin Modal
  const [detailModal, setDetailModal] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailData, setDetailData] = useState<{alasan: string, file_url?: string} | null>(null);
  const [detailTarget, setDetailTarget] = useState<AbsensiRecord | null>(null);
  const [signedImageUrl, setSignedImageUrl] = useState<string | null>(null);

  const openDetailIzin = async (record: AbsensiRecord) => {
    const sId = record.sesi_id || sesi?.id;
    if (!sId) return;
    setDetailTarget(record);
    setDetailModal(true);
    setDetailLoading(true);
    setDetailData(null);
    try {
      const data = await fetchDetailIzin(sId, record.mahasiswa_id);
      setDetailData(data || { alasan: 'Tidak ada lampiran/keterangan (Diinput manual oleh dosen)' });
      if (data?.file_url) {
        const signed = await getIzinFileSignedUrl(data.file_url);
        setSignedImageUrl(signed);
      } else {
        setSignedImageUrl(null);
      }
    } catch (e) {} finally {
      setDetailLoading(false);
    }
  };

  // ── Load matkul & kelas milik dosen ──────────────────────────────────────
  const loadData = useCallback(async () => {
    if (!user?.id) return;
    try {
      const [allMatkul, allKelas] = await Promise.all([fetchMatkul(), fetchKelas()]);
      // Filter sesuai yang dipegang dosen
      const myMatkul = user.matkul_ids?.length
        ? allMatkul.filter((m) => user.matkul_ids!.includes(m.id))
        : allMatkul;
      const myKelas = user.kelas_ids?.length
        ? allKelas.filter((k) => user.kelas_ids!.includes(k.id))
        : allKelas;
      setMatkulList(myMatkul);
      setKelasList(myKelas);
      if (!selectedMatkul && myMatkul.length > 0) setSelectedMatkul(myMatkul[0]);
      if (!selectedKelas && myKelas.length > 0) setSelectedKelas(myKelas[0]);
    } catch {
      showAlert('Error', 'Gagal memuat data.');
    }
  }, [user?.id, user?.matkul_ids, user?.kelas_ids]);

  const loadOpenSesi = useCallback(async () => {
    if (!user?.id || !selectedMatkul || !selectedKelas) {
      stopQrTimer();
      setSesi(null);
      setQrToken(null);
      setAbsensiList([]);
      return;
    }
    try {
      const jadwalId = await resolveJadwalIdForAbsensi(
        selectedMatkul.id,
        selectedKelas.id,
        user.id
      );
      const open = await fetchSesiAktif(jadwalId);
      if (open?.is_open) {
        setSesi(open);
        setQrToken(open.qr_token);
        setAbsensiList(await fetchAbsensiSesi(open.id));
        startQrTimer(open);
      } else {
        stopQrTimer();
        setSesi(null);
        setQrToken(null);
        setAbsensiList([]);
      }
    } catch {
      /* ignore — dosen bisa tap buka sesi manual */
    }
  }, [user?.id, selectedMatkul?.id, selectedKelas?.id]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  useEffect(() => {
    loadOpenSesi();
  }, [loadOpenSesi]);

  // ── Load mahasiswa saat kelas dipilih ─────────────────────────────────────
  useEffect(() => {
    if (!selectedKelas) return;
    fetchMahasiswaByKelas(selectedKelas.id).then(setMahasiswaList).catch(() => {});
  }, [selectedKelas?.id]);

  // Realtime: refresh absensi saat ada yang check-in
  useEffect(() => {
    if (!sesi?.id) return;
    const channel = supabase
      .channel(`absensi-sesi-${sesi.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'absensi', filter: `sesi_id=eq.${sesi.id}` },
        async () => { const a = await fetchAbsensiSesi(sesi.id); setAbsensiList(a); })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [sesi?.id]);

  // ── QR Timer ──────────────────────────────────────────────────────────────
  const startQrTimer = (s: AbsensiSesi) => {
    stopQrTimer();
    const expiresAt = s.qr_expires_at ? new Date(s.qr_expires_at).getTime() : Date.now() + QR_REFRESH_MS;
    qrTimerRef.current = setInterval(() => {
      setQrSecondsLeft(Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)));
    }, 1000);
    const msLeft = expiresAt - Date.now();
    const doRefresh = async () => {
      if (!s.id) return;
      try {
        const { token, expiresAt: newExp } = await refreshQrToken(s.id);
        setQrToken(token);
        setSesi((prev) => prev ? { ...prev, qr_token: token, qr_expires_at: newExp } : prev);
        setQrSecondsLeft(300);
        if (qrTimerRef.current) clearInterval(qrTimerRef.current);
        const newExpMs = new Date(newExp).getTime();
        qrTimerRef.current = setInterval(() => {
          setQrSecondsLeft(Math.max(0, Math.floor((newExpMs - Date.now()) / 1000)));
        }, 1000);
      } catch { /* ignore */ }
    };
    // Simpan timeout ke ref agar bisa di-cancel saat unmount
    qrInitialTimeoutRef.current = setTimeout(() => {
      doRefresh();
      qrRefreshRef.current = setInterval(doRefresh, QR_REFRESH_MS);
    }, msLeft > 0 ? msLeft : 0);
  };

  const stopQrTimer = () => {
    if (qrTimerRef.current) { clearInterval(qrTimerRef.current); qrTimerRef.current = null; }
    if (qrRefreshRef.current) { clearInterval(qrRefreshRef.current); qrRefreshRef.current = null; }
    if (qrInitialTimeoutRef.current) { clearTimeout(qrInitialTimeoutRef.current); qrInitialTimeoutRef.current = null; }
  };

  useEffect(() => () => stopQrTimer(), []);

  // ── Buka Sesi — pakai matkul+kelas, buat jadwal_id dummy ─────────────────
  const handleBukaSesi = async () => {
    if (!selectedMatkul || !selectedKelas || !user?.id) {
      showAlert('Peringatan', 'Pilih mata kuliah dan kelas terlebih dahulu.');
      return;
    }
    setLoadingBuka(true);
    try {
      const jadwalId = await resolveJadwalIdForAbsensi(
        selectedMatkul.id,
        selectedKelas.id,
        user.id
      );
      const newSesi = await bukaAbsensiSesi(jadwalId, user.id);
      setSesi(newSesi);
      setQrToken(newSesi.qr_token);
      setAbsensiList(await fetchAbsensiSesi(newSesi.id));
      startQrTimer(newSesi);
      showSuccess('Sesi absensi dibuka. Tampilkan QR ke mahasiswa.');
    } catch (e: unknown) {
      showAlert('Error', e instanceof Error ? e.message : 'Gagal membuka sesi.');
    } finally {
      setLoadingBuka(false);
    }
  };

  // ── Tutup Sesi ────────────────────────────────────────────────────────────
  const handleTutupSesi = () => {
    showConfirm(
      'Tutup Sesi',
      'Mahasiswa tanpa hadir/izin/sakit akan ditandai ALFA. Yang sudah izin tidak diubah. Lanjutkan?',
      async () => {
        if (!sesi || !selectedKelas) return;
        setLoadingTutup(true);
        try {
          const { alfaBaru } = await tutupAbsensiSesi(
            sesi.id,
            sesi.jadwal_id,
            mahasiswaList.map((m) => m.id)
          );
          stopQrTimer();
          setSesi(null);
          setQrToken(null);
          const a = await fetchAbsensiSesi(sesi.id);
          setAbsensiList(a);
          const izinTetap = a.filter((x) => x.status === 'izin' || x.status === 'sakit').length;
          const hadirTetap = a.filter((x) => x.status === 'hadir').length;
          showAlert(
            'Sesi Ditutup',
            alfaBaru > 0
              ? `${alfaBaru} mahasiswa ditandai alfa. Yang sudah izin/sakit (${izinTetap}) dan hadir (${hadirTetap}) tidak diubah.`
              : `Tidak ada mahasiswa baru yang ditandai alfa. Izin/sakit: ${izinTetap}, hadir: ${hadirTetap}.`
          );
        } catch (e: unknown) {
          showAlert('Error', e instanceof Error ? e.message : 'Gagal menutup sesi.');
        } finally {
          setLoadingTutup(false);
        }
      },
      true
    );
  };

  // ── Input Izin Manual ─────────────────────────────────────────────────────
  const handleSimpanIzin = async () => {
    if (!sesi || !izinTarget || !selectedKelas) return;
    setSavingIzin(true);
    try {
      await inputIzinManual({ sesiId: sesi.id, jadwalId: sesi.jadwal_id, mahasiswaId: izinTarget.id, status: 'izin' });
      const a = await fetchAbsensiSesi(sesi.id);
      setAbsensiList(a);
      setIzinModal(false);
    } catch (e: unknown) {
      showAlert('Error', e instanceof Error ? e.message : 'Gagal menyimpan izin.');
    }
    finally { setSavingIzin(false); }
  };

  // ── Helpers ───────────────────────────────────────────────────────────────
  const formatSeconds = (s: number) => `${Math.floor(s/60)}:${(s%60).toString().padStart(2,'0')}`;
  const getStatusColor = (s: string) => ({ hadir:'#10B981', izin:'#3B82F6', sakit:'#F59E0B', alfa:'#EF4444' }[s] ?? '#64748B');
  const getStatusBg = (s: string) => ({ hadir:'#ECFDF5', izin:'#EFF6FF', sakit:'#FFFBEB', alfa:'#FEF2F2' }[s] ?? '#F1F5F9');
  const getStatusLabel = (s: string) => ({ hadir:'Hadir', izin:'Izin', sakit:'Sakit', alfa:'Alfa' }[s] ?? s);

  const sudahAbsenIds = absensiList.map((a) => a.mahasiswa_id);
  const belumAbsen = mahasiswaList.filter((m) => !sudahAbsenIds.includes(m.id));
  const hadirCount = absensiList.filter((a) => a.status === 'hadir').length;
  const izinCount = absensiList.filter((a) => a.status === 'izin' || a.status === 'sakit').length;
  const alfaCount = absensiList.filter((a) => a.status === 'alfa').length;

  const qrSize = Platform.OS === 'web' ? 260 : 200;

  return (
    <View style={outerContainerStyle as object}>
    <View style={[innerContainerStyle as object, styles.container]}>
      {/* Header */}
      <AdminScreenHeader
        title="Buka Absensi"
        subtitle={sesi ? 'Sesi aktif' : 'Belum ada sesi'}
        right={
          <TouchableOpacity
            style={styles.headerActionBtn}
            onPress={() => navigation.getParent()?.navigate('RekapAbsensiDosen')}
          >
            <Ionicons name="calendar" size={22} color="#FFF" />
          </TouchableOpacity>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, Platform.OS === 'web' && styles.contentWeb]}
      >
        {Platform.OS === 'web' && (
          <View style={styles.webBanner}>
            <Ionicons name="desktop-outline" size={18} color="#1E40AF" />
            <Text style={styles.webBannerText}>
              Mode web: buka sesi & tampilkan QR di sini. Mahasiswa scan dari HP atau ketik kode.
            </Text>
          </View>
        )}

        {/* ── Pilih Matkul ─────────────────────────────────────────────── */}
        <Text style={styles.sectionLabel}>MATA KULIAH</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          {matkulList.length === 0 ? (
            <Text style={styles.emptyChip}>Belum ada mata kuliah terdaftar</Text>
          ) : matkulList.map((m) => (
            <TouchableOpacity
              key={m.id}
              style={[styles.chip, selectedMatkul?.id === m.id && styles.chipOn]}
              onPress={() => setSelectedMatkul(m)}
              activeOpacity={0.8}
            >
              <Text style={[styles.chipText, selectedMatkul?.id === m.id && styles.chipTextOn]} numberOfLines={1}>
                {m.nama}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── Pilih Kelas ──────────────────────────────────────────────── */}
        <Text style={styles.sectionLabel}>KELAS</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
          {kelasList.length === 0 ? (
            <Text style={styles.emptyChip}>Belum ada kelas terdaftar</Text>
          ) : kelasList.map((k) => (
            <TouchableOpacity
              key={k.id}
              style={[styles.chip, selectedKelas?.id === k.id && styles.chipOn]}
              onPress={() => setSelectedKelas(k)}
              activeOpacity={0.8}
            >
              <Text style={[styles.chipText, selectedKelas?.id === k.id && styles.chipTextOn]}>
                Kelas {k.nama}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── Info terpilih ─────────────────────────────────────────────── */}
        {selectedMatkul && selectedKelas && (
          <View style={styles.infoCard}>
            <Ionicons name="book-outline" size={16} color={PRIMARY} />
            <Text style={styles.infoText}>{selectedMatkul.nama} · Kelas {selectedKelas.nama} · {mahasiswaList.length} mahasiswa</Text>
          </View>
        )}

        {/* ── Sesi Aktif ───────────────────────────────────────────────── */}
        {sesi ? (
          <>
            {/* QR Card */}
            {qrToken ? (
              <AbsensiQrCard
                token={qrToken}
                tanggal={sesi.tanggal}
                size={qrSize}
                secondsLeft={qrSecondsLeft}
              />
            ) : (
              <View style={styles.qrLoading}>
                <ActivityIndicator color={PRIMARY} size="large" />
                <Text style={styles.qrLoadingText}>Memuat QR...</Text>
              </View>
            )}

            <View style={styles.qrCardInner}>
              {/* Statistik */}
              <View style={styles.statsRow}>
                <View style={[styles.statBox, { backgroundColor: '#ECFDF5' }]}>
                  <Text style={[styles.statNum, { color: PRIMARY }]}>{hadirCount}</Text>
                  <Text style={styles.statLbl}>Hadir</Text>
                </View>
                <View style={[styles.statBox, { backgroundColor: '#EFF6FF' }]}>
                  <Text style={[styles.statNum, { color: '#3B82F6' }]}>{izinCount}</Text>
                  <Text style={styles.statLbl}>Izin/Sakit</Text>
                </View>
                <View style={[styles.statBox, { backgroundColor: '#FEF9EE' }]}>
                  <Text style={[styles.statNum, { color: '#D97706' }]}>{belumAbsen.length}</Text>
                  <Text style={styles.statLbl}>Blm Masuk</Text>
                </View>
                <View style={[styles.statBox, { backgroundColor: '#FEF2F2' }]}>
                  <Text style={[styles.statNum, { color: '#EF4444' }]}>{alfaCount}</Text>
                  <Text style={styles.statLbl}>Alfa</Text>
                </View>
              </View>
            </View>

            {/* Belum absen */}
            {belumAbsen.length > 0 && (
              <>
                <View style={styles.alfaWarningBanner}>
                  <Ionicons name="warning-outline" size={16} color="#D97706" />
                  <Text style={styles.alfaWarningText}>
                    {belumAbsen.length} mahasiswa belum masuk — akan otomatis <Text style={{ fontWeight: '800', color: '#EF4444' }}>ALFA</Text> saat sesi ditutup
                  </Text>
                </View>
                <Text style={[styles.sectionLabel, { marginTop: 8, color: '#D97706' }]}>BELUM MASUK ({belumAbsen.length})</Text>
                {belumAbsen.map((m) => (
                  <TouchableOpacity
                    key={m.id}
                    style={[styles.mhsRow, styles.mhsRowBelum]}
                    onPress={() => { setIzinTarget(m); setIzinStatus('izin'); setIzinModal(true); }}
                    activeOpacity={0.75}
                  >
                    <View style={[styles.mhsAvatar, { backgroundColor: '#FEF3C7' }]}>
                      <Text style={[styles.mhsAvatarText, { color: '#D97706' }]}>{m.name.charAt(0).toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.mhsName}>{m.name}</Text>
                      <Text style={styles.mhsNim}>NIM: {m.nim_nip}</Text>
                      <Text style={styles.alfaHintText}>→ akan jadi Alfa jika tidak diproses</Text>
                    </View>
                    <View style={styles.belumMasukBadge}>
                      <Text style={styles.belumMasukBadgeText}>Belum{'\n'}Masuk</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </>
            )}

            {/* Rekap */}
            {absensiList.length > 0 && (
              <>
                <Text style={[styles.sectionLabel, { marginTop: 16 }]}>REKAP ABSENSI</Text>
                {absensiList.map((a) => (
                  <TouchableOpacity 
                    key={a.id} 
                    style={styles.mhsRow}
                    activeOpacity={(a.status === 'izin' || a.status === 'sakit') ? 0.7 : 1}
                    onPress={() => { if (a.status === 'izin' || a.status === 'sakit') openDetailIzin(a); }}
                  >
                    <View style={[styles.mhsAvatar, { backgroundColor: getStatusBg(a.status) }]}>
                      <Text style={[styles.mhsAvatarText, { color: getStatusColor(a.status) }]}>{(a.mahasiswa_name ?? '-').charAt(0).toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.mhsName}>{a.mahasiswa_name}</Text>
                      <Text style={styles.mhsNim}>NIM: {a.mahasiswa_nim}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusBg(a.status) }]}>
                      <Text style={[styles.statusBadgeText, { color: getStatusColor(a.status) }]}>{getStatusLabel(a.status)}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </>
            )}

            {/* Tutup Sesi */}
            <TouchableOpacity style={styles.tutupBtn} onPress={handleTutupSesi} disabled={loadingTutup} activeOpacity={0.8}>
              {loadingTutup ? <ActivityIndicator color="#FFF" /> : <><Ionicons name="lock-closed-outline" size={18} color="#FFF" /><Text style={styles.tutupBtnText}>Tutup Sesi & Rekap Alfa</Text></>}
            </TouchableOpacity>
          </>
        ) : (
          <>
            {/* Rekap sesi terakhir */}
            {absensiList.length > 0 && (
              <>
                <Text style={styles.sectionLabel}>REKAP SESI TERAKHIR</Text>
                {absensiList.map((a) => (
                  <TouchableOpacity 
                    key={a.id} 
                    style={styles.mhsRow}
                    activeOpacity={(a.status === 'izin' || a.status === 'sakit') ? 0.7 : 1}
                    onPress={() => { if (a.status === 'izin' || a.status === 'sakit') openDetailIzin(a); }}
                  >
                    <View style={[styles.mhsAvatar, { backgroundColor: getStatusBg(a.status) }]}>
                      <Text style={[styles.mhsAvatarText, { color: getStatusColor(a.status) }]}>{(a.mahasiswa_name ?? '-').charAt(0).toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.mhsName}>{a.mahasiswa_name}</Text>
                      <Text style={styles.mhsNim}>NIM: {a.mahasiswa_nim}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusBg(a.status) }]}>
                      <Text style={[styles.statusBadgeText, { color: getStatusColor(a.status) }]}>{getStatusLabel(a.status)}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </>
            )}

            <TouchableOpacity style={styles.bukaBtn} onPress={handleBukaSesi} disabled={loadingBuka || !selectedMatkul || !selectedKelas} activeOpacity={0.8}>
              {loadingBuka ? <ActivityIndicator color="#FFF" /> : <><Ionicons name="qr-code-outline" size={20} color="#FFF" /><Text style={styles.bukaBtnText}>Buka Sesi Absensi</Text></>}
            </TouchableOpacity>
          </>
        )}
      </ScrollView>

      {/* Modal Izin */}
      <Modal visible={izinModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Input Izin Manual</Text>
            <Text style={styles.modalSub}>{izinTarget?.name}</Text>
            <Text style={{ fontSize: 13, color: '#64748B', marginBottom: 20 }}>
              Mahasiswa ini akan tercatat <Text style={{ fontWeight: '700', color: '#3B82F6' }}>Izin</Text> pada sesi ini.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setIzinModal(false)}><Text style={styles.modalCancelText}>Batal</Text></TouchableOpacity>
              <TouchableOpacity style={styles.modalSaveBtn} onPress={handleSimpanIzin} disabled={savingIzin}>
                {savingIzin ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={styles.modalSaveText}>Tandai Izin</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal Detail Izin */}
      <Modal visible={detailModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { maxHeight: '85%' }]}>
            <Text style={styles.modalTitle}>Detail Izin</Text>
            <Text style={styles.modalSub}>{detailTarget?.mahasiswa_name}</Text>
            
            {detailLoading ? (
              <ActivityIndicator color={PRIMARY} size="large" style={{ marginVertical: 30 }} />
            ) : (
              <ScrollView showsVerticalScrollIndicator={false} style={{ marginBottom: 16 }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#64748B', marginBottom: 6 }}>Keterangan:</Text>
                <Text style={{ fontSize: 14, color: '#0F172A', lineHeight: 22, marginBottom: 16 }}>
                  {detailData?.alasan || 'Tidak ada keterangan (diinput manual oleh dosen)'}
                </Text>
                
                {signedImageUrl ? (
                  <View>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: '#64748B', marginBottom: 8 }}>Bukti Lampiran:</Text>
                    {Platform.OS === 'web' ? (
                      // @ts-ignore
                      <img
                        src={signedImageUrl}
                        style={{ width: '100%', maxHeight: 280, objectFit: 'contain', borderRadius: 10, backgroundColor: '#F1F5F9' }}
                        alt="Bukti izin"
                      />
                    ) : (
                      <Image
                        source={{ uri: signedImageUrl }}
                        style={{ width: '100%', height: 240, borderRadius: 10, backgroundColor: '#F1F5F9' }}
                        resizeMode="contain"
                      />
                    )}
                  </View>
                ) : detailData?.file_url ? (
                  <View style={{ backgroundColor: '#FEF9EE', padding: 12, borderRadius: 8 }}>
                    <Text style={{ fontSize: 13, color: '#D97706', textAlign: 'center' }}>Memuat gambar...</Text>
                  </View>
                ) : (
                  <View style={{ backgroundColor: '#F8FAFC', padding: 12, borderRadius: 8 }}>
                    <Text style={{ fontSize: 13, color: '#94A3B8', textAlign: 'center' }}>Tidak ada lampiran foto</Text>
                  </View>
                )}
              </ScrollView>
            )}

            <TouchableOpacity style={{ backgroundColor: '#F1F5F9', paddingVertical: 12, borderRadius: 10 }} onPress={() => setDetailModal(false)}>
              <Text style={{ textAlign: 'center', fontWeight: '700', color: '#64748B' }}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  headerActionBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },
  content: { padding: 16, paddingBottom: 100 },
  contentWeb: { paddingBottom: 120 },
  webBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  webBannerText: { flex: 1, fontSize: 13, color: '#1E40AF', lineHeight: 18 },
  qrCardInner: { marginTop: 8, marginBottom: 16 },
  qrLoading: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  qrLoadingText: { marginTop: 12, fontSize: 13, color: '#64748B' },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: '#94A3B8', letterSpacing: 0.8, marginBottom: 8 },
  emptyChip: { fontSize: 13, color: '#94A3B8', paddingVertical: 10 },
  chip: { backgroundColor: '#FFF', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, borderWidth: 1.5, borderColor: '#E2E8F0', maxWidth: 200 },
  chipOn: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  chipText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  chipTextOn: { color: '#FFF' },
  infoCard: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#ECFDF5', borderRadius: 10, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#A7F3D0' },
  infoText: { flex: 1, fontSize: 13, color: '#064E3B', fontWeight: '500' },
  qrCard: { backgroundColor: '#FFF', borderRadius: 16, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: '#E2E8F0' },
  qrTimerRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16 },
  qrTimer: { fontSize: 13, fontWeight: '600', color: PRIMARY },
  qrCodeWrap: { alignItems: 'center', marginBottom: 16 },
  qrCodeBox: { backgroundColor: '#FFF', padding: 12, borderRadius: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3, marginBottom: 12 },
  qrTokenText: { fontSize: 26, fontWeight: '800', color: '#064E3B', letterSpacing: 6 },
  qrTokenHint: { fontSize: 12, color: '#64748B', marginTop: 6 },
  statsRow: { flexDirection: 'row', gap: 8 },
  statBox: { flex: 1, borderRadius: 10, padding: 10, alignItems: 'center' },
  statNum: { fontSize: 20, fontWeight: '800' },
  statLbl: { fontSize: 9, color: '#64748B', fontWeight: '600', marginTop: 2 },
  mhsRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFF', borderRadius: 10, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#F1F5F9' },
  mhsRowBelum: { borderColor: '#FDE68A', backgroundColor: '#FFFBEB' },
  mhsAvatar: { width: 36, height: 36, borderRadius: 10, backgroundColor: PRIMARY, justifyContent: 'center', alignItems: 'center' },
  mhsAvatarText: { color: '#FFF', fontSize: 14, fontWeight: '700' },
  mhsName: { fontSize: 13, fontWeight: '600', color: '#0F172A' },
  mhsNim: { fontSize: 11, color: '#94A3B8' },
  alfaHintText: { fontSize: 10, color: '#EF4444', fontWeight: '600', marginTop: 2 },
  alfaWarningBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FDE68A',
    borderRadius: 10, padding: 12, marginTop: 16, marginBottom: 4,
  },
  alfaWarningText: { flex: 1, fontSize: 12, color: '#92400E', lineHeight: 18 },
  izinBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#EFF6FF', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  izinBtnText: { fontSize: 12, fontWeight: '600', color: '#3B82F6' },
  belumMasukBadge: { backgroundColor: '#FEF3C7', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8, alignItems: 'center' },
  belumMasukBadgeText: { fontSize: 10, fontWeight: '700', color: '#D97706', textAlign: 'center', lineHeight: 14 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  statusBadgeText: { fontSize: 12, fontWeight: '700' },
  bukaBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: PRIMARY, borderRadius: 14, paddingVertical: 16, marginTop: 8 },
  bukaBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  tutupBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#EF4444', borderRadius: 14, paddingVertical: 14, marginTop: 16 },
  tutupBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modalBox: { backgroundColor: '#FFF', borderRadius: 20, padding: 24, width: '100%', maxWidth: 340 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  modalSub: { fontSize: 13, color: '#64748B', marginBottom: 20 },
  izinTypeRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  izinTypeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 10, borderWidth: 1.5, borderColor: '#E2E8F0', backgroundColor: '#F8FAFC' },
  izinTypeBtnOn: { backgroundColor: '#3B82F6', borderColor: '#3B82F6' },
  izinTypeBtnSakit: { backgroundColor: '#F59E0B', borderColor: '#F59E0B' },
  izinTypeText: { fontSize: 14, fontWeight: '600', color: '#64748B' },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  modalCancelBtn: { paddingVertical: 10, paddingHorizontal: 16 },
  modalCancelText: { color: '#64748B', fontWeight: '600' },
  modalSaveBtn: { backgroundColor: PRIMARY, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8, minWidth: 80, alignItems: 'center' },
  modalSaveText: { color: '#FFF', fontWeight: '700' },
});

export default BukaAbsenScreen;

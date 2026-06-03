import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  TextInput, Platform, Modal, ActivityIndicator, Alert, Image,
  KeyboardAvoidingView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSupabase } from '../../context/SupabaseContext';
import { fetchJadwal, fetchMatkul } from '../../services/lmsApi';
import {
  fetchSesiAktifByKelas, checkInWithToken, submitIzinMahasiswa,
  submitIzinPending, uploadIzinFile,
} from '../../services/absensiApi';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import { outerContainerStyle, innerContainerStyle } from '../../utils/responsive';
import * as ImagePickerWrapper from '../../components/ImagePickerWrapper';
import QrScannerWrapper from '../../components/QrScannerWrapper';
import type { Jadwal, Matkul } from '../../types';
import { formatTanggalAbsensi, todayIsoDate } from '../../utils/qrAbsensi';

const PRIMARY = '#10B981';

type SesiAktif = {
  id: string; jadwal_id: string; tanggal?: string;
  qr_token: string | null;
  qr_expires_at: string | null; is_open: boolean;
  matkul_nama?: string; jam_mulai?: string; jam_selesai?: string; ruangan?: string;
};

const AbsensiScreen = ({ route }: any) => {
  const { user } = useSupabase();
  const [activeTab, setActiveTab] = useState<'absen' | 'izin'>('absen');

  // Sesi aktif dari dosen
  const [sesiAktif, setSesiAktif] = useState<SesiAktif | null>(null);
  const [loadingSesi, setLoadingSesi] = useState(true);

  // Absen state
  const [qrInput, setQrInput] = useState('');
  const [submittingQr, setSubmittingQr] = useState(false);
  const [absenBerhasil, setAbsenBerhasil] = useState(false);
  const [absenMatkulNama, setAbsenMatkulNama] = useState('');
  // Kamera scanner
  const [cameraVisible, setCameraVisible] = useState(false);

  // Izin state — hanya satu jenis (izin), alasan diisi mahasiswa
  const [alasanIzin, setAlasanIzin] = useState('');
  const [fotoIzin, setFotoIzin] = useState<string | null>(null);
  const [submittingIzin, setSubmittingIzin] = useState(false);
  const [izinBerhasil, setIzinBerhasil] = useState(false);

  // Alert
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMsg, setAlertMsg] = useState('');
  const showAlert = (title: string, msg: string) => {
    setAlertTitle(title); setAlertMsg(msg); setAlertVisible(true);
  };

  const hariIndo = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const tanggalStr = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  // ── Load sesi aktif ──────────────────────────────────────────────────────
  const loadSesi = useCallback(async () => {
    if (!user?.kelas_id) { setLoadingSesi(false); return; }
    setLoadingSesi(true);
    try {
      const sesi = await fetchSesiAktifByKelas(user.kelas_id);
      setSesiAktif(sesi as SesiAktif | null);
    } catch { setSesiAktif(null); }
    finally { setLoadingSesi(false); }
  }, [user?.kelas_id]);

  useFocusEffect(useCallback(() => {
    loadSesi();
    setAbsenBerhasil(false);
    setIzinBerhasil(false);
    setQrInput('');
  }, [loadSesi]));

  // Realtime: refresh saat sesi dibuka/ditutup dosen
  useRealtimeRefresh(['absensi_sesi'], loadSesi, !!user?.kelas_id);

  useEffect(() => {
    if (route?.params?.initialTab) setActiveTab(route.params.initialTab);
  }, [route?.params?.initialTab]);

  // ── Scan QR / input token ────────────────────────────────────────────────
  const handleAbsen = async () => {
    if (!user?.id || !user?.kelas_id) { showAlert('Info', 'Data kelas tidak ditemukan.'); return; }
    if (!qrInput.trim()) { showAlert('Peringatan', 'Masukkan kode QR dari dosen.'); return; }
    await processToken(qrInput.trim());
  };

  // ── Handler scan QR dari kamera ──────────────────────────────────────────
  const handleQrScanned = async (data: string) => {
    setCameraVisible(false);
    await processToken(data.trim());
  };

  // ── Proses token (dipakai oleh manual input & kamera scan) ───────────────
  const processToken = async (token: string) => {
    if (!user?.id || !user?.kelas_id) { showAlert('Info', 'Data kelas tidak ditemukan.'); return; }
    setSubmittingQr(true);
    try {
      const result = await checkInWithToken({ token, mahasiswaId: user.id, kelasId: user.kelas_id });
      if (result.success) {
        setAbsenBerhasil(true);
        setAbsenMatkulNama(result.matkulNama ?? sesiAktif?.matkul_nama ?? '-');
        setQrInput('');
      } else {
        showAlert('Gagal', result.message);
      }
    } catch (e: any) {
      showAlert('Error', e?.message ?? 'Gagal mencatat kehadiran.');
    } finally { setSubmittingQr(false); }
  };

  // ── Pilih foto lampiran ──────────────────────────────────────────────────
  const handlePickFoto = async () => {
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file'; input.accept = 'image/*';
      input.onchange = (e: any) => {
        const file = e.target.files?.[0];
        if (file) setFotoIzin(URL.createObjectURL(file));
      };
      input.click(); return;
    }
    const { status } = await ImagePickerWrapper.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Izin Diperlukan', 'Butuh akses galeri.'); return; }
    const result = await ImagePickerWrapper.launchImageLibraryAsync({
      mediaTypes: ImagePickerWrapper.MediaTypeOptions.Images,
      allowsEditing: true, quality: 0.7,
    });
    if (!result.canceled && result.assets?.[0]) setFotoIzin(result.assets[0].uri);
  };

  // ── Submit izin ──────────────────────────────────────────────────────────
  const handleKirimIzin = async () => {
    if (!user?.id) return;
    if (!alasanIzin.trim()) { showAlert('Peringatan', 'Isi alasan terlebih dahulu.'); return; }
    if (!sesiAktif) { showAlert('Info', 'Tidak ada sesi absensi aktif saat ini.'); return; }
    setSubmittingIzin(true);
    try {
      let fileUrl: string | undefined;
      // Upload foto lampiran jika ada
      if (fotoIzin) {
        const ext = fotoIzin.split('.').pop()?.toLowerCase() ?? 'jpg';
        const mimeType = ext === 'png' ? 'image/png' : 'image/jpeg';
        fileUrl = await uploadIzinFile({
          fileUri: fotoIzin,
          fileName: `izin.${ext}`,
          mimeType,
          userId: user.id,
        });
      }
      // Submit dengan status PENDING
      const result = await submitIzinPending({
        sesiId: sesiAktif.id,
        jadwalId: sesiAktif.jadwal_id,
        mahasiswaId: user.id,
        jenis: 'izin',
        alasan: alasanIzin,
        fileUrl,
      });
      if (result.success) {
        setIzinBerhasil(true);
        setAlasanIzin('');
        setFotoIzin(null);
      } else {
        showAlert('Gagal', result.message);
      }
    } catch (e: any) {
      showAlert('Error', e?.message ?? 'Gagal mengirim izin.');
    } finally { setSubmittingIzin(false); }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
    <View style={outerContainerStyle as any}>
      <View style={[innerContainerStyle as any, { flex: 1 }]}>

        {/* ── Header ──────────────────────────────────────────────── */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Absensi & Izin</Text>
          <Text style={styles.headerSub}>{tanggalStr}</Text>
        </View>

        {/* ── Tab Bar ─────────────────────────────────────────────── */}
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'absen' && styles.tabBtnActive]}
            onPress={() => setActiveTab('absen')}
          >
            <Text style={[styles.tabText, activeTab === 'absen' && styles.tabTextActive]}>Scan Qr</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'izin' && styles.tabBtnActive]}
            onPress={() => setActiveTab('izin')}
          >
            <Text style={[styles.tabText, activeTab === 'izin' && styles.tabTextActive]}>Pengajuan Izin</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

          {/* ══════════════════════════════════════════════════════
              TAB: SCAN QR
          ══════════════════════════════════════════════════════ */}
          {activeTab === 'absen' && (
            <>
              {loadingSesi ? (
                <ActivityIndicator style={{ marginTop: 40 }} color={PRIMARY} />
              ) : absenBerhasil ? (
                /* ── Sukses absen ── */
                <View style={styles.successBox}>
                  <View style={styles.successCircle}>
                    <Ionicons name="checkmark-circle" size={72} color={PRIMARY} />
                  </View>
                  <Text style={styles.successTitle}>Kehadiran Tercatat!</Text>
                  <Text style={styles.successDesc}>
                    Berhasil absen untuk{'\n'}
                    <Text style={{ fontWeight: '700', color: PRIMARY }}>{absenMatkulNama}</Text>
                  </Text>
                  <View style={styles.successMeta}>
                    <Ionicons name="time-outline" size={16} color={PRIMARY} />
                    <Text style={styles.successMetaText}>
                      {new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                  <TouchableOpacity style={styles.resetBtn} onPress={() => setAbsenBerhasil(false)}>
                    <Text style={styles.resetBtnText}>Kembali</Text>
                  </TouchableOpacity>
                </View>
              ) : sesiAktif ? (
                /* ── Ada sesi aktif ── */
                <>
                  {/* Kartu sesi aktif sesuai referensi */}
                  <View style={styles.sesiCard}>
                    <View style={styles.sesiCardLeft}>
                      <Text style={styles.sesiCardLabel}>Matkul Aktif Sekarang</Text>
                      <Text style={styles.sesiCardMatkul}>{sesiAktif.matkul_nama}</Text>
                      <Text style={styles.sesiCardJam}>
                        {sesiAktif.jam_mulai} - {sesiAktif.jam_selesai}
                        {sesiAktif.ruangan ? `. ${sesiAktif.ruangan}` : ''}
                      </Text>
                      <Text style={styles.sesiCardTanggal}>
                        Tanggal absen: {formatTanggalAbsensi(sesiAktif.tanggal ?? todayIsoDate())}
                      </Text>
                    </View>
                    {/* Tombol scan kamera — hanya di native */}
                    {Platform.OS !== 'web' && (
                      <TouchableOpacity
                        style={styles.scanQrBtn}
                        onPress={() => setCameraVisible(true)}
                        activeOpacity={0.8}
                      >
                        <MaterialCommunityIcons name="qrcode-scan" size={14} color="#FFF" />
                        <Text style={styles.scanQrBtnText}>Scan Qr</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {/* Input kode QR manual */}
                  <View style={styles.qrSection}>
                    <View style={styles.qrFrameBox}>
                      <View style={styles.qrCornerTL} /><View style={styles.qrCornerTR} />
                      <View style={styles.qrCornerBL} /><View style={styles.qrCornerBR} />
                      <MaterialCommunityIcons name="qrcode-scan" size={80} color={PRIMARY} />
                    </View>
                    <Text style={styles.qrHint}>
                      {Platform.OS !== 'web'
                        ? 'Scan QR dosen (berisi tanggal + kode) atau ketik 8 huruf kode saja'
                        : 'Ketik kode 8 huruf dari layar dosen (tanggal dicek otomatis)'}
                    </Text>
                    <TextInput
                      style={styles.qrInput}
                      placeholder="Kode, mis. AB3X7K2P"
                      placeholderTextColor="#94A3B8"
                      value={qrInput}
                      onChangeText={(t) => setQrInput(t.toUpperCase())}
                      autoCapitalize="characters"
                      maxLength={40}
                      autoCorrect={false}
                    />
                    <TouchableOpacity
                      style={[styles.konfirmasiBtn, (!qrInput.trim() || submittingQr) && styles.konfirmasiBtnDisabled]}
                      onPress={handleAbsen}
                      disabled={!qrInput.trim() || submittingQr}
                      activeOpacity={0.8}
                    >
                      {submittingQr
                        ? <ActivityIndicator color="#FFF" />
                        : <Text style={styles.konfirmasiBtnText}>Konfirmasi Kehadiran</Text>
                      }
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                /* ── Tidak ada sesi aktif ── */
                <View style={styles.noSesiBox}>
                  <MaterialCommunityIcons name="qrcode-scan" size={56} color="#CBD5E1" />
                  <Text style={styles.noSesiTitle}>Belum Ada Sesi Absensi</Text>
                  <Text style={styles.noSesiDesc}>
                    Dosen belum membuka sesi absensi untuk kelas Anda.{'\n'}
                    Halaman ini akan otomatis update saat dosen membuka sesi.
                  </Text>
                  <TouchableOpacity style={styles.refreshBtn} onPress={loadSesi}>
                    <Ionicons name="refresh-outline" size={16} color={PRIMARY} />
                    <Text style={styles.refreshBtnText}>Refresh</Text>
                  </TouchableOpacity>
                </View>
              )}
            </>
          )}

          {/* ══════════════════════════════════════════════════════
              TAB: PENGAJUAN IZIN
          ══════════════════════════════════════════════════════ */}
          {activeTab === 'izin' && (
            <>
              {izinBerhasil ? (
                <View style={styles.successBox}>
                  <View style={[styles.successCircle, { backgroundColor: '#EFF6FF' }]}>
                    <Ionicons name="checkmark-circle" size={72} color="#3B82F6" />
                  </View>
                  <Text style={styles.successTitle}>Izin Terkirim!</Text>
                  <Text style={styles.successDesc}>
                    Pengajuan izin Anda telah dicatat.
                  </Text>
                  <TouchableOpacity style={[styles.resetBtn, { backgroundColor: '#3B82F6' }]} onPress={() => setIzinBerhasil(false)}>
                    <Text style={styles.resetBtnText}>Ajukan Lagi</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  {/* Info sesi */}
                  {sesiAktif ? (
                    <View style={styles.infoCard}>
                      <Ionicons name="checkmark-circle-outline" size={18} color={PRIMARY} />
                      <Text style={styles.infoCardText}>
                        Sesi absensi aktif: <Text style={{ fontWeight: '700' }}>{sesiAktif.matkul_nama}</Text>
                      </Text>
                    </View>
                  ) : (
                    <View style={[styles.infoCard, { backgroundColor: '#FFF7ED', borderColor: '#FED7AA' }]}>
                      <Ionicons name="warning-outline" size={18} color="#F97316" />
                      <Text style={[styles.infoCardText, { color: '#C2410C' }]}>
                        Belum ada sesi aktif. Izin tetap bisa diajukan selama sesi masih terbuka.
                      </Text>
                    </View>
                  )}

                  {/* Alasan */}
                  <Text style={styles.fieldLabel}>Keterangan / Alasan Izin</Text>
                  <TextInput
                    style={styles.textArea}
                    placeholder="Tuliskan alasan Anda..."
                    placeholderTextColor="#94A3B8"
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    value={alasanIzin}
                    onChangeText={setAlasanIzin}
                  />

                  {/* Lampiran foto (opsional) */}
                  <Text style={styles.fieldLabel}>Lampiran Foto <Text style={styles.opsional}>(Opsional)</Text></Text>
                  <TouchableOpacity style={styles.fotoBtn} onPress={handlePickFoto} activeOpacity={0.8}>
                    {fotoIzin ? (
                      <View style={styles.fotoPreviewWrap}>
                        <Image source={{ uri: fotoIzin }} style={styles.fotoPreview} resizeMode="cover" />
                        <TouchableOpacity style={styles.fotoRemove} onPress={() => setFotoIzin(null)}>
                          <Ionicons name="close-circle" size={22} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <View style={styles.fotoPlaceholder}>
                        <Ionicons name="camera-outline" size={28} color="#94A3B8" />
                        <Text style={styles.fotoPlaceholderText}>Tap untuk pilih foto</Text>
                        <Text style={styles.fotoPlaceholderHint}>Surat dokter / bukti izin</Text>
                      </View>
                    )}
                  </TouchableOpacity>

                  {/* Tombol kirim */}
                  <TouchableOpacity
                    style={[styles.kirimBtn, submittingIzin && { opacity: 0.6 }]}
                    onPress={handleKirimIzin}
                    disabled={submittingIzin}
                    activeOpacity={0.8}
                  >
                    {submittingIzin
                      ? <ActivityIndicator color="#FFF" />
                      : <>
                          <Ionicons name="send-outline" size={18} color="#FFF" />
                          <Text style={styles.kirimBtnText}>Kirim Pengajuan Izin</Text>
                        </>
                    }
                  </TouchableOpacity>
                </>
              )}
            </>
          )}

        </ScrollView>

        {/* Kamera QR Scanner Modal — hanya native */}
        {Platform.OS !== 'web' && (
          <Modal visible={cameraVisible} animationType="slide" onRequestClose={() => setCameraVisible(false)}>
            <View style={{ flex: 1 }}>
              <QrScannerWrapper
                onScanned={handleQrScanned}
                onClose={() => setCameraVisible(false)}
              />
            </View>
          </Modal>
        )}

        {/* Alert Modal */}
        <Modal visible={alertVisible} transparent animationType="fade">
          <View style={styles.alertOverlay}>
            <View style={styles.alertBox}>
              <Text style={styles.alertTitle}>{alertTitle}</Text>
              <Text style={styles.alertMsg}>{alertMsg}</Text>
              <TouchableOpacity style={styles.alertBtn} onPress={() => setAlertVisible(false)}>
                <Text style={styles.alertBtnText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

      </View>
    </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  // ── Header ──────────────────────────────────────────────────────────────
  header: {
    backgroundColor: PRIMARY,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 20, paddingHorizontal: 24,
  },
  headerTitle: { color: '#FFF', fontSize: 22, fontWeight: '800' },
  headerSub: { color: '#D1FAE5', fontSize: 13, marginTop: 4, textTransform: 'capitalize' },

  // ── Tab Bar ──────────────────────────────────────────────────────────────
  tabBar: {
    flexDirection: 'row', backgroundColor: '#FFF',
    borderBottomWidth: 1, borderColor: '#F1F5F9',
  },
  tabBtn: {
    flex: 1, paddingVertical: 14, alignItems: 'center',
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabBtnActive: { borderBottomColor: PRIMARY },
  tabText: { fontSize: 14, fontWeight: '600', color: '#94A3B8' },
  tabTextActive: { color: PRIMARY },

  content: { padding: 16, paddingBottom: 100 },

  // ── Sesi Aktif Card (sesuai referensi) ───────────────────────────────────
  sesiCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF', borderRadius: 12, padding: 16,
    borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  sesiCardLeft: { flex: 1 },
  sesiCardLabel: { fontSize: 11, color: PRIMARY, fontWeight: '700', marginBottom: 4 },
  sesiCardMatkul: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginBottom: 3 },
  sesiCardJam: { fontSize: 12, color: '#64748B' },
  sesiCardTanggal: { fontSize: 12, color: PRIMARY, fontWeight: '600', marginTop: 6 },
  scanQrBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: PRIMARY, borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 8, marginLeft: 12,
  },
  scanQrBtnText: { color: '#FFF', fontSize: 13, fontWeight: '700' },

  // ── QR Section ───────────────────────────────────────────────────────────
  qrSection: { alignItems: 'center' },
  qrFrameBox: {
    width: 160, height: 160, justifyContent: 'center', alignItems: 'center',
    position: 'relative', marginBottom: 16,
  },
  qrCornerTL: { position: 'absolute', top: 0, left: 0, width: 24, height: 24, borderTopWidth: 3, borderLeftWidth: 3, borderColor: PRIMARY, borderRadius: 3 },
  qrCornerTR: { position: 'absolute', top: 0, right: 0, width: 24, height: 24, borderTopWidth: 3, borderRightWidth: 3, borderColor: PRIMARY, borderRadius: 3 },
  qrCornerBL: { position: 'absolute', bottom: 0, left: 0, width: 24, height: 24, borderBottomWidth: 3, borderLeftWidth: 3, borderColor: PRIMARY, borderRadius: 3 },
  qrCornerBR: { position: 'absolute', bottom: 0, right: 0, width: 24, height: 24, borderBottomWidth: 3, borderRightWidth: 3, borderColor: PRIMARY, borderRadius: 3 },
  qrHint: { fontSize: 13, color: '#64748B', marginBottom: 14, textAlign: 'center' },
  qrInput: {
    width: '100%', backgroundColor: '#FFF',
    borderWidth: 2, borderColor: PRIMARY, borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 12,
    fontSize: 20, fontWeight: '800', color: '#0F172A',
    textAlign: 'center', letterSpacing: 5, marginBottom: 16,
  },
  konfirmasiBtn: {
    width: '100%', backgroundColor: PRIMARY, borderRadius: 12,
    paddingVertical: 14, alignItems: 'center', justifyContent: 'center',
  },
  konfirmasiBtnDisabled: { backgroundColor: '#94A3B8' },
  konfirmasiBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },

  // ── No Sesi ──────────────────────────────────────────────────────────────
  noSesiBox: {
    alignItems: 'center', paddingVertical: 48,
    backgroundColor: '#FFF', borderRadius: 16,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  noSesiTitle: { fontSize: 16, fontWeight: '700', color: '#64748B', marginTop: 14 },
  noSesiDesc: { fontSize: 13, color: '#94A3B8', textAlign: 'center', marginTop: 8, paddingHorizontal: 24, lineHeight: 20 },
  refreshBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: 20, backgroundColor: '#ECFDF5',
    paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20,
  },
  refreshBtnText: { fontSize: 13, fontWeight: '700', color: PRIMARY },

  // ── Sukses ───────────────────────────────────────────────────────────────
  successBox: { alignItems: 'center', paddingVertical: 32 },
  successCircle: {
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: '#ECFDF5', justifyContent: 'center', alignItems: 'center', marginBottom: 16,
  },
  successTitle: { fontSize: 20, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  successDesc: { fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 22, marginBottom: 16 },
  successMeta: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#ECFDF5', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginBottom: 20,
  },
  successMetaText: { fontSize: 14, fontWeight: '600', color: PRIMARY },
  resetBtn: {
    backgroundColor: PRIMARY, paddingHorizontal: 32, paddingVertical: 12, borderRadius: 12,
  },
  resetBtnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },

  // ── Izin Form ────────────────────────────────────────────────────────────
  infoCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: '#ECFDF5', borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: '#A7F3D0', marginBottom: 16,
  },
  infoCardText: { flex: 1, fontSize: 13, color: '#065F46', lineHeight: 20 },
  fieldLabel: { fontSize: 13, fontWeight: '700', color: '#374151', marginBottom: 8, marginTop: 4 },
  opsional: { fontSize: 12, fontWeight: '400', color: '#94A3B8' },
  jenisRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  jenisBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 14, borderRadius: 12,
    borderWidth: 1.5, borderColor: '#E2E8F0', backgroundColor: '#FFF',
  },
  jenisBtnOn: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  jenisBtnText: { fontSize: 14, fontWeight: '600', color: '#64748B' },
  textArea: {
    backgroundColor: '#FFF', borderWidth: 1.5, borderColor: '#E2E8F0',
    borderRadius: 12, padding: 14, fontSize: 14, minHeight: 110,
    color: '#0F172A', marginBottom: 16, lineHeight: 22,
  },
  fotoBtn: {
    borderWidth: 1.5, borderColor: '#CBD5E1', borderStyle: 'dashed',
    borderRadius: 12, overflow: 'hidden', marginBottom: 20, minHeight: 100,
  },
  fotoPlaceholder: { alignItems: 'center', justifyContent: 'center', padding: 24, gap: 6 },
  fotoPlaceholderText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  fotoPlaceholderHint: { fontSize: 11, color: '#94A3B8' },
  fotoPreviewWrap: { position: 'relative' },
  fotoPreview: { width: '100%', height: 160 },
  fotoRemove: { position: 'absolute', top: 8, right: 8 },
  kirimBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: PRIMARY, borderRadius: 12, paddingVertical: 14,
  },
  kirimBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },

  // ── Alert ────────────────────────────────────────────────────────────────
  alertOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  alertBox: { backgroundColor: '#FFF', borderRadius: 16, padding: 24, width: '100%', maxWidth: 320, alignItems: 'center' },
  alertTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  alertMsg: { fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 20, marginBottom: 20 },
  alertBtn: { backgroundColor: PRIMARY, paddingHorizontal: 32, paddingVertical: 10, borderRadius: 10 },
  alertBtnText: { color: '#FFF', fontWeight: '700' },
});

export default AbsensiScreen;

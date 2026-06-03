import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal,
  TextInput, Alert, Platform, ActivityIndicator, KeyboardAvoidingView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import { useSupabase } from '../../context/SupabaseContext';
import {
  fetchMatkul, fetchTugas,
  fetchPengumpulanByMahasiswa, submitPengumpulanTugas, uploadPdfTugas,
} from '../../services/lmsApi';
import { markTugasAsViewed } from '../../services/tugasApi';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import { outerContainerStyle, innerContainerStyle } from '../../utils/responsive';
import type { Tugas, Matkul } from '../../types';

import { formatTenggatWaktu, parseTenggatWaktu } from '../../utils/tenggatWaktu';

const PRIMARY = '#10B981';

type TipePengumpulan = 'pdf' | 'link_drive' | 'link_youtube';
interface PickedFile { uri: string; name: string; size?: number; webFile?: File; }

const TugasScreen = ({ navigation }: any) => {
  const { user } = useSupabase();
  const [tugasList, setTugasList] = useState<Tugas[]>([]);
  const [matkulList, setMatkulList] = useState<Matkul[]>([]);
  const [loading, setLoading] = useState(true);
  const [dikumpulkan, setDikumpulkan] = useState<string[]>([]);

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTugas, setSelectedTugas] = useState<Tugas | null>(null);
  const [tipe, setTipe] = useState<TipePengumpulan>('pdf');
  const [pickedFile, setPickedFile] = useState<PickedFile | null>(null);
  const [linkUrl, setLinkUrl] = useState('');
  const [catatan, setCatatan] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');

  const loadData = useCallback(async () => {
    if (!user?.kelas_id) { setLoading(false); return; }
    try {
      const [tugas, matkul] = await Promise.all([
        fetchTugas({ kelas_id: user.kelas_id }),
        fetchMatkul(),
      ]);
      setTugasList(tugas);
      setMatkulList(matkul);
      if (user?.id) {
        const ids = await fetchPengumpulanByMahasiswa(user.id);
        setDikumpulkan(ids);
        // Mark semua tugas sebagai sudah dilihat
        for (const t of tugas) {
          try { await markTugasAsViewed(t.id, user.id); } catch { /* ignore */ }
        }
      }
    } finally { setLoading(false); }
  }, [user?.kelas_id, user?.id]);

  useFocusEffect(useCallback(() => { setLoading(true); loadData(); }, [loadData]));
  useRealtimeRefresh(['tugas', 'matkul', 'pengumpulan_tugas'], loadData, !!user?.kelas_id);

  const openModal = (tugas: Tugas) => {
    setSelectedTugas(tugas);
    setTipe('pdf'); setPickedFile(null); setLinkUrl(''); setCatatan(''); setUploadProgress('');
    setModalVisible(true);
  };

  const handlePickPdf = async () => {
    // Web: gunakan <input type="file"> HTML langsung — expo-document-picker tidak reliable di browser
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'application/pdf';
      input.onchange = (e: any) => {
        const file: File = e.target.files?.[0];
        if (!file) return;
        const uri = URL.createObjectURL(file);
        setPickedFile({ uri, name: file.name, size: file.size, webFile: file });
      };
      input.click();
      return;
    }
    // Native (Android/iOS): tetap pakai expo-document-picker
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
      if (result.canceled) return;
      const asset = result.assets[0];
      setPickedFile({ uri: asset.uri, name: asset.name, size: asset.size });
    } catch { Alert.alert('Error', 'Gagal membuka file picker.'); }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleKirim = async () => {
    if (!selectedTugas || !user?.id) return;
    if (tipe === 'pdf' && !pickedFile) { Alert.alert('Peringatan', 'Pilih file PDF terlebih dahulu.'); return; }
    if ((tipe === 'link_drive' || tipe === 'link_youtube') && !linkUrl.trim()) {
      Alert.alert('Peringatan', 'Masukkan link terlebih dahulu.'); return;
    }
    setSubmitting(true);
    try {
      let fileUrl: string | undefined;
      if (tipe === 'pdf' && pickedFile) {
        setUploadProgress('Mengupload PDF...');
        fileUrl = await uploadPdfTugas({ fileUri: pickedFile.uri, fileName: pickedFile.name, mahasiswaId: user.id, tugasId: selectedTugas.id, webFile: pickedFile.webFile });
        setUploadProgress('Menyimpan data...');
      }
      await submitPengumpulanTugas({
        tugas_id: selectedTugas.id, mahasiswa_id: user.id,
        tipe_pengumpulan: tipe,
        file_nama: tipe === 'pdf' ? pickedFile?.name : undefined,
        file_url: fileUrl,
        link_url: tipe !== 'pdf' ? linkUrl.trim() : undefined,
        catatan: catatan.trim() || undefined,
      });
      setDikumpulkan((prev) => [...new Set([...prev, selectedTugas.id])]);
      setModalVisible(false);
    } catch (e: any) {
      Alert.alert('Error', 'Gagal mengumpulkan tugas. Coba lagi.');
    } finally { setSubmitting(false); setUploadProgress(''); }
  };

  const isOverdue = (t: string) => parseTenggatWaktu(t).getTime() < new Date().getTime();
  const isNear = (t: string) => {
    const diff = parseTenggatWaktu(t).getTime() - new Date().getTime();
    return diff > 0 && diff / (1000 * 60 * 60 * 24) <= 7;
  };

  return (
    <View style={outerContainerStyle as any}>
      <View style={[innerContainerStyle as any, { flex: 1 }]}>

        {/* ── Header ──────────────────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation?.goBack?.()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#FFF" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Tugas Kuliah</Text>
            <Text style={styles.headerSub}>{tugasList.length} Tugas tersedia</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} size="large" color={PRIMARY} />
        ) : (
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {tugasList.length === 0 && (
              <View style={styles.emptyBox}>
                <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyText}>Belum ada tugas</Text>
              </View>
            )}

            {tugasList.map((tugas) => {
              const matkul = matkulList.find((m) => m.id === tugas.matkul_id);
              const sudah = dikumpulkan.includes(tugas.id);
              const overdue = isOverdue(tugas.tenggat_waktu);
              const near = isNear(tugas.tenggat_waktu);
              const stripeColor = sudah ? PRIMARY : overdue ? '#EF4444' : near ? '#F97316' : PRIMARY;

              return (
                <View key={tugas.id} style={styles.card}>
                  {/* Stripe kiri */}
                  <View style={[styles.cardStripe, { backgroundColor: stripeColor }]} />

                  <View style={styles.cardBody}>
                    <Text style={styles.cardJudul} numberOfLines={1}>{tugas.judul}</Text>
                    <Text style={styles.cardMatkul}>{matkul?.nama ?? '-'}</Text>
                    {tugas.deskripsi?.trim() ? (
                      <Text style={styles.cardDeskripsi} numberOfLines={2}>
                        {tugas.deskripsi.trim()}
                      </Text>
                    ) : null}
                    <Text style={[styles.cardDeadline, { color: overdue ? '#EF4444' : near ? '#F97316' : PRIMARY }]}>
                      Deadline : {formatTenggatWaktu(tugas.tenggat_waktu, false)}
                    </Text>
                  </View>

                  {/* Tombol kanan */}
                  {sudah ? (
                    <View style={styles.terkirimBadge}>
                      <Ionicons name="checkmark-circle" size={14} color="#FFF" />
                      <Text style={styles.terkirimText}>Terkirim</Text>
                    </View>
                  ) : overdue ? (
                    <View style={styles.terlambatBadge}>
                      <Ionicons name="time-outline" size={13} color="#FFF" />
                      <Text style={styles.terlambatText}>Terlambat</Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={styles.uploadBtn}
                      onPress={() => openModal(tugas)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.uploadBtnText}>Upload Tugas</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
          </ScrollView>
        )}

        {/* ── Modal Upload ─────────────────────────────────────────── */}
        <Modal visible={modalVisible} transparent animationType="slide">
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
          >
          <View style={styles.modalOverlay}>
            <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }} keyboardShouldPersistTaps="handled">
              <View style={styles.modalContent}>
                <View style={styles.modalHandle} />
                <Text style={styles.modalTitle}>Upload Tugas</Text>

                {selectedTugas && (
                  <View style={styles.tugasInfoBox}>
                    <Text style={styles.tugasInfoMatkul}>
                      {matkulList.find((m) => m.id === selectedTugas.matkul_id)?.nama ?? '-'}
                    </Text>
                    <Text style={styles.tugasInfoJudul}>{selectedTugas.judul}</Text>
                    {selectedTugas.deskripsi?.trim() ? (
                      <View style={styles.instruksiBox}>
                        <Text style={styles.instruksiLabel}>INSTRUKSI</Text>
                        <Text style={styles.instruksiText}>{selectedTugas.deskripsi.trim()}</Text>
                      </View>
                    ) : null}
                  </View>
                )}

                {/* Pilih tipe */}
                <Text style={styles.fieldLabel}>CARA PENGUMPULAN</Text>
                <View style={styles.tipeRow}>
                  {([
                    { key: 'pdf' as TipePengumpulan, label: 'PDF', icon: 'document-attach-outline', color: '#DC2626', bg: '#FEF2F2' },
                    { key: 'link_drive' as TipePengumpulan, label: 'Drive', icon: 'cloud-outline', color: '#2563EB', bg: '#EFF6FF' },
                    { key: 'link_youtube' as TipePengumpulan, label: 'YouTube', icon: 'logo-youtube', color: '#EF4444', bg: '#FFF1F2' },
                  ] as const).map((opt) => (
                    <TouchableOpacity
                      key={opt.key}
                      style={[styles.tipeBtn, tipe === opt.key && { borderColor: opt.color, backgroundColor: opt.bg }]}
                      onPress={() => { setTipe(opt.key); setPickedFile(null); setLinkUrl(''); }}
                    >
                      <Ionicons name={opt.icon as any} size={20} color={tipe === opt.key ? opt.color : '#94A3B8'} />
                      <Text style={[styles.tipeBtnText, tipe === opt.key && { color: opt.color }]}>{opt.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* PDF */}
                {tipe === 'pdf' && (
                  !pickedFile ? (
                    <TouchableOpacity style={styles.pickFileArea} onPress={handlePickPdf}>
                      <Ionicons name="document-attach-outline" size={32} color="#DC2626" />
                      <Text style={styles.pickFileTitle}>Pilih File PDF</Text>
                      <Text style={styles.pickFileHint}>Tap untuk membuka file manager</Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.fileSelectedBox}>
                      <Ionicons name="document-text" size={24} color="#DC2626" />
                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text style={styles.fileSelectedName} numberOfLines={1}>{pickedFile.name}</Text>
                        <Text style={styles.fileSelectedSize}>{formatFileSize(pickedFile.size)}</Text>
                      </View>
                      <TouchableOpacity onPress={handlePickPdf} style={styles.gantiBtn}>
                        <Text style={styles.gantiBtnText}>Ganti</Text>
                      </TouchableOpacity>
                    </View>
                  )
                )}

                {/* Link */}
                {(tipe === 'link_drive' || tipe === 'link_youtube') && (
                  <TextInput
                    style={styles.linkInput}
                    placeholder={tipe === 'link_drive' ? 'https://drive.google.com/...' : 'https://youtube.com/...'}
                    placeholderTextColor="#94A3B8"
                    value={linkUrl}
                    onChangeText={setLinkUrl}
                    autoCapitalize="none"
                    keyboardType="url"
                  />
                )}

                {/* Catatan */}
                <Text style={[styles.fieldLabel, { marginTop: 12 }]}>CATATAN (OPSIONAL)</Text>
                <TextInput
                  style={styles.noteInput}
                  placeholder="Tambahkan catatan untuk dosen..."
                  placeholderTextColor="#94A3B8"
                  multiline numberOfLines={3} textAlignVertical="top"
                  value={catatan} onChangeText={setCatatan}
                />

                {/* Kirim */}
                <TouchableOpacity
                  style={[styles.kirimBtn, submitting && { opacity: 0.6 }]}
                  onPress={handleKirim} disabled={submitting} activeOpacity={0.8}
                >
                  {submitting ? (
                    <><ActivityIndicator color="#FFF" size="small" /><Text style={styles.kirimBtnText}>{uploadProgress || 'Mengirim...'}</Text></>
                  ) : (
                    <><Ionicons name="send" size={16} color="#FFF" /><Text style={styles.kirimBtnText}>Kirim Tugas</Text></>
                  )}
                </TouchableOpacity>
                <TouchableOpacity style={styles.batalBtn} onPress={() => setModalVisible(false)} disabled={submitting}>
                  <Text style={styles.batalBtnText}>Batal</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
          </KeyboardAvoidingView>
        </Modal>

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: PRIMARY,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 20, paddingHorizontal: 20,
  },
  backBtn: { padding: 4 },
  headerTitle: { color: '#FFF', fontSize: 20, fontWeight: '800' },
  headerSub: { color: '#D1FAE5', fontSize: 13, marginTop: 2 },
  content: { padding: 16, paddingBottom: 100 },
  emptyBox: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 15, color: '#94A3B8', marginTop: 12 },

  // Kartu tugas — sesuai referensi
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF', marginBottom: 10,
    overflow: 'hidden', borderWidth: 1, borderColor: '#E8E8E8',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03, shadowRadius: 3, elevation: 1,
  },
  cardStripe: { width: 5, alignSelf: 'stretch' },
  cardBody: { flex: 1, paddingVertical: 14, paddingHorizontal: 12 },
  cardJudul: { fontSize: 14, fontWeight: '700', color: '#0F172A', marginBottom: 3 },
  cardMatkul: { fontSize: 12, color: '#64748B', marginBottom: 4 },
  cardDeskripsi: { fontSize: 12, color: '#475569', lineHeight: 18, marginBottom: 6 },
  cardDeadline: { fontSize: 11, fontWeight: '600' },

  // Tombol Upload Tugas (hijau, sesuai referensi)
  uploadBtn: {
    backgroundColor: PRIMARY, borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 7, marginRight: 12,
  },
  uploadBtnText: { color: '#FFF', fontSize: 11, fontWeight: '700' },

  // Badge Terlambat
  terlambatBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#EF4444', borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 7, marginRight: 12,
  },
  terlambatText: { color: '#FFF', fontSize: 11, fontWeight: '700' },

  // Badge Terkirim
  terkirimBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#10B981', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 7, marginRight: 12,
  },
  terkirimText: { color: '#FFF', fontSize: 11, fontWeight: '700' },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: {
    backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingTop: 16, paddingBottom: Platform.OS === 'ios' ? 44 : 28,
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 12 },
  tugasInfoBox: { backgroundColor: '#F0FDF4', borderRadius: 10, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#BBF7D0' },
  tugasInfoMatkul: { fontSize: 11, color: PRIMARY, fontWeight: '700', marginBottom: 3 },
  tugasInfoJudul: { fontSize: 14, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  instruksiBox: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#BBF7D0',
  },
  instruksiLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#059669',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  instruksiText: { fontSize: 13, color: '#334155', lineHeight: 20 },
  fieldLabel: { fontSize: 11, fontWeight: '700', color: '#94A3B8', letterSpacing: 0.8, marginBottom: 10 },
  tipeRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  tipeBtn: {
    flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: 12,
    borderWidth: 1.5, borderColor: '#E2E8F0', backgroundColor: '#F8FAFC', gap: 5,
  },
  tipeBtnText: { fontSize: 11, fontWeight: '700', color: '#94A3B8' },
  pickFileArea: {
    borderWidth: 2, borderColor: '#FECACA', borderStyle: 'dashed', borderRadius: 14,
    padding: 24, alignItems: 'center', backgroundColor: '#FFF5F5', marginBottom: 12, gap: 6,
  },
  pickFileTitle: { fontSize: 14, fontWeight: '700', color: '#DC2626' },
  pickFileHint: { fontSize: 12, color: '#94A3B8' },
  fileSelectedBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FEF2F2', borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#FECACA', marginBottom: 12,
  },
  fileSelectedName: { fontSize: 13, fontWeight: '600', color: '#0F172A' },
  fileSelectedSize: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  gantiBtn: { backgroundColor: '#FFF', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: '#FECACA' },
  gantiBtnText: { fontSize: 12, fontWeight: '700', color: '#DC2626' },
  linkInput: {
    backgroundColor: '#F8FAFC', borderWidth: 1.5, borderColor: '#E2E8F0',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 14, color: '#0F172A', marginBottom: 12,
  },
  noteInput: {
    backgroundColor: '#F8FAFC', borderWidth: 1.5, borderColor: '#E2E8F0',
    borderRadius: 12, padding: 12, fontSize: 14, minHeight: 80, marginBottom: 20, color: '#0F172A',
  },
  kirimBtn: {
    flexDirection: 'row', gap: 8, backgroundColor: PRIMARY,
    paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  kirimBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  batalBtn: { paddingVertical: 10, alignItems: 'center' },
  batalBtnText: { color: '#64748B', fontSize: 14, fontWeight: '600' },
});

export default TugasScreen;

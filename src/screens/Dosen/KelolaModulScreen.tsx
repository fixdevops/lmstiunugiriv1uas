import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
  Modal,
  Platform,
  ScrollView,
  ActivityIndicator,
  Linking,
  KeyboardAvoidingView,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AdminScreenHeader from '../../components/AdminScreenHeader';
import * as DocumentPicker from 'expo-document-picker';
import { useSupabase } from '../../context/SupabaseContext';
import {
  createModul,
  updateModul,
  deleteModul,
  fetchMatkul,
  fetchModul,
  uploadModulFile,
} from '../../services/lmsApi';
import { fetchKelas } from '../../services/lmsApi';
import { confirmDelete } from '../../utils/alertUtils';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import type { Modul } from '../../types/lms';
import type { Matkul, Kelas } from '../../types';

// ─── Warna badge per tipe ────────────────────────────────────────────────────
const tipeBadge: Record<string, { bg: string; text: string; icon: string }> = {
  PDF:   { bg: '#FEF2F2', text: '#DC2626', icon: 'file-pdf-box' },
  PPT:   { bg: '#FFF7ED', text: '#EA580C', icon: 'file-powerpoint-box' },
  Link:  { bg: '#F0FDF4', text: '#16A34A', icon: 'link-variant' },
};

const tipeOptions: ('PDF' | 'PPT' | 'Link')[] = ['PDF', 'PPT', 'Link'];

const MIME: Record<string, string[]> = {
  PDF:   ['application/pdf'],
  PPT:   [
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  ],
};

// ─── Component ───────────────────────────────────────────────────────────────
const KelolaModulScreen = ({ navigation }: any) => {
  const { user } = useSupabase();

  // Data
  const [modules, setModules]       = useState<Modul[]>([]);
  const [matkulList, setMatkulList] = useState<Matkul[]>([]);
  const [kelasList, setKelasList]   = useState<Kelas[]>([]);

  // Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [editModulId, setEditModulId]   = useState<string | null>(null);
  const [saving, setSaving]             = useState(false);
  const [uploading, setUploading]       = useState(false);

  // Form fields
  const [formJudul,       setFormJudul]       = useState('');
  const [formDeskripsi,   setFormDeskripsi]   = useState('');
  const [formMatkul,      setFormMatkul]       = useState<string | null>(null);
  const [formTipe,        setFormTipe]         = useState<'PDF' | 'PPT' | 'Link' | null>(null);
  const [formKelasIds,    setFormKelasIds]     = useState<string[]>([]);
  const [formLinkDrive,   setFormLinkDrive]   = useState('');
  const [formFileUri,     setFormFileUri]     = useState<string | null>(null);
  const [formFileName,    setFormFileName]     = useState<string | null>(null);
  const [formFileMime,    setFormFileMime]     = useState<string | null>(null);
  const [existingFileUrl, setExistingFileUrl] = useState<string | null>(null);

  // Dropdown visibility
  const [ddMatkulOpen, setDdMatkulOpen]   = useState(false);
  const [ddKelasOpen,  setDdKelasOpen]   = useState(false);

  // Custom Alert Popups
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertType, setAlertType] = useState<'success' | 'warning' | 'error'>('success');
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMsg, setAlertMsg] = useState('');

  const showCustomAlert = (type: 'success' | 'warning' | 'error', title: string, message: string) => {
    setAlertType(type);
    setAlertTitle(title);
    setAlertMsg(message);
    setAlertVisible(true);
  };

  // ── Load Data ──────────────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    if (!user?.id) return;
    const [modul, matkul, kelas] = await Promise.all([
      fetchModul({ dosen_id: user.id }),
      fetchMatkul(),
      fetchKelas(),
    ]);
    setModules(modul);
    setMatkulList(
      user.matkul_ids?.length
        ? matkul.filter((m) => user.matkul_ids!.includes(m.id))
        : matkul
    );
    // Hanya kelas yang terdaftar pada dosen ini
    setKelasList(
      user.kelas_ids?.length
        ? kelas.filter((k) => user.kelas_ids!.includes(k.id))
        : kelas
    );
  }, [user?.id, user?.matkul_ids, user?.kelas_ids]);

  useFocusEffect(
    useCallback(() => {
      loadData().catch(() => Alert.alert('Error', 'Gagal memuat modul.'));
    }, [loadData])
  );

  useRealtimeRefresh(['modul', 'matkul', 'kelas'], loadData, !!user?.id);

  // ── Reset Form ─────────────────────────────────────────────────────────────
  const resetForm = () => {
    setEditModulId(null);
    setFormJudul('');
    setFormDeskripsi('');
    setFormMatkul(null);
    setFormTipe(null);
    setFormKelasIds([]);
    setFormLinkDrive('');
    setFormFileUri(null);
    setFormFileName(null);
    setFormFileMime(null);
    setExistingFileUrl(null);
    setDdMatkulOpen(false);
    setDdKelasOpen(false);
  };

  // ── Edit ───────────────────────────────────────────────────────────────────
  const handleEdit = (modul: Modul) => {
    setEditModulId(modul.id);
    setFormJudul(modul.judul);
    setFormDeskripsi(modul.deskripsi);
    setFormMatkul(modul.matkul_id);
    setFormTipe(modul.tipe);
    setFormKelasIds(modul.kelas_ids ?? []);
    setFormLinkDrive(modul.link_drive ?? '');
    setExistingFileUrl(modul.file_url ?? null);
    setFormFileUri(null);
    setFormFileName(null);
    setFormFileMime(null);
    setModalVisible(true);
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleHapus = (id: string) => {
    confirmDelete('Konfirmasi', 'Yakin ingin menghapus modul ini?', async () => {
      try {
        await deleteModul(id);
        await loadData();
      } catch {
        Alert.alert('Error', 'Gagal menghapus modul.');
      }
    });
  };

  // ── Pilih File ─────────────────────────────────────────────────────────────
  const handlePilihFile = async () => {
    if (!formTipe || formTipe === 'Link') return;
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: MIME[formTipe] ?? ['*/*'],
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      setFormFileUri(asset.uri);
      setFormFileName(asset.name);
      setFormFileMime(asset.mimeType ?? 'application/octet-stream');
    } catch {
      Alert.alert('Error', 'Gagal memilih file.');
    }
  };

  // ── Toggle kelas ───────────────────────────────────────────────────────────
  const toggleKelas = (id: string) => {
    setFormKelasIds((prev) =>
      prev.includes(id) ? prev.filter((k) => k !== id) : [...prev, id]
    );
  };

  // ── Simpan Modul ───────────────────────────────────────────────────────────
  const handleSimpan = async () => {
    if (!formJudul.trim() || !formMatkul || !formTipe || !user?.id) {
      showCustomAlert('warning', 'Peringatan', 'Mohon lengkapi Judul, Mata Kuliah, dan Tipe Materi.');
      return;
    }
    if (formKelasIds.length === 0) {
      showCustomAlert('warning', 'Peringatan', 'Pilih minimal satu kelas tujuan.');
      return;
    }
    if (formTipe === 'Link' && !formLinkDrive.trim()) {
      showCustomAlert('warning', 'Peringatan', 'Masukkan link Google Drive.');
      return;
    }
    if (formTipe !== 'Link' && !editModulId && !formFileUri) {
      showCustomAlert('warning', 'Peringatan', 'Pilih file terlebih dahulu.');
      return;
    }

    setSaving(true);
    try {
      let fileUrl = existingFileUrl;

      // Upload file baru jika ada
      if (formFileUri && formFileName && formFileMime) {
        setUploading(true);
        fileUrl = await uploadModulFile(formFileUri, formFileName, formFileMime, user.id);
        setUploading(false);
      }

      const payload = {
        matkul_id:      formMatkul,
        dosen_id:       user.id,
        judul:          formJudul.trim(),
        deskripsi:      formDeskripsi.trim(),
        tipe:           formTipe,
        kelas_ids:      formKelasIds,
        file_url:       formTipe !== 'Link' ? fileUrl : null,
        link_drive:     formTipe === 'Link' ? formLinkDrive.trim() : null,
        tanggal_upload: new Date().toISOString().split('T')[0],
      };

      if (editModulId) {
        await updateModul(editModulId, payload);
      } else {
        await createModul(payload as any);
      }

      await loadData();
      resetForm();
      setModalVisible(false);
      showCustomAlert('success', 'Berhasil ✅', editModulId ? 'Modul diperbarui!' : 'Modul berhasil dikirim ke mahasiswa!');
    } catch (e: any) {
      showCustomAlert('error', 'Error ❌', e.message ?? 'Gagal menyimpan modul. Pastikan storage bucket "modul-files" sudah dibuat di Supabase.');
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  // ── Render Kartu Modul ─────────────────────────────────────────────────────
  const renderModulCard = ({ item }: { item: Modul }) => {
    const matkul = matkulList.find((m) => m.id === item.matkul_id);
    const badge  = tipeBadge[item.tipe] ?? tipeBadge.PDF;
    const targetKelas = kelasList
      .filter((k) => item.kelas_ids?.includes(k.id))
      .map((k) => k.nama);

    return (
      <View style={styles.card}>
        {/* Stripe hijau kiri — full tinggi */}
        <View style={styles.cardStripe} />
        <View style={styles.cardContent}>
          {/* Baris atas: ikon + judul + badge tipe */}
          <View style={styles.cardTop}>
            <View style={[styles.cardIcon, { backgroundColor: badge.bg }]}>
              <MaterialCommunityIcons name={badge.icon as any} size={20} color={badge.text} />
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle} numberOfLines={2}>{item.judul}</Text>
              <Text style={styles.cardMatkul}>{matkul?.nama ?? '-'}</Text>
            </View>
            <View style={[styles.badgePill, { backgroundColor: badge.bg }]}>
              <Text style={[styles.badgePillText, { color: badge.text }]}>{item.tipe}</Text>
            </View>
          </View>

          {/* Kelas target */}
          {targetKelas.length > 0 && (
            <View style={styles.kelasRow}>
              <Ionicons name="people-outline" size={13} color="#64748B" />
              <Text style={styles.kelasText}>Kelas: {targetKelas.join(', ')}</Text>
            </View>
          )}

          {/* Tanggal */}
          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={13} color="#94A3B8" />
            <Text style={styles.metaText}>{item.tanggal_upload}</Text>
          </View>

          {item.deskripsi ? (
            <Text style={styles.cardDesc} numberOfLines={2}>{item.deskripsi}</Text>
          ) : null}

          {/* Link / File URL preview */}
          {item.link_drive ? (
            <TouchableOpacity style={styles.linkRow} onPress={() => Linking.openURL(item.link_drive!)}>
              <Ionicons name="open-outline" size={14} color="#2563EB" />
              <Text style={styles.linkText} numberOfLines={1}>{item.link_drive}</Text>
            </TouchableOpacity>
          ) : item.file_url ? (
            <TouchableOpacity style={styles.linkRow} onPress={() => Linking.openURL(item.file_url!)}>
              <Ionicons name="download-outline" size={14} color="#2563EB" />
              <Text style={styles.linkText}>Lihat / Download File</Text>
            </TouchableOpacity>
          ) : null}

          {/* Aksi */}
          <View style={styles.cardActions}>
            <TouchableOpacity style={styles.editBtn} onPress={() => handleEdit(item)} activeOpacity={0.7}>
              <Ionicons name="create-outline" size={15} color="#334155" />
              <Text style={styles.editBtnText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.hapusBtn} onPress={() => handleHapus(item.id)} activeOpacity={0.7}>
              <Ionicons name="trash-outline" size={15} color="#EF4444" />
              <Text style={styles.hapusBtnText}>Hapus</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <View style={styles.container}>
      {/* Header */}
      <AdminScreenHeader
        title="Kelola Modul"
        subtitle={`${modules.length} modul terdeteksi`}
      />

      {/* List */}
      <FlatList
        data={modules}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={renderModulCard}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons name="book-off-outline" size={52} color="#CBD5E1" />
            <Text style={styles.emptyText}>Belum ada modul</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => { resetForm(); setModalVisible(true); }}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={26} color="#FFF" />
      </TouchableOpacity>

      {/* ── Modal Upload ─────────────────────────────────────────────────── */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => { resetForm(); setModalVisible(false); }}
      >
        <View style={styles.overlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            style={{ flex: 1, justifyContent: 'flex-end' }}
          >
          <View style={styles.modalBox}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editModulId ? 'Edit Modul' : 'Kirim Modul ke Mahasiswa'}
              </Text>
              <TouchableOpacity onPress={() => { resetForm(); setModalVisible(false); }}>
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>

              {/* ── Judul ─────────────────────────────────────────────── */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Judul Modul</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan judul modul"
                  placeholderTextColor="#94A3B8"
                  value={formJudul}
                  onChangeText={setFormJudul}
                />
              </View>

              {/* ── Mata Kuliah ───────────────────────────────────────── */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Mata Kuliah</Text>
                <TouchableOpacity
                  style={[styles.ddBtn, ddMatkulOpen && styles.ddBtnActive]}
                  onPress={() => { setDdMatkulOpen(p => !p); setDdKelasOpen(false); }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="book-outline" size={17} color="#475569" style={{ marginRight: 8 }} />
                  <Text style={styles.ddBtnText}>
                    {formMatkul ? matkulList.find(m => m.id === formMatkul)?.nama : 'Pilih Mata Kuliah...'}
                  </Text>
                  <Ionicons name={ddMatkulOpen ? 'chevron-up' : 'chevron-down'} size={17} color="#475569" />
                </TouchableOpacity>
                {ddMatkulOpen && (
                  <View style={styles.ddList}>
                    {matkulList.map((mk) => {
                      const sel = formMatkul === mk.id;
                      return (
                        <TouchableOpacity
                          key={mk.id}
                          style={[styles.ddItem, sel && styles.ddItemSel]}
                          onPress={() => { setFormMatkul(mk.id); setDdMatkulOpen(false); }}
                        >
                          <Text style={[styles.ddItemText, sel && styles.ddItemTextSel]}>{mk.nama}</Text>
                          {sel && <Ionicons name="checkmark" size={17} color="#064E3B" />}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>

              {/* ── Tipe Materi ───────────────────────────────────────── */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Tipe Materi</Text>
                <View style={styles.tipeRow}>
                  {tipeOptions.map((t) => {
                    const b   = tipeBadge[t];
                    const sel = formTipe === t;
                    return (
                      <TouchableOpacity
                        key={t}
                        style={[styles.tipePill, sel && { backgroundColor: b.bg, borderColor: b.text }]}
                        onPress={() => {
                          setFormTipe(t);
                          setFormFileUri(null);
                          setFormFileName(null);
                          setFormFileMime(null);
                        }}
                        activeOpacity={0.75}
                      >
                        <MaterialCommunityIcons name={b.icon as any} size={17} color={sel ? b.text : '#94A3B8'} />
                        <Text style={[styles.tipePillText, sel && { color: b.text }]}>{t}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* ── Upload File (jika bukan Link) ─────────────────────── */}
              {formTipe && formTipe !== 'Link' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>File {formTipe}</Text>
                  <TouchableOpacity style={styles.uploadBox} onPress={handlePilihFile} activeOpacity={0.8}>
                    <MaterialCommunityIcons
                      name={formFileName ? 'file-check-outline' : 'upload-outline'}
                      size={22}
                      color={formFileName ? '#16A34A' : '#64748B'}
                    />
                    <Text style={[styles.uploadBoxText, formFileName ? { color: '#16A34A' } : null]} numberOfLines={1}>
                      {formFileName ?? (existingFileUrl ? '✓ File sudah ada (opsional ganti)' : `Pilih file ${formTipe}...`)}
                    </Text>
                    {(formFileName || existingFileUrl) && (
                      <Ionicons name="refresh-outline" size={16} color="#64748B" />
                    )}
                  </TouchableOpacity>
                </View>
              )}

              {/* ── Link Drive (jika tipe = Link) ─────────────────────── */}
              {formTipe === 'Link' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Link Google Drive</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="https://drive.google.com/..."
                    placeholderTextColor="#94A3B8"
                    value={formLinkDrive}
                    onChangeText={setFormLinkDrive}
                    autoCapitalize="none"
                    keyboardType="url"
                  />
                </View>
              )}

              {/* ── Kelas Tujuan (Multi-Select) ───────────────────────── */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Kirim ke Kelas</Text>
                <TouchableOpacity
                  style={[styles.ddBtn, ddKelasOpen && styles.ddBtnActive]}
                  onPress={() => { setDdKelasOpen(p => !p); setDdMatkulOpen(false); }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="people-outline" size={17} color="#475569" style={{ marginRight: 8 }} />
                  <Text style={styles.ddBtnText} numberOfLines={1}>
                    {formKelasIds.length === 0
                      ? 'Pilih kelas tujuan...'
                      : kelasList.filter(k => formKelasIds.includes(k.id)).map(k => k.nama).join(', ')}
                  </Text>
                  <Ionicons name={ddKelasOpen ? 'chevron-up' : 'chevron-down'} size={17} color="#475569" />
                </TouchableOpacity>
                {ddKelasOpen && (
                  <View style={styles.ddList}>
                    {kelasList.map((k) => {
                      const sel = formKelasIds.includes(k.id);
                      return (
                        <TouchableOpacity
                          key={k.id}
                          style={[styles.ddItem, sel && styles.ddItemSel]}
                          onPress={() => toggleKelas(k.id)}
                        >
                          <View style={[styles.checkbox, sel && styles.checkboxSel]}>
                            {sel && <Ionicons name="checkmark" size={13} color="#FFF" />}
                          </View>
                          <Text style={[styles.ddItemText, sel && styles.ddItemTextSel, { flex: 1 }]}>
                            {k.nama}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
                {/* Chips kelas yang terpilih */}
                {formKelasIds.length > 0 && (
                  <View style={styles.chipRow}>
                    {kelasList
                      .filter(k => formKelasIds.includes(k.id))
                      .map(k => (
                        <View key={k.id} style={styles.chip}>
                          <Text style={styles.chipText}>{k.nama}</Text>
                          <TouchableOpacity onPress={() => toggleKelas(k.id)} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                            <Ionicons name="close-circle" size={15} color="#475569" />
                          </TouchableOpacity>
                        </View>
                      ))}
                  </View>
                )}
              </View>

              {/* ── Deskripsi ─────────────────────────────────────────── */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Deskripsi (Opsional)</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Deskripsi singkat modul..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  value={formDeskripsi}
                  onChangeText={setFormDeskripsi}
                />
              </View>

              {/* ── Footer Tombol ─────────────────────────────────────── */}
              <View style={styles.modalFooter}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => { resetForm(); setModalVisible(false); }}
                >
                  <Text style={styles.cancelBtnText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.simpanBtn, saving && { opacity: 0.6 }]}
                  onPress={handleSimpan}
                  disabled={saving}
                  activeOpacity={0.8}
                >
                  {saving ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <ActivityIndicator size="small" color="#FFF" />
                      <Text style={styles.simpanBtnText}>
                        {uploading ? 'Mengupload...' : 'Menyimpan...'}
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.simpanBtnText}>
                      {editModulId ? 'Simpan Perubahan' : 'Kirim ke Mahasiswa'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>

            </ScrollView>
          </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* ── Custom Alert Modal ── */}
      <Modal
        visible={alertVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAlertVisible(false)}
      >
        <View style={styles.alertOverlay}>
          <View style={styles.alertBox}>
            <View style={[
              styles.alertIconCircle, 
              alertType === 'success' && { backgroundColor: '#ECFDF5' },
              alertType === 'warning' && { backgroundColor: '#FFF7ED' },
              alertType === 'error' && { backgroundColor: '#FEF2F2' }
            ]}>
              <Ionicons 
                name={
                  alertType === 'success' ? 'checkmark-circle' :
                  alertType === 'warning' ? 'warning' : 'close-circle'
                } 
                size={40} 
                color={
                  alertType === 'success' ? '#10B981' :
                  alertType === 'warning' ? '#F97316' : '#EF4444'
                } 
              />
            </View>
            <Text style={styles.alertTitleText}>{alertTitle}</Text>
            <Text style={styles.alertMessageText}>{alertMsg}</Text>
            <TouchableOpacity 
              style={[
                styles.alertButton, 
                alertType === 'success' && { backgroundColor: '#10B981' },
                alertType === 'warning' && { backgroundColor: '#F97316' },
                alertType === 'error' && { backgroundColor: '#EF4444' }
              ]} 
              onPress={() => setAlertVisible(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.alertButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },

  // List
  listContent: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 100, gap: 8 },

  // Card — stripe hijau kiri, tanpa border radius
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EBEBEB',
    overflow: 'hidden',
  },
  cardStripe: { width: 5, backgroundColor: '#10B981' },
  cardContent: { flex: 1, padding: 14 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 6 },
  cardIcon: { width: 38, height: 38, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 2 },
  cardMatkul: { fontSize: 12, color: '#64748B' },
  badgePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginLeft: 6 },
  badgePillText: { fontSize: 10, fontWeight: '700' },

  kelasRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 5 },
  kelasText: { fontSize: 12, color: '#475569', flex: 1 },

  metaRow:  { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 5 },
  metaText: { fontSize: 12, color: '#94A3B8' },

  cardDesc: { fontSize: 13, color: '#64748B', marginTop: 8, lineHeight: 18 },

  linkRow:  { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 5 },
  linkText: { fontSize: 12, color: '#2563EB', flex: 1, textDecorationLine: 'underline' },

  cardActions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 14, gap: 10 },
  editBtn:  { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8 },
  editBtnText: { fontSize: 12, fontWeight: '600', color: '#334155', marginLeft: 5 },
  hapusBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8 },
  hapusBtnText: { fontSize: 12, fontWeight: '600', color: '#EF4444', marginLeft: 5 },

  // Empty
  empty:     { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 14, color: '#94A3B8', marginTop: 14 },

  // FAB
  fab: {
    position: 'absolute', bottom: 24, right: 20,
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#0F172A',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 8, elevation: 6,
  },

  // Modal
  overlay:   { flex: 1, backgroundColor: 'rgba(15,23,42,0.45)' },
  modalBox:  {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    maxHeight: '92%',
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle:  { fontSize: 16, fontWeight: '700', color: '#0F172A' },

  // Form
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: '600', color: '#64748B', marginBottom: 7, textTransform: 'uppercase', letterSpacing: 0.4 },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0F172A',
  },
  textArea: { minHeight: 80, paddingTop: 12 },

  // Dropdown
  ddBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5, borderColor: '#E2E8F0',
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
    marginBottom: 4,
  },
  ddBtnActive: { borderColor: '#0F172A' },
  ddBtnText:   { flex: 1, fontSize: 14, color: '#0F172A', fontWeight: '500' },
  ddList: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5, borderColor: '#E2E8F0',
    borderRadius: 10, marginBottom: 4, paddingVertical: 4,
  },
  ddItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, paddingHorizontal: 16,
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
    gap: 10,
  },
  ddItemSel: { backgroundColor: '#ECFDF5' },
  ddItemText:    { fontSize: 14, color: '#475569', fontWeight: '500' },
  ddItemTextSel: { color: '#064E3B', fontWeight: '700' },

  // Checkbox (kelas multi-select)
  checkbox:    { width: 20, height: 20, borderRadius: 5, borderWidth: 2, borderColor: '#CBD5E1', justifyContent: 'center', alignItems: 'center' },
  checkboxSel: { backgroundColor: '#0F172A', borderColor: '#0F172A' },

  // Chips kelas terpilih
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  chip:    { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', paddingVertical: 5, paddingHorizontal: 10, borderRadius: 20, gap: 5 },
  chipText: { fontSize: 12, color: '#334155', fontWeight: '600' },

  // Tipe pills
  tipeRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  tipePill: {
    flex: 1, minWidth: 70,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 10, borderRadius: 10,
    borderWidth: 1.5, borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC', gap: 5,
  },
  tipePillText: { fontSize: 12, fontWeight: '600', color: '#94A3B8' },

  // Upload box
  uploadBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5, borderColor: '#E2E8F0',
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 14,
    gap: 10, borderStyle: 'dashed',
  },
  uploadBoxText: { flex: 1, fontSize: 13, color: '#64748B' },

  // Footer
  modalFooter: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8, gap: 10 },
  cancelBtn:   { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10, justifyContent: 'center' },
  cancelBtnText: { color: '#64748B', fontWeight: '600', fontSize: 14 },
  simpanBtn:   { flex: 1, backgroundColor: '#0F172A', paddingVertical: 13, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  simpanBtnText: { color: '#FFF', fontSize: 14, fontWeight: '700' },

  // Custom Alert Modal Styles
  alertOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  alertBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    maxWidth: 320,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  alertIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  alertTitleText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 8,
    textAlign: 'center',
  },
  alertMessageText: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  alertButton: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});

export default KelolaModulScreen;

import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Image,
  Alert, Platform, Modal, TextInput, ActivityIndicator, Switch,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AdminScreenHeader from '../../components/AdminScreenHeader';
import { fetchAllBanner, createBanner, updateBanner, deleteBanner, uploadBannerImage } from '../../services/bannerApi';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import type { Banner } from '../../services/bannerApi';
import * as ImagePickerWrapper from '../../components/ImagePickerWrapper';

const LOCAL_BANNER = require('../../../assets/images/BanerCrudHome.png');

const ManajemenBannerScreen = ({ navigation }: any) => {
  const [bannerList, setBannerList] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [formJudul, setFormJudul] = useState('');
  const [formAktif, setFormAktif] = useState(true);
  const [formUrutan, setFormUrutan] = useState('0');
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setBannerList(await fetchAllBanner());
    } catch {
      Alert.alert('Error', 'Gagal memuat banner.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));
  useRealtimeRefresh(['banner'], loadData);

  const openModal = (banner?: Banner) => {
    if (banner) {
      setEditId(banner.id);
      setFormJudul(banner.judul ?? '');
      setFormAktif(banner.aktif);
      setFormUrutan(String(banner.urutan));
      setPreviewUri(banner.gambar_url.startsWith('local://') ? null : banner.gambar_url);
      setUploadedUrl(banner.gambar_url.startsWith('local://') ? null : banner.gambar_url);
    } else {
      setEditId(null);
      setFormJudul('');
      setFormAktif(true);
      setFormUrutan(String(bannerList.length));
      setPreviewUri(null);
      setUploadedUrl(null);
    }
    setModalVisible(true);
  };

  const handlePickImage = async () => {
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/jpeg,image/png,image/webp';
      input.onchange = async (e: any) => {
        const file: File = e.target.files?.[0];
        if (!file) return;
        const localUrl = URL.createObjectURL(file);
        setPreviewUri(localUrl);
        setUploading(true);
        try {
          const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
          const url = await uploadBannerImage({ fileUri: localUrl, fileName: `banner.${ext}`, mimeType: file.type });
          setUploadedUrl(url);
        } catch (e: any) {
          Alert.alert('Gagal Upload', e?.message ?? 'Terjadi kesalahan.');
          setPreviewUri(null);
        } finally {
          setUploading(false);
        }
      };
      input.click();
      return;
    }

    const { status } = await ImagePickerWrapper.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Izin Diperlukan', 'Butuh akses galeri.'); return; }

    const result = await ImagePickerWrapper.launchImageLibraryAsync({
      mediaTypes: ImagePickerWrapper.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 7],
      quality: 0.85,
    });
    if (result.canceled || !result.assets?.[0]) return;

    const asset = result.assets[0];
    setPreviewUri(asset.uri);
    setUploading(true);
    try {
      const ext = asset.uri.split('.').pop()?.toLowerCase() ?? 'jpg';
      const mimeType = ext === 'png' ? 'image/png' : 'image/jpeg';
      const url = await uploadBannerImage({ fileUri: asset.uri, fileName: `banner.${ext}`, mimeType });
      setUploadedUrl(url);
    } catch (e: any) {
      Alert.alert('Gagal Upload', e?.message ?? 'Terjadi kesalahan.');
      setPreviewUri(null);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!uploadedUrl && !editId) {
      Alert.alert('Peringatan', 'Pilih gambar banner terlebih dahulu.');
      return;
    }
    setSaving(true);
    try {
      if (editId) {
        await updateBanner(editId, {
          judul: formJudul.trim() || null,
          aktif: formAktif,
          urutan: parseInt(formUrutan, 10) || 0,
          ...(uploadedUrl ? { gambar_url: uploadedUrl } : {}),
        } as any);
      } else {
        await createBanner({
          judul: formJudul.trim() || undefined,
          gambar_url: uploadedUrl!,
          urutan: parseInt(formUrutan, 10) || 0,
        });
      }
      await loadData();
      setModalVisible(false);
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Gagal menyimpan banner.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Hapus Banner', 'Yakin ingin menghapus banner ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus', style: 'destructive',
        onPress: async () => {
          try { await deleteBanner(id); await loadData(); }
          catch { Alert.alert('Error', 'Gagal menghapus banner.'); }
        },
      },
    ]);
  };

  const getBannerSource = (url: string) => {
    if (!url || url.startsWith('local://')) return LOCAL_BANNER;
    return { uri: url };
  };

  return (
    <View style={styles.container}>
      <AdminScreenHeader
        title="Manajemen Banner"
        subtitle={`${bannerList.length} banner terdaftar`}
        onBack={() => navigation.goBack()}
      />

      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color="#10B981" />
      ) : (
        <FlatList
          data={bannerList}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Image source={getBannerSource(item.gambar_url)} style={styles.cardImage} resizeMode="cover" />
              <View style={styles.cardInfo}>
                <View style={styles.cardRow}>
                  <Text style={styles.cardJudul} numberOfLines={1}>{item.judul || '(Tanpa judul)'}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: item.aktif ? '#ECFDF5' : '#F1F5F9' }]}>
                    <Text style={[styles.statusText, { color: item.aktif ? '#10B981' : '#94A3B8' }]}>
                      {item.aktif ? 'Aktif' : 'Nonaktif'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.cardUrutan}>Urutan: {item.urutan}</Text>
              </View>
              <View style={styles.cardActions}>
                <TouchableOpacity style={styles.editBtn} onPress={() => openModal(item)}>
                  <Ionicons name="pencil-outline" size={16} color="#334155" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(item.id)}>
                  <Ionicons name="trash-outline" size={16} color="#EF4444" />
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="image-outline" size={48} color="#CBD5E1" />
              <Text style={styles.emptyText}>Belum ada banner</Text>
            </View>
          }
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => openModal()}>
        <Ionicons name="add" size={26} color="#FFF" />
      </TouchableOpacity>

      {/* Modal Tambah/Edit */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>{editId ? 'Edit Banner' : 'Tambah Banner'}</Text>

            {/* Preview gambar */}
            <TouchableOpacity style={styles.imagePicker} onPress={handlePickImage} disabled={uploading}>
              {previewUri ? (
                <Image source={{ uri: previewUri }} style={styles.imagePreview} resizeMode="cover" />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Ionicons name="image-outline" size={36} color="#94A3B8" />
                  <Text style={styles.imagePlaceholderText}>Tap untuk pilih gambar</Text>
                  <Text style={styles.imagePlaceholderHint}>Rasio ideal 16:7</Text>
                </View>
              )}
              {uploading && (
                <View style={styles.uploadingOverlay}>
                  <ActivityIndicator color="#FFF" />
                  <Text style={styles.uploadingText}>Mengupload...</Text>
                </View>
              )}
            </TouchableOpacity>

            <Text style={styles.fieldLabel}>Judul (opsional)</Text>
            <TextInput
              style={styles.input}
              value={formJudul}
              onChangeText={setFormJudul}
              placeholder="Judul banner..."
              placeholderTextColor="#94A3B8"
            />

            <Text style={styles.fieldLabel}>Urutan Tampil</Text>
            <TextInput
              style={styles.input}
              value={formUrutan}
              onChangeText={setFormUrutan}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor="#94A3B8"
            />

            <View style={styles.switchRow}>
              <Text style={styles.fieldLabel}>Aktif</Text>
              <Switch
                value={formAktif}
                onValueChange={setFormAktif}
                trackColor={{ false: '#E2E8F0', true: '#10B981' }}
                thumbColor="#FFF"
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving || uploading}>
                {saving ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={styles.saveText}>Simpan</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  list: { padding: 16, paddingBottom: 100 },
  card: {
    backgroundColor: '#FFF', borderRadius: 14, marginBottom: 12,
    overflow: 'hidden', borderWidth: 1, borderColor: '#E2E8F0',
  },
  cardImage: { width: '100%', height: 120 },
  cardInfo: { padding: 12 },
  cardRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  cardJudul: { fontSize: 14, fontWeight: '600', color: '#0F172A', flex: 1, marginRight: 8 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  statusText: { fontSize: 11, fontWeight: '700' },
  cardUrutan: { fontSize: 12, color: '#94A3B8' },
  cardActions: {
    flexDirection: 'row', justifyContent: 'flex-end', gap: 8,
    paddingHorizontal: 12, paddingBottom: 12,
  },
  editBtn: { backgroundColor: '#F1F5F9', padding: 8, borderRadius: 8 },
  delBtn: { backgroundColor: '#FEF2F2', padding: 8, borderRadius: 8 },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 14, color: '#94A3B8', marginTop: 12 },
  fab: {
    position: 'absolute', right: 20, bottom: 24,
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#10B981', justifyContent: 'center', alignItems: 'center',
    shadowColor: '#10B981', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modal: {
    backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingTop: 16,
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A', marginBottom: 16 },
  imagePicker: {
    width: '100%', height: 140, borderRadius: 12,
    overflow: 'hidden', marginBottom: 16,
    borderWidth: 1.5, borderColor: '#E2E8F0', borderStyle: 'dashed',
  },
  imagePreview: { width: '100%', height: '100%' },
  imagePlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8FAFC' },
  imagePlaceholderText: { fontSize: 13, color: '#64748B', marginTop: 8, fontWeight: '600' },
  imagePlaceholderHint: { fontSize: 11, color: '#94A3B8', marginTop: 4 },
  uploadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center', gap: 8,
  },
  uploadingText: { color: '#FFF', fontSize: 13, fontWeight: '600' },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: '#64748B', marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10,
    padding: 12, fontSize: 14, color: '#0F172A', marginBottom: 14, backgroundColor: '#F8FAFC',
  },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  cancelBtn: { paddingHorizontal: 16, paddingVertical: 12 },
  cancelText: { color: '#64748B', fontWeight: '600' },
  saveBtn: { backgroundColor: '#10B981', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 10, minWidth: 90, alignItems: 'center' },
  saveText: { color: '#FFF', fontWeight: '700' },
});

export default ManajemenBannerScreen;

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AdminScreenHeader from '../../components/AdminScreenHeader';
import { useFocusEffect } from '@react-navigation/native';
import { fetchProfilesByRole, updateProfile, deleteUserAdmin } from '../../services/lmsApi';
import { confirmDelete } from '../../utils/alertUtils';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import { User } from '../../types';

const ADMIN_COLOR = '#10B981';

const ManajemenDosenScreen = ({ navigation }: any) => {
  const [dosenList, setDosenList] = useState<User[]>([]);

  const loadData = React.useCallback(async () => {
    try {
      setDosenList(await fetchProfilesByRole('dosen'));
    } catch {
      Alert.alert('Error', 'Gagal memuat data dosen.');
    }
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [loadData])
  );

  useRealtimeRefresh(['profiles', 'dosen_kelas', 'dosen_matkul'], loadData);

  const [modalVisible, setModalVisible] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', nim_nip: '', email: '' });

  const handleOpenModal = (dosen?: User) => {
    if (dosen) {
      setIsEdit(true);
      setCurrentId(dosen.id);
      setFormData({ name: dosen.name, nim_nip: dosen.nim_nip || '', email: dosen.email });
    } else {
      setIsEdit(false);
      setCurrentId(null);
      setFormData({ name: '', nim_nip: '', email: '' });
    }
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!formData.name || !formData.nim_nip || !formData.email) {
      Alert.alert('Error', 'Semua field harus diisi!');
      return;
    }
    if (isEdit && currentId) {
      try {
        await updateProfile(currentId, formData);
        await loadData();
        Alert.alert('Sukses', 'Data dosen berhasil diperbarui!');
      } catch {
        Alert.alert('Error', 'Gagal menyimpan perubahan.');
      }
    } else {
      navigation.navigate('TambahDosenAdmin');
    }
    setModalVisible(false);
  };

  const handleDelete = (id: string, name: string) => {
    confirmDelete('Hapus Dosen', `Yakin ingin menghapus ${name}?`, async () => {
      try {
        await deleteUserAdmin(id);
        await loadData();
        Alert.alert('Dihapus', 'Data dosen berhasil dihapus.');
      } catch {
        Alert.alert('Error', 'Gagal menghapus data.');
      }
    });
  };

  const renderItem = ({ item }: { item: User }) => (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardName}>{item.name}</Text>
          <Text style={styles.cardSub}>NIDN. {item.nim_nip || '-'}</Text>
          <Text style={styles.cardEmail}>{item.email}</Text>
        </View>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.editBtn} onPress={() => handleOpenModal(item)}>
          <Text style={styles.editBtnText}>Edit</Text>
        </TouchableOpacity>
        <View style={styles.actionDivider} />
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id, item.name)}>
          <Text style={styles.deleteBtnText}>Hapus</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header Minimalis Modern (Flat, Putih) */}
      <AdminScreenHeader
        title="Manajemen Dosen"
        subtitle={`${dosenList.length} Dosen Terdaftar`}
        onBack={() => navigation.goBack()}
        variant="white"
      />

      <FlatList
        data={dosenList}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Belum ada data dosen</Text>
            <TouchableOpacity style={styles.emptyAction} onPress={() => handleOpenModal()}>
              <Text style={styles.emptyActionText}>Tambah Dosen</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* FAB Lebih Minimalis */}
      <TouchableOpacity style={styles.fab} onPress={() => handleOpenModal()} activeOpacity={0.8}>
        <Ionicons name="add-outline" size={24} color="#FFF" />
      </TouchableOpacity>

      {/* Modal Dialog */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{isEdit ? 'Edit Data Dosen' : 'Tambah Dosen Baru'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close-outline" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nomor Induk Dosen Nasional (NIDN)</Text>
              <TextInput
                style={styles.input}
                value={formData.nim_nip}
                onChangeText={t => setFormData({ ...formData, nim_nip: t })}
                keyboardType="numeric"
                placeholder="Contoh: 198001012005011001"
                placeholderTextColor="#94A3B8"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nama Lengkap beserta Gelar</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={t => setFormData({ ...formData, name: t })}
                placeholder="Masukkan nama lengkap"
                placeholderTextColor="#94A3B8"
              />
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Alamat Email Resmi</Text>
              <TextInput
                style={styles.input}
                value={formData.email}
                onChangeText={t => setFormData({ ...formData, email: t })}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="nama@universitas.ac.id"
                placeholderTextColor="#94A3B8"
              />
            </View>
            
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },

  listContent: { padding: 20, paddingBottom: 100 },

  // ── Card Item Dosen ───────────────────────────────────────
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardContent: { flexDirection: 'row', padding: 16, alignItems: 'center' },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  avatarText: { color: '#475569', fontSize: 15, fontWeight: '700' },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 14, fontWeight: '600', color: '#1E293B', marginBottom: 2 },
  cardSub: { fontSize: 12, color: '#64748B', marginBottom: 1 },
  cardEmail: { fontSize: 12, color: '#94A3B8' },

  // Tombol aksi diubah menjadi teks bersih tanpa icon kecil
  cardActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  editBtn: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  editBtnText: { color: '#334155', fontWeight: '600', fontSize: 13 },
  actionDivider: { width: 1, backgroundColor: '#F1F5F9' },
  deleteBtn: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  deleteBtnText: { color: '#EF4444', fontWeight: '500', fontSize: 13 },

  emptyState: { alignItems: 'center', paddingVertical: 80 },
  emptyText: { fontSize: 14, color: '#94A3B8', marginBottom: 16 },
  emptyAction: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  emptyActionText: { color: '#334155', fontWeight: '600', fontSize: 13 },

  // ── Floating Action Button (FAB) ──────────────────────────
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: ADMIN_COLOR,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: ADMIN_COLOR,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },

  // ── Modal Form ───────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.3)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: Platform.OS === 'ios' ? 44 : 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 12, fontWeight: '600', color: '#64748B', marginBottom: 6 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: '#0F172A',
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
    gap: 8,
  },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
  cancelBtnText: { color: '#64748B', fontWeight: '600', fontSize: 14 },
  saveBtn: { backgroundColor: ADMIN_COLOR, paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  saveBtnText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
});

export default ManajemenDosenScreen;

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Modal, TextInput, Alert, Platform, KeyboardAvoidingView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AdminScreenHeader from '../../components/AdminScreenHeader';
import { useFocusEffect } from '@react-navigation/native';
import { fetchProfilesByRole, fetchKelas, updateProfile, deleteUserAdmin } from '../../services/lmsApi';
import { confirmDelete } from '../../utils/alertUtils';
import type { Kelas } from '../../types';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import { User } from '../../types';

const ManajemenMahasiswaScreen = ({ navigation }: any) => {
  const [mhsList, setMhsList] = useState<User[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);

  const loadData = React.useCallback(async () => {
    try {
      const [mhs, kelas] = await Promise.all([
        fetchProfilesByRole('mahasiswa'),
        fetchKelas(),
      ]);
      setMhsList(mhs);
      setKelasList(kelas);
    } catch {
      Alert.alert('Error', 'Gagal memuat data mahasiswa.');
    }
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [loadData])
  );

  useRealtimeRefresh(['profiles', 'kelas'], loadData);

  const [modalVisible, setModalVisible] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', nim: '', email: '' });
  const [selectedKelas, setSelectedKelas] = useState<string | null>(null);

  const handleOpenModal = (mhs?: User) => {
    if (mhs) {
      setCurrentId(mhs.id);
      setFormData({ name: mhs.name, nim: mhs.nim_nip || '', email: mhs.email });
      setSelectedKelas(mhs.kelas_id ?? null);
      setModalVisible(true);
    } else {
      navigation.navigate('TambahMahasiswaAdmin');
    }
  };

  const handleSave = async () => {
    if (!formData.name || !formData.nim || !formData.email || !currentId || !selectedKelas) {
      Alert.alert('Error', 'Semua field dan kelas harus diisi!');
      return;
    }
    try {
      await updateProfile(currentId, {
        name: formData.name,
        nim_nip: formData.nim,
        email: formData.email,
        kelas_id: selectedKelas,
      });
      await loadData();
      Alert.alert('Sukses', 'Data mahasiswa berhasil diperbarui!');
      setModalVisible(false);
    } catch {
      Alert.alert('Error', 'Gagal menyimpan perubahan.');
    }
  };

  const handleDelete = (id: string, name: string) => {
    confirmDelete('Hapus Data', `Yakin ingin menghapus ${name}?`, async () => {
      try {
        await deleteUserAdmin(id);
        await loadData();
        Alert.alert('Dihapus', 'Data mahasiswa berhasil dihapus.');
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
          <Text style={styles.cardSub}>NIM. {item.nim_nip || '-'}</Text>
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
      <AdminScreenHeader
        title="Manajemen Mahasiswa"
        subtitle={`${mhsList.length} Mahasiswa Terdaftar`}
        onBack={() => navigation.goBack()}
      />

      <FlatList
        data={mhsList}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Belum ada data mahasiswa</Text>
          </View>
        }
      />

      <TouchableOpacity style={styles.fab} onPress={() => handleOpenModal()} activeOpacity={0.8}>
        <Ionicons name="add" size={26} color="#FFF" />
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="fade">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Data Mahasiswa</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>NIM</Text>
              <TextInput
                style={styles.input}
                value={formData.nim}
                onChangeText={t => setFormData({ ...formData, nim: t })}
                keyboardType="numeric"
                placeholder="Nomor Induk Mahasiswa"
                placeholderTextColor="#94A3B8"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nama Lengkap</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={t => setFormData({ ...formData, name: t })}
                placeholder="Nama lengkap mahasiswa"
                placeholderTextColor="#94A3B8"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <TextInput
                style={styles.input}
                value={formData.email}
                onChangeText={t => setFormData({ ...formData, email: t })}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="email@contoh.com"
                placeholderTextColor="#94A3B8"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Kelas</Text>
              <View style={styles.kelasRow}>
                {kelasList.map((k) => (
                  <TouchableOpacity
                    key={k.id}
                    style={[styles.kelasChip, selectedKelas === k.id && styles.kelasChipOn]}
                    onPress={() => setSelectedKelas(k.id)}
                  >
                    <Text style={[styles.kelasChipText, selectedKelas === k.id && styles.kelasChipTextOn]}>
                      {k.nama}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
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
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center', alignItems: 'center',
    marginRight: 14,
  },
  avatarText: { color: '#475569', fontSize: 15, fontWeight: '700' },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 14, fontWeight: '600', color: '#1E293B', marginBottom: 2 },
  cardSub: { fontSize: 12, color: '#64748B', marginBottom: 1 },
  cardEmail: { fontSize: 12, color: '#94A3B8' },
  cardActions: {
    flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#F1F5F9',
  },
  editBtn: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  editBtnText: { color: '#334155', fontWeight: '600', fontSize: 13 },
  actionDivider: { width: 1, backgroundColor: '#F1F5F9' },
  deleteBtn: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  deleteBtnText: { color: '#EF4444', fontWeight: '500', fontSize: 13 },
  emptyState: { alignItems: 'center', paddingVertical: 80 },
  emptyText: { fontSize: 14, color: '#94A3B8' },
  fab: {
    position: 'absolute', bottom: 24, right: 20,
    width: 50, height: 50, borderRadius: 25,
    backgroundColor: '#10B981',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15, shadowRadius: 6, elevation: 4,
  },
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    paddingHorizontal: 24, paddingTop: 24, paddingBottom: Platform.OS === 'ios' ? 44 : 24,
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24,
  },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 12, fontWeight: '600', color: '#64748B', marginBottom: 6 },
  input: {
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#CBD5E1',
    borderRadius: 8, paddingHorizontal: 14, paddingVertical: 11,
    fontSize: 14, color: '#0F172A',
  },
  modalFooter: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12, gap: 8 },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
  cancelBtnText: { color: '#64748B', fontWeight: '600', fontSize: 14 },
  saveBtn: { backgroundColor: '#0F172A', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  saveBtnText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
  kelasRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  kelasChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0' },
  kelasChipOn: { backgroundColor: '#0F172A', borderColor: '#0F172A' },
  kelasChipText: { fontSize: 13, color: '#64748B' },
  kelasChipTextOn: { color: '#FFF', fontWeight: '600' },
});

export default ManajemenMahasiswaScreen;
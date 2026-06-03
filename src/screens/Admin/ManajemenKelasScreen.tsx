import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Modal, TextInput, Alert, Platform, KeyboardAvoidingView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AdminScreenHeader from '../../components/AdminScreenHeader';
import { fetchKelas, createKelas, updateKelas, deleteKelas } from '../../services/lmsApi';
import { confirmDelete } from '../../utils/alertUtils';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import type { Kelas } from '../../types';

const ManajemenKelasScreen = ({ navigation }: any) => {
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ nama: '', semester: '' });

  const loadData = React.useCallback(async () => {
    try {
      setKelasList(await fetchKelas());
    } catch {
      Alert.alert('Error', 'Gagal memuat data kelas.');
    }
  }, []);

  useFocusEffect(React.useCallback(() => { loadData(); }, [loadData]));
  useRealtimeRefresh(['kelas'], loadData);

  const openModal = (kelas?: Kelas) => {
    if (kelas) {
      setCurrentId(kelas.id);
      setFormData({ nama: kelas.nama, semester: String(kelas.semester) });
    } else {
      setCurrentId(null);
      setFormData({ nama: '', semester: '4' });
    }
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!formData.nama.trim() || !formData.semester) {
      Alert.alert('Error', 'Nama kelas dan semester wajib diisi.');
      return;
    }
    const semester = parseInt(formData.semester, 10);
    if (Number.isNaN(semester)) {
      Alert.alert('Error', 'Semester harus angka.');
      return;
    }
    try {
      if (currentId) {
        await updateKelas(currentId, { nama: formData.nama.trim(), semester });
      } else {
        await createKelas({ nama: formData.nama.trim(), semester });
      }
      await loadData();
      setModalVisible(false);
      Alert.alert('Sukses', currentId ? 'Kelas diperbarui.' : 'Kelas ditambahkan.');
    } catch {
      Alert.alert('Error', 'Gagal menyimpan kelas.');
    }
  };

  const handleDelete = (id: string, nama: string) => {
    confirmDelete('Hapus Kelas', `Hapus kelas "${nama}"?`, async () => {
      try {
        await deleteKelas(id);
        await loadData();
      } catch {
        Alert.alert('Error', 'Gagal menghapus. Pastikan tidak ada mahasiswa/jadwal terikat.');
      }
    });
  };

  return (
    <View style={styles.container}>
      <AdminScreenHeader
        title="Manajemen Kelas"
        onBack={() => navigation.goBack()}
        right={
          <TouchableOpacity onPress={() => navigation.navigate('ManajemenMatkulAdmin')}>
            <Text style={styles.linkMatkul}>Matkul</Text>
          </TouchableOpacity>
        }
      />

      <FlatList
        data={kelasList}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>Kelas {item.nama}</Text>
              <Text style={styles.cardSub}>Semester {item.semester}</Text>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity style={styles.editBtn} onPress={() => openModal(item)}>
                <Text style={styles.editText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(item.id, item.nama)}>
                <Text style={styles.delText}>Hapus</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>Belum ada kelas</Text>}
      />

      <TouchableOpacity style={styles.fab} onPress={() => openModal()}>
        <Ionicons name="add" size={26} color="#FFF" />
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>{currentId ? 'Edit Kelas' : 'Tambah Kelas'}</Text>
            <Text style={styles.label}>Nama Kelas</Text>
            <TextInput
              style={styles.input}
              placeholder="4A"
              value={formData.nama}
              onChangeText={(t) => setFormData((p) => ({ ...p, nama: t }))}
            />
            <Text style={styles.label}>Semester</Text>
            <TextInput
              style={styles.input}
              placeholder="4"
              keyboardType="numeric"
              value={formData.semester}
              onChangeText={(t) => setFormData((p) => ({ ...p, semester: t }))}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.cancel}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveText}>Simpan</Text>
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
  linkMatkul: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.9)' },
  list: { padding: 20, paddingBottom: 100 },
  card: { backgroundColor: '#FFF', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 12, overflow: 'hidden' },
  cardBody: { padding: 16 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: '#0F172A' },
  cardSub: { fontSize: 13, color: '#64748B', marginTop: 4 },
  actions: { flexDirection: 'row', borderTopWidth: 1, borderColor: '#F1F5F9' },
  editBtn: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  editText: { fontWeight: '600', color: '#334155' },
  delBtn: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  delText: { fontWeight: '600', color: '#EF4444' },
  empty: { textAlign: 'center', color: '#94A3B8', marginTop: 40 },
  fab: {
    position: 'absolute', right: 20, bottom: 24, width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#10B981', justifyContent: 'center', alignItems: 'center',
  },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 },
  modalTitle: { fontSize: 16, fontWeight: '700', marginBottom: 16 },
  label: { fontSize: 12, fontWeight: '600', color: '#64748B', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 12, marginBottom: 14, fontSize: 14 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 16, marginTop: 8 },
  cancel: { color: '#64748B', fontWeight: '600', padding: 10 },
  saveBtn: { backgroundColor: '#10B981', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  saveText: { color: '#FFF', fontWeight: '600' },
});

export default ManajemenKelasScreen;

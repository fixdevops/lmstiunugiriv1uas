import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Modal, TextInput, Alert, Platform, KeyboardAvoidingView
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AdminScreenHeader from '../../components/AdminScreenHeader';
import { fetchMatkul, updateMatkul, deleteMatkul } from '../../services/lmsApi';
import { confirmDelete } from '../../utils/alertUtils';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import { Matkul } from '../../types';

const ManajemenMatkulScreen = ({ navigation }: any) => {
  const [matkulList, setMatkulList] = useState<Matkul[]>([]);

  const loadData = React.useCallback(async () => {
    try {
      setMatkulList(await fetchMatkul());
    } catch {
      Alert.alert('Error', 'Gagal memuat mata kuliah.');
    }
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [loadData])
  );

  useRealtimeRefresh(['matkul'], loadData);

  const [modalVisible, setModalVisible] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ kode: '', nama: '', sks: '', semester: '' });

  const handleOpenModal = (mk?: Matkul) => {
    if (mk) {
      setCurrentId(mk.id);
      setFormData({ kode: mk.kode, nama: mk.nama, sks: mk.sks.toString(), semester: mk.semester.toString() });
      setModalVisible(true);
    } else {
      navigation.navigate('TambahMatkulAdmin');
    }
  };

  const handleSave = async () => {
    if (!formData.kode || !formData.nama || !currentId) {
      Alert.alert('Error', 'Kode dan Nama Matkul harus diisi!');
      return;
    }
    try {
      await updateMatkul(currentId, {
        kode: formData.kode,
        nama: formData.nama,
        sks: parseInt(formData.sks, 10),
        semester: parseInt(formData.semester, 10),
      });
      await loadData();
      Alert.alert('Sukses', 'Data mata kuliah berhasil diperbarui!');
      setModalVisible(false);
    } catch {
      Alert.alert('Error', 'Gagal menyimpan perubahan.');
    }
  };

  const handleDelete = (id: string, nama: string) => {
    confirmDelete('Hapus Matkul', `Hapus "${nama}"?`, async () => {
      try {
        await deleteMatkul(id);
        await loadData();
      } catch {
        Alert.alert('Error', 'Gagal menghapus mata kuliah.');
      }
    });
  };

  const renderItem = ({ item }: { item: Matkul }) => (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <View style={styles.cardInfo}>
          <Text style={styles.cardName}>{item.nama}</Text>
          <View style={styles.badgeRow}>
            <View style={styles.badge}><Text style={styles.badgeText}>{item.kode}</Text></View>
            <View style={styles.badge}><Text style={styles.badgeText}>{item.sks} SKS</Text></View>
            <View style={styles.badge}><Text style={styles.badgeText}>Smt {item.semester}</Text></View>
          </View>
        </View>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.editBtn} onPress={() => handleOpenModal(item)}>
          <Text style={styles.editBtnText}>Edit</Text>
        </TouchableOpacity>
        <View style={styles.actionDivider} />
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id, item.nama)}>
          <Text style={styles.deleteBtnText}>Hapus</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <AdminScreenHeader
        title="Mata Kuliah"
        subtitle={`${matkulList.length} Matkul Terdaftar`}
      />

      <FlatList
        data={matkulList}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Belum ada mata kuliah</Text>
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
              <Text style={styles.modalTitle}>Edit Mata Kuliah</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Kode Matkul</Text>
              <TextInput
                style={styles.input}
                value={formData.kode}
                onChangeText={t => setFormData({ ...formData, kode: t })}
                autoCapitalize="characters"
                placeholder="Cth: IF401"
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nama Mata Kuliah</Text>
              <TextInput
                style={styles.input}
                value={formData.nama}
                onChangeText={t => setFormData({ ...formData, nama: t })}
                placeholder="Nama mata kuliah"
              />
            </View>
            <View style={styles.rowInputs}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.inputLabel}>SKS</Text>
                <TextInput
                  style={styles.input}
                  value={formData.sks}
                  onChangeText={t => setFormData({ ...formData, sks: t })}
                  keyboardType="numeric"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.inputLabel}>Semester</Text>
                <TextInput
                  style={styles.input}
                  value={formData.semester}
                  onChangeText={t => setFormData({ ...formData, semester: t })}
                  keyboardType="numeric"
                />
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
    backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0',
    marginBottom: 12, overflow: 'hidden',
  },
  cardContent: { flexDirection: 'row', padding: 18 },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 15, fontWeight: '600', color: '#1E293B', marginBottom: 8 },
  badgeRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  badge: { backgroundColor: '#F1F5F9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  badgeText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  cardActions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#F1F5F9' },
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
    backgroundColor: '#10B981', justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15, shadowRadius: 6, elevation: 4,
  },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.4)', justifyContent: 'flex-end' },
  modalBox: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: 20, borderTopRightRadius: 20,
    paddingHorizontal: 24, paddingTop: 24, paddingBottom: Platform.OS === 'ios' ? 44 : 24,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  rowInputs: { flexDirection: 'row' },
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 12, fontWeight: '600', color: '#64748B', marginBottom: 6 },
  input: {
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#CBD5E1',
    borderRadius: 8, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, color: '#0F172A',
  },
  modalFooter: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12, gap: 8 },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
  cancelBtnText: { color: '#64748B', fontWeight: '600', fontSize: 14 },
  saveBtn: { backgroundColor: '#0F172A', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  saveBtnText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
});

export default ManajemenMatkulScreen;
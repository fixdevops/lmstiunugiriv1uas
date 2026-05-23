import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { mockMahasiswa } from '../../data/mockData';
import { User } from '../../types';

const ManajemenMahasiswaScreen = ({ navigation }: any) => {
  const [mhsList, setMhsList] = useState<User[]>(mockMahasiswa);
  const [modalVisible, setModalVisible] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', nim: '', email: '' });

  const handleOpenModal = (mhs?: User) => {
    if (mhs) {
      setIsEdit(true);
      setCurrentId(mhs.id);
      setFormData({ name: mhs.name, nim: mhs.nim_nip || '', email: mhs.email });
      setModalVisible(true);
    } else {
      navigation.navigate('TambahMahasiswaAdmin');
    }
  };

  const handleSave = () => {
    if (!formData.name || !formData.nim || !formData.email) {
      Alert.alert('Error', 'Semua field harus diisi!');
      return;
    }
    setMhsList(prev =>
      prev.map(m =>
        m.id === currentId
          ? { ...m, name: formData.name, nim_nip: formData.nim, email: formData.email }
          : m
      )
    );
    Alert.alert('Sukses', 'Data mahasiswa berhasil diperbarui!');
    setModalVisible(false);
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Konfirmasi', `Yakin ingin menghapus mahasiswa ${name}?`, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: () => {
          setMhsList(prev => prev.filter(m => m.id !== id));
          Alert.alert('Dihapus', 'Data mahasiswa berhasil dihapus.');
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: User }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.avatarContainer, { backgroundColor: '#CA8A04' }]}>
          <Ionicons name="person" size={24} color="#FFF" />
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.nameText}>{item.name}</Text>
          <Text style={styles.nipText}>NIM: {item.nim_nip || '-'}</Text>
          <Text style={styles.emailText}>{item.email}</Text>
        </View>
      </View>
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.editBtn} onPress={() => handleOpenModal(item)}>
          <Ionicons name="create-outline" size={18} color="#0284C7" />
          <Text style={styles.editBtnText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id, item.name)}>
          <Ionicons name="trash-outline" size={18} color="#EF4444" />
          <Text style={styles.deleteBtnText}>Hapus</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom: 15 }}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Manajemen Mahasiswa</Text>
        <Text style={styles.headerSub}>Total: {mhsList.length} Mahasiswa</Text>
      </View>

      <FlatList
        data={mhsList}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity style={[styles.fab, { backgroundColor: '#CA8A04' }]} onPress={() => handleOpenModal()} activeOpacity={0.8}>
        <Ionicons name="add" size={30} color="#FFF" />
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Data Mahasiswa</Text>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>NIM</Text>
              <TextInput style={styles.input} value={formData.nim} onChangeText={t => setFormData({...formData, nim: t})} keyboardType="numeric" />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nama Lengkap</Text>
              <TextInput style={styles.input} value={formData.name} onChangeText={t => setFormData({...formData, name: t})} />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput style={styles.input} value={formData.email} onChangeText={t => setFormData({...formData, email: t})} keyboardType="email-address" />
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.batalBtn} onPress={() => setModalVisible(false)}><Text style={styles.batalBtnText}>Batal</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.simpanBtn, { backgroundColor: '#CA8A04' }]} onPress={handleSave}><Text style={styles.simpanBtnText}>Simpan</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: {
    backgroundColor: '#064E3B', paddingTop: Platform.OS === 'ios' ? 60 : 50, paddingBottom: 20, paddingHorizontal: 25,
    borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
  },
  headerTitle: { color: '#FFF', fontSize: 22, fontWeight: 'bold' },
  headerSub: { color: '#D1FAE5', fontSize: 14, marginTop: 4 },
  listContent: { padding: 20, paddingBottom: 100 },
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 15, elevation: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  avatarContainer: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  cardInfo: { flex: 1 },
  nameText: { fontSize: 16, fontWeight: 'bold', color: '#0F172A', marginBottom: 4 },
  nipText: { fontSize: 13, color: '#64748B', marginBottom: 2 },
  emailText: { fontSize: 13, color: '#64748B' },
  actionRow: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 12 },
  editBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 8, backgroundColor: '#F0F9FF', borderRadius: 8, marginRight: 8 },
  editBtnText: { color: '#0284C7', fontWeight: 'bold', marginLeft: 6, fontSize: 14 },
  deleteBtn: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 8, backgroundColor: '#FEF2F2', borderRadius: 8, marginLeft: 8 },
  deleteBtnText: { color: '#EF4444', fontWeight: 'bold', marginLeft: 6, fontSize: 14 },
  fab: { position: 'absolute', bottom: 30, right: 25, width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 5 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#FFF', borderRadius: 20, padding: 25 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#0F172A', marginBottom: 20, textAlign: 'center' },
  inputGroup: { marginBottom: 15 },
  label: { fontSize: 14, color: '#475569', marginBottom: 6, fontWeight: '600' },
  input: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, padding: 12, fontSize: 15, color: '#0F172A' },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10 },
  batalBtn: { paddingVertical: 12, paddingHorizontal: 20, marginRight: 10 },
  batalBtnText: { color: '#64748B', fontWeight: 'bold', fontSize: 15 },
  simpanBtn: { paddingVertical: 12, paddingHorizontal: 25, borderRadius: 10 },
  simpanBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
});

export default ManajemenMahasiswaScreen;

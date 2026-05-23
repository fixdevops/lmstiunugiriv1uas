import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Platform, Modal, TextInput, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { mockDosen, mockMahasiswa, mockKelas, mockMatkul } from '../../data/mockData';
import { User } from '../../types';

const ManajemenUserScreen = ({ navigation }: any) => {
  const [activeTab, setActiveTab] = useState<'dosen' | 'mahasiswa'>('dosen');
  const [dosenList, setDosenList] = useState<User[]>(mockDosen);
  const [mhsList, setMhsList] = useState<User[]>(mockMahasiswa);
  const [selectedKelas, setSelectedKelas] = useState<string>('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [editTarget, setEditTarget] = useState<'dosen' | 'mahasiswa'>('dosen');
  const [currentId, setCurrentId] = useState('');
  const [form, setForm] = useState({ name: '', nim_nip: '', email: '' });

  // Sinkronisasi data saat layar difokuskan kembali (setelah menambahkan data baru)
  useFocusEffect(
    React.useCallback(() => {
      setDosenList([...mockDosen]);
      setMhsList([...mockMahasiswa]);
    }, [])
  );

  const handleEdit = (item: User, type: 'dosen' | 'mahasiswa') => {
    setEditTarget(type);
    setCurrentId(item.id);
    setForm({ name: item.name, nim_nip: item.nim_nip || '', email: item.email });
    setModalVisible(true);
  };

  const handleSaveEdit = () => {
    if (!form.name || !form.nim_nip || !form.email) {
      Alert.alert('Error', 'Semua field harus diisi!');
      return;
    }
    if (editTarget === 'dosen') {
      // Update state local
      setDosenList(prev => prev.map(d => d.id === currentId ? { ...d, ...form } : d));
      // Update data global mock
      const idx = mockDosen.findIndex(d => d.id === currentId);
      if (idx !== -1) {
        mockDosen[idx] = { ...mockDosen[idx], ...form };
      }
    } else {
      // Update state local
      setMhsList(prev => prev.map(m => m.id === currentId ? { ...m, ...form } : m));
      // Update data global mock
      const idx = mockMahasiswa.findIndex(m => m.id === currentId);
      if (idx !== -1) {
        mockMahasiswa[idx] = { ...mockMahasiswa[idx], ...form };
      }
    }
    setModalVisible(false);
    Alert.alert('Sukses', 'Data berhasil diperbarui!');
  };

  const handleDelete = (id: string, name: string, type: 'dosen' | 'mahasiswa') => {
    Alert.alert('Konfirmasi Hapus', `Yakin ingin menghapus ${name}?`, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: () => {
        if (type === 'dosen') {
          setDosenList(prev => prev.filter(d => d.id !== id));
          const idx = mockDosen.findIndex(d => d.id === id);
          if (idx !== -1) mockDosen.splice(idx, 1);
        } else {
          setMhsList(prev => prev.filter(m => m.id !== id));
          const idx = mockMahasiswa.findIndex(m => m.id === id);
          if (idx !== -1) mockMahasiswa.splice(idx, 1);
        }
      }},
    ]);
  };

  // Filter mahasiswa berdasarkan kelas yang dipilih
  const filteredMahasiswa = selectedKelas === 'all'
    ? mhsList
    : mhsList.filter(m => m.kelas_id === selectedKelas);

  const selectedKelasNama = selectedKelas === 'all'
    ? 'Semua Kelas'
    : `Kelas ${mockKelas.find(k => k.id === selectedKelas)?.nama || ''}`;

  const renderDosenItem = ({ item }: { item: User }) => {
    const kelasDiampu = item.kelas_ids
      ? item.kelas_ids.map(id => mockKelas.find(k => k.id === id)?.nama).filter(Boolean).join(', ')
      : '';

    const matkulDiampu = item.matkul_ids
      ? item.matkul_ids.map(id => mockMatkul.find(m => m.id === id)?.nama).filter(Boolean).join(', ')
      : '';

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.avatarContainer, { backgroundColor: '#0284C7' }]}>
            <Ionicons name="person" size={24} color="#FFF" />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.nameText}>{item.name}</Text>
            <Text style={styles.nipText}>NIP: {item.nim_nip || '-'}</Text>
            <Text style={styles.emailText}>{item.email}</Text>
            <View style={styles.badgeRow}>
              {kelasDiampu ? (
                <View style={styles.dosenKelasBadge}>
                  <Ionicons name="school-outline" size={13} color="#0369A1" style={{ marginRight: 4 }} />
                  <Text style={styles.dosenKelasText}>Kelas: {kelasDiampu}</Text>
                </View>
              ) : null}
              {matkulDiampu ? (
                <View style={styles.dosenMatkulBadge}>
                  <Ionicons name="book-outline" size={13} color="#047857" style={{ marginRight: 4 }} />
                  <Text style={styles.dosenMatkulText}>{matkulDiampu}</Text>
                </View>
              ) : null}
            </View>
          </View>
        </View>
        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.editBtn} onPress={() => handleEdit(item, 'dosen')}>
            <Ionicons name="create-outline" size={16} color="#0284C7" />
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id, item.name, 'dosen')}>
            <Ionicons name="trash-outline" size={16} color="#EF4444" />
            <Text style={styles.deleteBtnText}>Hapus</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderMahasiswaItem = ({ item }: { item: User }) => (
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
        <TouchableOpacity style={styles.editBtn} onPress={() => handleEdit(item, 'mahasiswa')}>
          <Ionicons name="create-outline" size={16} color="#0284C7" />
          <Text style={styles.editBtnText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id, item.name, 'mahasiswa')}>
          <Ionicons name="trash-outline" size={16} color="#EF4444" />
          <Text style={styles.deleteBtnText}>Hapus</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Manajemen Pengguna</Text>
        
        {/* Toggle Switch */}
        <View style={styles.toggleContainer}>
          <TouchableOpacity 
            style={[styles.toggleBtn, activeTab === 'dosen' && styles.toggleBtnActive]}
            onPress={() => setActiveTab('dosen')}
          >
            <Text style={[styles.toggleText, activeTab === 'dosen' && styles.toggleTextActive]}>Dosen</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.toggleBtn, activeTab === 'mahasiswa' && styles.toggleBtnActive]}
            onPress={() => setActiveTab('mahasiswa')}
          >
            <Text style={[styles.toggleText, activeTab === 'mahasiswa' && styles.toggleTextActive]}>Mahasiswa</Text>
          </TouchableOpacity>
        </View>
      </View>

      {activeTab === 'dosen' ? (
        <FlatList
          data={dosenList}
          keyExtractor={(item) => item.id}
          renderItem={renderDosenItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={<Text style={styles.sectionHeaderTitle}>Total Dosen: {dosenList.length} Orang</Text>}
        />
      ) : (
        <FlatList
          data={filteredMahasiswa}
          keyExtractor={(item) => item.id}
          renderItem={renderMahasiswaItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View>
              {/* Dropdown Filter Kelas */}
              <View style={styles.dropdownWrapper}>
                <Text style={styles.dropdownLabel}>Filter Kelas</Text>
                <View style={styles.dropdownContainer}>
                  <TouchableOpacity
                    style={[styles.dropdownOption, selectedKelas === 'all' && styles.dropdownOptionActive]}
                    onPress={() => setSelectedKelas('all')}
                  >
                    <Text style={[styles.dropdownOptionText, selectedKelas === 'all' && styles.dropdownOptionTextActive]}>Semua</Text>
                  </TouchableOpacity>
                  {mockKelas.map(kelas => (
                    <TouchableOpacity
                      key={kelas.id}
                      style={[styles.dropdownOption, selectedKelas === kelas.id && styles.dropdownOptionActive]}
                      onPress={() => setSelectedKelas(kelas.id)}
                    >
                      <Text style={[styles.dropdownOptionText, selectedKelas === kelas.id && styles.dropdownOptionTextActive]}>
                        {kelas.nama}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              {/* Header info */}
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionHeaderTitle}>{selectedKelasNama}</Text>
                <View style={styles.badgeCount}>
                  <Text style={styles.badgeText}>{filteredMahasiswa.length} Siswa</Text>
                </View>
              </View>
            </View>
          }
        />
      )}

      {/* FAB untuk tambah cepat berdasarkan tab aktif */}
      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: activeTab === 'dosen' ? '#064E3B' : '#B45309' }]} 
        onPress={() => navigation.navigate(activeTab === 'dosen' ? 'TambahDosenAdmin' : 'TambahMahasiswaAdmin')}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={30} color="#FFF" />
      </TouchableOpacity>

      {/* Modal Edit */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editTarget === 'dosen' ? 'Edit Data Dosen' : 'Edit Data Mahasiswa'}</Text>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>{editTarget === 'dosen' ? 'NIP' : 'NIM'}</Text>
              <TextInput style={styles.input} value={form.nim_nip} onChangeText={t => setForm({...form, nim_nip: t})} keyboardType="numeric" />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nama Lengkap</Text>
              <TextInput style={styles.input} value={form.name} onChangeText={t => setForm({...form, name: t})} />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email</Text>
              <TextInput style={styles.input} value={form.email} onChangeText={t => setForm({...form, email: t})} keyboardType="email-address" />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10 }}>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={{ paddingVertical: 12, paddingHorizontal: 20, marginRight: 10 }}>
                <Text style={{ color: '#64748B', fontWeight: 'bold', fontSize: 15 }}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSaveEdit} style={{ backgroundColor: '#064E3B', paddingVertical: 12, paddingHorizontal: 25, borderRadius: 10 }}>
                <Text style={{ color: '#FFF', fontWeight: 'bold', fontSize: 15 }}>Simpan</Text>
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
  header: {
    backgroundColor: '#064E3B',
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: { color: '#FFF', fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#047857',
    borderRadius: 12,
    padding: 4,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  toggleBtnActive: { backgroundColor: '#FFF' },
  toggleText: { color: '#D1FAE5', fontWeight: 'bold', fontSize: 15 },
  toggleTextActive: { color: '#064E3B' },
  listContent: { padding: 20, paddingBottom: 100 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    marginTop: 10,
  },
  sectionHeaderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  badgeCount: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#D97706',
    fontWeight: 'bold',
    fontSize: 12,
  },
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
  dropdownWrapper: { marginBottom: 15 },
  dropdownLabel: { fontSize: 14, color: '#475569', fontWeight: '600', marginBottom: 10 },
  dropdownContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    padding: 4,
  },
  dropdownOption: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  dropdownOptionActive: {
    backgroundColor: '#064E3B',
    shadowColor: '#064E3B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  dropdownOptionText: { color: '#64748B', fontWeight: '600', fontSize: 14 },
  dropdownOptionTextActive: { color: '#FFF' },
  dosenKelasBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  dosenKelasText: {
    color: '#0369A1',
    fontSize: 11,
    fontWeight: '600',
  },
  badgeRow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    marginTop: 6,
  },
  dosenMatkulBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  dosenMatkulText: {
    color: '#047857',
    fontSize: 11,
    fontWeight: '600',
  },
});

export default ManajemenUserScreen;

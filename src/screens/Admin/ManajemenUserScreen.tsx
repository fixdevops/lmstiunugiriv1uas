import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Platform, Modal, TextInput, Alert, KeyboardAvoidingView, ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { fetchKelas, fetchMatkul, fetchProfilesByRole, updateProfile, deleteUserAdmin, updateUserPasswordAdmin, updateDosenMatkulAdmin } from '../../services/lmsApi';
import { confirmDelete } from '../../utils/alertUtils';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import { User, Kelas, Matkul } from '../../types';

const ManajemenUserScreen = ({ navigation }: any) => {
  const [activeTab, setActiveTab] = useState<'dosen' | 'mahasiswa'>('dosen');
  const [dosenList, setDosenList] = useState<User[]>([]);
  const [mhsList, setMhsList] = useState<User[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [matkulList, setMatkulList] = useState<Matkul[]>([]);
  const [selectedKelas, setSelectedKelas] = useState<string>('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [editTarget, setEditTarget] = useState<'dosen' | 'mahasiswa'>('dosen');
  const [currentId, setCurrentId] = useState('');
  const [form, setForm] = useState({ name: '', nim_nip: '', email: '', password: '' });
  
  const [selectedMatkulList, setSelectedMatkulList] = useState<string[]>([]);
  const [isMatkulDropdownOpen, setIsMatkulDropdownOpen] = useState(false);

  const loadData = React.useCallback(async () => {
    try {
      const [dosen, mhs, kelas, matkul] = await Promise.all([
        fetchProfilesByRole('dosen'),
        fetchProfilesByRole('mahasiswa'),
        fetchKelas(),
        fetchMatkul(),
      ]);
      setDosenList(dosen);
      setMhsList(mhs);
      setKelasList(kelas);
      setMatkulList(matkul);
    } catch (e) {
      Alert.alert('Error', 'Gagal memuat data dari server.');
    }
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [loadData])
  );

  useRealtimeRefresh(
    ['profiles', 'dosen_kelas', 'dosen_matkul', 'kelas', 'matkul'],
    loadData
  );

  const handleEdit = (item: User, type: 'dosen' | 'mahasiswa') => {
    setEditTarget(type);
    setCurrentId(item.id);
    setForm({ name: item.name, nim_nip: item.nim_nip || '', email: item.email, password: '' });
    setSelectedMatkulList(item.matkul_ids || []);
    setIsMatkulDropdownOpen(false);
    setModalVisible(true);
  };

  const handleSaveEdit = async () => {
    if (!form.name || !form.nim_nip || !form.email) {
      Alert.alert('Error', 'Semua field wajib harus diisi!');
      return;
    }
    if (form.password && form.password.length < 6) {
      Alert.alert('Error', 'Password minimal 6 karakter.');
      return;
    }
    try {
      await updateProfile(currentId, {
        name: form.name,
        nim_nip: form.nim_nip,
        email: form.email,
      });

      if (form.password) {
        await updateUserPasswordAdmin(currentId, form.password);
      }

      if (editTarget === 'dosen') {
        await updateDosenMatkulAdmin(currentId, selectedMatkulList);
      }

      await loadData();
      setModalVisible(false);
      Alert.alert('Sukses', 'Data berhasil diperbarui!');
    } catch {
      Alert.alert('Error', 'Gagal menyimpan perubahan.');
    }
  };

  const handleDelete = (id: string, name: string, type: 'dosen' | 'mahasiswa') => {
    confirmDelete('Hapus Data', `Yakin ingin menghapus ${name}?`, async () => {
      try {
        await deleteUserAdmin(id);
        await loadData();
      } catch (error: any) {
        Alert.alert('Error', error.message || 'Gagal menghapus data.');
      }
    });
  };

  const filteredMahasiswa = selectedKelas === 'all'
    ? mhsList
    : mhsList.filter(m => m.kelas_id === selectedKelas);

  const renderDosenItem = ({ item }: { item: User }) => {
    const kelasDiampu = item.kelas_ids?.map(id => kelasList.find(k => k.id === id)?.nama).filter(Boolean).join(', ');
    const matkulDiampu = item.matkul_ids?.map(id => matkulList.find(m => m.id === id)?.nama).filter(Boolean).join(', ');

    return (
      <View style={styles.card}>
        <View style={styles.cardContent}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardName}>{item.name}</Text>
            <Text style={styles.cardSub}>NIDN. {item.nim_nip || '-'}</Text>
            <Text style={styles.cardSub}>{item.email}</Text>
            {kelasDiampu ? <View style={styles.tag}><Text style={styles.tagText}>Kelas: {kelasDiampu}</Text></View> : null}
            {matkulDiampu ? <View style={styles.tag}><Text style={styles.tagText}>{matkulDiampu}</Text></View> : null}
          </View>
        </View>
        <View style={styles.cardActions}>
          <TouchableOpacity style={styles.editBtn} onPress={() => handleEdit(item, 'dosen')}>
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
          <View style={styles.actionDivider} />
          <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id, item.name, 'dosen')}>
            <Text style={styles.deleteBtnText}>Hapus</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderMhsItem = ({ item }: { item: User }) => (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardName}>{item.name}</Text>
          <Text style={styles.cardSub}>NIM. {item.nim_nip || '-'}</Text>
          <Text style={styles.cardSub}>{item.email}</Text>
        </View>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.editBtn} onPress={() => handleEdit(item, 'mahasiswa')}>
          <Text style={styles.editBtnText}>Edit</Text>
        </TouchableOpacity>
        <View style={styles.actionDivider} />
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id, item.name, 'mahasiswa')}>
          <Text style={styles.deleteBtnText}>Hapus</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Manajemen Pengguna</Text>
        <View style={styles.tabSwitch}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'dosen' && styles.tabActive]}
            onPress={() => setActiveTab('dosen')}
          >
            <Text style={[styles.tabText, activeTab === 'dosen' && styles.tabTextActive]}>Dosen</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'mahasiswa' && styles.tabActive]}
            onPress={() => setActiveTab('mahasiswa')}
          >
            <Text style={[styles.tabText, activeTab === 'mahasiswa' && styles.tabTextActive]}>Mahasiswa</Text>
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
          ListHeaderComponent={<Text style={styles.listHeader}>Total Dosen: {dosenList.length} Orang</Text>}
        />
      ) : (
        <FlatList
          data={filteredMahasiswa}
          keyExtractor={(item) => item.id}
          renderItem={renderMhsItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View>
              <View style={styles.filterRow}>
                <TouchableOpacity
                  style={[styles.filterOption, selectedKelas === 'all' && styles.filterOptionActive]}
                  onPress={() => setSelectedKelas('all')}
                >
                  <Text style={[styles.filterText, selectedKelas === 'all' && styles.filterTextActive]}>Semua</Text>
                </TouchableOpacity>
                {kelasList.map(k => (
                  <TouchableOpacity
                    key={k.id}
                    style={[styles.filterOption, selectedKelas === k.id && styles.filterOptionActive]}
                    onPress={() => setSelectedKelas(k.id)}
                  >
                    <Text style={[styles.filterText, selectedKelas === k.id && styles.filterTextActive]}>{k.nama}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.listHeader}>
                {selectedKelas === 'all' ? 'Semua Kelas' : `Kelas ${kelasList.find(k => k.id === selectedKelas)?.nama}`}
                {' '}· {filteredMahasiswa.length} Mahasiswa
              </Text>
            </View>
          }
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate(activeTab === 'dosen' ? 'TambahDosenAdmin' : 'TambahMahasiswaAdmin')}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={26} color="#FFF" />
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="fade">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editTarget === 'dosen' ? 'Edit Data Dosen' : 'Edit Data Mahasiswa'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={{ paddingBottom: 20 }} showsVerticalScrollIndicator={false}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>{editTarget === 'dosen' ? 'NIDN' : 'NIM'}</Text>
                <TextInput
                  style={styles.input}
                  value={form.nim_nip}
                  onChangeText={t => setForm({ ...form, nim_nip: t })}
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nama Lengkap</Text>
                <TextInput
                  style={styles.input}
                  value={form.name}
                  onChangeText={t => setForm({ ...form, name: t })}
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  style={styles.input}
                  value={form.email}
                  onChangeText={t => setForm({ ...form, email: t })}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Password Baru (Opsional)</Text>
                <TextInput
                  style={styles.input}
                  value={form.password}
                  onChangeText={t => setForm({ ...form, password: t })}
                  placeholder="Kosongkan jika tidak diubah"
                  secureTextEntry
                />
              </View>

              {editTarget === 'dosen' && (
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Mata Kuliah</Text>
                  <TouchableOpacity
                    style={styles.dropdownSelector}
                    onPress={() => setIsMatkulDropdownOpen(!isMatkulDropdownOpen)}
                  >
                    <Text style={styles.dropdownSelectorText}>
                      {selectedMatkulList.length === 0
                        ? 'Pilih Mata Kuliah...'
                        : `${selectedMatkulList.length} terpilih`}
                    </Text>
                    <Ionicons name={isMatkulDropdownOpen ? 'chevron-up' : 'chevron-down'} size={20} color="#64748B" />
                  </TouchableOpacity>
                  {isMatkulDropdownOpen && (
                    <View style={styles.dropdownListContainer}>
                      {matkulList.map((matkul) => {
                        const isSelected = selectedMatkulList.includes(matkul.id);
                        return (
                          <TouchableOpacity
                            key={matkul.id}
                            style={[styles.dropdownItem, isSelected && styles.dropdownItemActive]}
                            onPress={() => {
                              setSelectedMatkulList((prev) =>
                                isSelected ? prev.filter((id) => id !== matkul.id) : [...prev, matkul.id]
                              );
                            }}
                          >
                            <Ionicons
                              name={isSelected ? 'checkbox' : 'square-outline'}
                              size={20}
                              color={isSelected ? '#0F172A' : '#CBD5E1'}
                              style={{ marginRight: 10 }}
                            />
                            <Text style={[styles.dropdownItemText, isSelected && styles.dropdownItemTextActive]}>
                              {matkul.kode} - {matkul.nama}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}
                </View>
              )}
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveEdit}>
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
  header: {
    backgroundColor: '#10B981',
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    color: '#FFF', fontSize: 20, fontWeight: '700', marginBottom: 16,
    alignSelf: 'flex-start', textAlign: 'left', width: '100%',
  },
  tabSwitch: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 10, padding: 4 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  tabActive: { backgroundColor: '#FFF' },
  tabText: { color: 'rgba(255,255,255,0.8)', fontWeight: '600', fontSize: 13 },
  tabTextActive: { color: '#0F172A', fontWeight: '700' },
  listContent: { padding: 20, paddingBottom: 100 },
  listHeader: { fontSize: 13, fontWeight: '600', color: '#64748B', marginBottom: 14, marginTop: 4 },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  filterOption: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8, backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0' },
  filterOptionActive: { backgroundColor: '#0F172A', borderColor: '#0F172A' },
  filterText: { color: '#64748B', fontWeight: '500', fontSize: 13 },
  filterTextActive: { color: '#FFFFFF', fontWeight: '600' },
  card: { backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 12 },
  cardContent: { flexDirection: 'row', padding: 16 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  avatarText: { fontSize: 15, fontWeight: '700', color: '#475569' },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 14, fontWeight: '600', color: '#1E293B', marginBottom: 2 },
  cardSub: { fontSize: 12, color: '#64748B', marginBottom: 2 },
  tag: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, backgroundColor: '#F1F5F9', marginTop: 6 },
  tagText: { fontSize: 11, fontWeight: '500', color: '#475569' },
  cardActions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  editBtn: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  editBtnText: { color: '#334155', fontWeight: '600', fontSize: 13 },
  actionDivider: { width: 1, backgroundColor: '#F1F5F9' },
  deleteBtn: { flex: 1, alignItems: 'center', paddingVertical: 12 },
  deleteBtnText: { color: '#EF4444', fontWeight: '500', fontSize: 13 },
  fab: { position: 'absolute', bottom: 24, right: 20, width: 50, height: 50, borderRadius: 25, backgroundColor: '#10B981', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 6, elevation: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.4)', justifyContent: 'flex-end' },
  modalBox: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 24, paddingTop: 24, paddingBottom: Platform.OS === 'ios' ? 44 : 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  inputGroup: { marginBottom: 16 },
  inputLabel: { fontSize: 12, fontWeight: '600', color: '#64748B', marginBottom: 6 },
  input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, color: '#0F172A' },
  modalFooter: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12, gap: 8 },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
  cancelBtnText: { color: '#64748B', fontWeight: '600', fontSize: 14 },
  saveBtn: { backgroundColor: '#0F172A', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  saveBtnText: { color: '#FFFFFF', fontWeight: '600' },
  dropdownSelector: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 12, backgroundColor: '#FFF' },
  dropdownSelectorText: { fontSize: 14, color: '#334155' },
  dropdownListContainer: { marginTop: 4, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 8, backgroundColor: '#FFF', maxHeight: 150 },
  dropdownItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  dropdownItemActive: { backgroundColor: '#F8FAFC' },
  dropdownItemText: { fontSize: 14, color: '#475569', flex: 1 },
  dropdownItemTextActive: { color: '#0F172A', fontWeight: '500' },
});

export default ManajemenUserScreen;
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Modal, Alert, Platform, KeyboardAvoidingView, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AdminScreenHeader from '../../components/AdminScreenHeader';
import { useFocusEffect } from '@react-navigation/native';
import { fetchPengumuman, createPengumuman, updatePengumuman, deletePengumuman } from '../../services/lmsApi';
import { fetchKelas } from '../../services/lmsApi';
import { confirmDelete } from '../../utils/alertUtils';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import { outerContainerStyle, innerContainerStyle } from '../../utils/responsive';
import type { Pengumuman } from '../../types/lms';
import type { Kelas } from '../../types';

const PRIMARY = '#10B981';

const PengumumanScreen = ({ navigation }: any) => {
  const [pengumumanList, setPengumumanList] = useState<Pengumuman[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  // Form state
  const [formJudul, setFormJudul] = useState('');
  const [formIsi, setFormIsi] = useState('');
  // Target: 'semua' | kelas_id
  const [formTarget, setFormTarget] = useState<'semua' | string>('semua');
  const [targetDropdownOpen, setTargetDropdownOpen] = useState(false);

  const loadData = React.useCallback(async () => {
    try {
      const [pengumuman, kelas] = await Promise.all([
        fetchPengumuman(),
        fetchKelas(),
      ]);
      setPengumumanList(pengumuman);
      setKelasList(kelas);
    } catch {
      Alert.alert('Error', 'Gagal memuat data.');
    }
  }, []);

  useFocusEffect(React.useCallback(() => { loadData(); }, [loadData]));
  useRealtimeRefresh(['pengumuman'], loadData);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const getTargetLabel = (item: Pengumuman) => {
    if (item.kelas_id) {
      const kelas = kelasList.find((k) => k.id === item.kelas_id);
      return `Kelas ${kelas?.nama ?? item.kelas_id}`;
    }
    return 'Semua Mahasiswa';
  };

  const openCreateModal = () => {
    setEditId(null);
    setFormJudul('');
    setFormIsi('');
    setFormTarget('semua');
    setTargetDropdownOpen(false);
    setModalVisible(true);
  };

  const openEditModal = (item: Pengumuman) => {
    setEditId(item.id);
    setFormJudul(item.judul);
    setFormIsi(item.isi);
    setFormTarget(item.kelas_id ?? 'semua');
    setTargetDropdownOpen(false);
    setModalVisible(true);
  };

  const handleKirim = async () => {
    if (!formJudul.trim() || !formIsi.trim()) {
      Alert.alert('Error', 'Judul dan isi pengumuman harus diisi!');
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    const kelasId = formTarget === 'semua' ? null : formTarget;
    try {
      if (editId) {
        await updatePengumuman(editId, {
          judul: formJudul.trim(),
          isi: formIsi.trim(),
          target: 'Mahasiswa',
          kelas_id: kelasId,
        });
      } else {
        await createPengumuman({
          judul: formJudul.trim(),
          isi: formIsi.trim(),
          tanggal: today,
          target: 'Mahasiswa',
          kelas_id: kelasId,
        } as any);
      }
      await loadData();
      setModalVisible(false);
      Alert.alert('Berhasil', editId ? 'Pengumuman diperbarui.' : 'Pengumuman berhasil dikirim!');
    } catch {
      Alert.alert('Error', 'Gagal menyimpan pengumuman.');
    }
  };

  const handleDelete = (item: Pengumuman) => {
    confirmDelete('Konfirmasi Hapus', `Hapus pengumuman "${item.judul}"?`, async () => {
      try { await deletePengumuman(item.id); await loadData(); }
      catch { Alert.alert('Error', 'Gagal menghapus pengumuman.'); }
    });
  };

  const selectedTargetLabel = formTarget === 'semua'
    ? 'Semua Mahasiswa'
    : `Kelas ${kelasList.find((k) => k.id === formTarget)?.nama ?? formTarget}`;

  const renderCard = ({ item }: { item: Pengumuman }) => (
    <View style={styles.card}>
      {/* Stripe kiri */}
      <View style={styles.cardStripe} />
      <View style={styles.cardBody}>
        <Text style={styles.cardJudul} numberOfLines={2}>{item.judul}</Text>
        <Text style={styles.cardTanggal}>{formatDate(item.tanggal)}</Text>
        <Text style={styles.cardIsi} numberOfLines={3}>{item.isi}</Text>
        <View style={styles.cardFooter}>
          <View style={styles.targetBadge}>
            <Ionicons name="people-outline" size={12} color={PRIMARY} />
            <Text style={styles.targetBadgeText}>{getTargetLabel(item)}</Text>
          </View>
          <View style={styles.cardActions}>
            <TouchableOpacity style={styles.editBtn} onPress={() => openEditModal(item)}>
              <Ionicons name="pencil-outline" size={14} color="#334155" />
              <Text style={styles.editBtnText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.delBtn} onPress={() => handleDelete(item)}>
              <Ionicons name="trash-outline" size={14} color="#EF4444" />
              <Text style={styles.delBtnText}>Hapus</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <View style={outerContainerStyle as any}>
      <View style={[innerContainerStyle as any, { flex: 1 }]}>

        <AdminScreenHeader
          title="Pengumuman"
          subtitle={`${pengumumanList.length} pengumuman terkirim`}
          onBack={() => navigation?.goBack?.()}
        />

        {/* List */}
        <FlatList
          data={pengumumanList}
          keyExtractor={(item) => item.id}
          renderItem={renderCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="megaphone-outline" size={48} color="#CBD5E1" />
              <Text style={styles.emptyText}>Belum ada pengumuman</Text>
            </View>
          }
        />

        {/* FAB */}
        <TouchableOpacity style={styles.fab} onPress={openCreateModal} activeOpacity={0.8}>
          <Ionicons name="add" size={26} color="#FFF" />
        </TouchableOpacity>

        {/* Modal Buat/Edit */}
        <Modal visible={modalVisible} animationType="slide" transparent>
          <KeyboardAvoidingView
            style={styles.modalOverlay}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }} keyboardShouldPersistTaps="handled">
              <View style={styles.modalContent}>
                <View style={styles.modalHandle} />
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>{editId ? 'Edit Pengumuman' : 'Buat Pengumuman'}</Text>
                  <TouchableOpacity onPress={() => setModalVisible(false)}>
                    <Ionicons name="close" size={24} color="#64748B" />
                  </TouchableOpacity>
                </View>

                {/* Judul */}
                <Text style={styles.fieldLabel}>Judul Pengumuman</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan judul pengumuman"
                  placeholderTextColor="#94A3B8"
                  value={formJudul}
                  onChangeText={setFormJudul}
                />

                {/* Isi */}
                <Text style={styles.fieldLabel}>Isi Pengumuman</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Tulis detail informasi..."
                  placeholderTextColor="#94A3B8"
                  value={formIsi}
                  onChangeText={setFormIsi}
                  multiline
                  numberOfLines={5}
                  textAlignVertical="top"
                />

                {/* Target Kelas */}
                <Text style={styles.fieldLabel}>Kirim Ke</Text>
                <TouchableOpacity
                  style={styles.dropdownBtn}
                  onPress={() => setTargetDropdownOpen((p) => !p)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="people-outline" size={18} color="#475569" />
                  <Text style={styles.dropdownBtnText}>{selectedTargetLabel}</Text>
                  <Ionicons name={targetDropdownOpen ? 'chevron-up' : 'chevron-down'} size={18} color="#64748B" />
                </TouchableOpacity>

                {targetDropdownOpen && (
                  <View style={styles.dropdownList}>
                    {/* Semua Mahasiswa */}
                    <TouchableOpacity
                      style={[styles.dropdownItem, formTarget === 'semua' && styles.dropdownItemOn]}
                      onPress={() => { setFormTarget('semua'); setTargetDropdownOpen(false); }}
                    >
                      <Ionicons name="people" size={16} color={formTarget === 'semua' ? PRIMARY : '#64748B'} />
                      <Text style={[styles.dropdownItemText, formTarget === 'semua' && styles.dropdownItemTextOn]}>
                        Semua Mahasiswa
                      </Text>
                      {formTarget === 'semua' && <Ionicons name="checkmark" size={16} color={PRIMARY} />}
                    </TouchableOpacity>

                    {/* Per Kelas */}
                    {kelasList.map((k) => (
                      <TouchableOpacity
                        key={k.id}
                        style={[styles.dropdownItem, formTarget === k.id && styles.dropdownItemOn]}
                        onPress={() => { setFormTarget(k.id); setTargetDropdownOpen(false); }}
                      >
                        <Ionicons name="school-outline" size={16} color={formTarget === k.id ? PRIMARY : '#64748B'} />
                        <Text style={[styles.dropdownItemText, formTarget === k.id && styles.dropdownItemTextOn]}>
                          Kelas {k.nama}
                        </Text>
                        {formTarget === k.id && <Ionicons name="checkmark" size={16} color={PRIMARY} />}
                      </TouchableOpacity>
                    ))}
                  </View>
                )}

                {/* Info */}
                <View style={styles.infoBox}>
                  <Ionicons name="information-circle-outline" size={16} color={PRIMARY} />
                  <Text style={styles.infoText}>
                    {formTarget === 'semua'
                      ? 'Pengumuman akan dikirim ke semua mahasiswa (4A, 4B, 4C, dll)'
                      : `Pengumuman hanya dikirim ke Kelas ${kelasList.find((k) => k.id === formTarget)?.nama}`
                    }
                  </Text>
                </View>

                {/* Tombol */}
                <TouchableOpacity style={styles.kirimBtn} onPress={handleKirim} activeOpacity={0.8}>
                  <Ionicons name="send-outline" size={16} color="#FFF" />
                  <Text style={styles.kirimBtnText}>
                    {editId ? 'Simpan Perubahan' : 'Kirim Pengumuman'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.batalBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.batalBtnText}>Batal</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </Modal>

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  listContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 100 },

  // Kartu pengumuman — stripe kiri sesuai referensi NotifikasiScreen
  card: {
    flexDirection: 'row', backgroundColor: '#FFF', 
    marginBottom: 12, overflow: 'hidden',
    borderWidth: 1, borderColor: '#E2E8F0',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  cardStripe: { width: 4, backgroundColor: PRIMARY },
  cardBody: { flex: 1, padding: 14 },
  cardJudul: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginBottom: 3 },
  cardTanggal: { fontSize: 11, color: '#94A3B8', marginBottom: 8 },
  cardIsi: { fontSize: 13, color: '#475569', lineHeight: 20, marginBottom: 10 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  targetBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
  },
  targetBadgeText: { fontSize: 11, fontWeight: '700', color: PRIMARY },
  cardActions: { flexDirection: 'row', gap: 8 },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F1F5F9', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  editBtnText: { fontSize: 12, fontWeight: '600', color: '#334155' },
  delBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FEF2F2', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  delBtnText: { fontSize: 12, fontWeight: '600', color: '#EF4444' },

  emptyBox: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 14, color: '#94A3B8', marginTop: 12 },

  fab: {
    position: 'absolute', right: 20, bottom: 24,
    width: 54, height: 54, borderRadius: 27,
    backgroundColor: PRIMARY, justifyContent: 'center', alignItems: 'center',
    shadowColor: PRIMARY, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingTop: 16, paddingBottom: Platform.OS === 'ios' ? 44 : 24,
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: 16 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 8, marginTop: 12 },
  input: {
    backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0',
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#0F172A',
  },
  textArea: { minHeight: 100, paddingTop: 12 },

  // Dropdown target
  dropdownBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0',
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
  },
  dropdownBtnText: { flex: 1, fontSize: 14, color: '#0F172A', fontWeight: '500' },
  dropdownList: {
    backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E2E8F0',
    borderRadius: 10, marginTop: 6, overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  dropdownItemOn: { backgroundColor: '#F0FDF4' },
  dropdownItemText: { flex: 1, fontSize: 14, color: '#475569' },
  dropdownItemTextOn: { color: PRIMARY, fontWeight: '600' },

  infoBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: '#ECFDF5', borderRadius: 10, padding: 12,
    marginTop: 14, borderWidth: 1, borderColor: '#A7F3D0',
  },
  infoText: { flex: 1, fontSize: 12, color: '#065F46', lineHeight: 18 },

  kirimBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: PRIMARY, borderRadius: 12, paddingVertical: 14, marginTop: 20,
  },
  kirimBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  batalBtn: { paddingVertical: 12, alignItems: 'center' },
  batalBtnText: { color: '#64748B', fontSize: 14, fontWeight: '600' },
});

export default PengumumanScreen;

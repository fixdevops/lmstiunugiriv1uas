import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Modal, TextInput, Alert, Platform, KeyboardAvoidingView, ScrollView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AdminScreenHeader from '../../components/AdminScreenHeader';
import {
  fetchJadwal, fetchKelas, fetchMatkul, fetchProfilesByRole,
  createJadwal, updateJadwal, deleteJadwal,
} from '../../services/lmsApi';
import { confirmDelete } from '../../utils/alertUtils';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import type { Jadwal, Kelas, Matkul, User } from '../../types';

const HARI_OPTIONS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

// Slot jam kuliah standar (sesuai gambar)
const JAM_SLOTS = [
  '08:00', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '13:00', '13:30',
  '14:00', '14:30', '15:00',
];

const ManajemenJadwalScreen = ({ navigation }: any) => {
  const [jadwalList, setJadwalList] = useState<Jadwal[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [matkulList, setMatkulList] = useState<Matkul[]>([]);
  const [dosenList, setDosenList] = useState<User[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [filterKelas, setFilterKelas] = useState<string>('all');
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [form, setForm] = useState({
    matkul_id: '', dosen_id: '', kelas_id: '', hari: 'Senin',
    jam_mulai: '08:00', jam_selesai: '10:00', ruangan: '',
  });
  const [isMatkulDropdownOpen, setIsMatkulDropdownOpen] = useState(false);
  const [isDosenDropdownOpen, setIsDosenDropdownOpen] = useState(false);
  const [isKelasDropdownOpen, setIsKelasDropdownOpen] = useState(false);

  const loadData = React.useCallback(async () => {
    try {
      const [jadwal, kelas, matkul, dosen] = await Promise.all([
        fetchJadwal(),
        fetchKelas(),
        fetchMatkul(),
        fetchProfilesByRole('dosen'),
      ]);
      setJadwalList(jadwal);
      setKelasList(kelas);
      setMatkulList(matkul);
      setDosenList(dosen);
      // Set default filter ke kelas pertama jika belum dipilih
      if (filterKelas === 'all' && kelas.length > 0) {
        setFilterKelas(kelas[0].id);
      }
    } catch {
      Alert.alert('Error', 'Gagal memuat jadwal.');
    }
  }, []);

  useFocusEffect(React.useCallback(() => { loadData(); }, [loadData]));
  useRealtimeRefresh(['jadwal', 'kelas', 'matkul', 'profiles'], loadData);

  const getMatkul = (id: string) => matkulList.find((m) => m.id === id);
  const getKelas = (id: string) => kelasList.find((k) => k.id === id);
  const getDosen = (id: string) => dosenList.find((d) => d.id === id);

  // Jadwal yang difilter berdasarkan kelas yang dipilih
  const filteredJadwal = filterKelas === 'all'
    ? jadwalList
    : jadwalList.filter((j) => j.kelas_id === filterKelas);

  // Kelompokkan per hari
  const jadwalByHari = HARI_OPTIONS
    .map((hari) => ({
      hari,
      items: filteredJadwal
        .filter((j) => j.hari === hari)
        .sort((a, b) => a.jam_mulai.localeCompare(b.jam_mulai)),
    }))
    .filter((g) => g.items.length > 0);

  const openModal = (j?: Jadwal) => {
    if (j) {
      setCurrentId(j.id);
      setForm({
        matkul_id: j.matkul_id, dosen_id: j.dosen_id, kelas_id: j.kelas_id,
        hari: j.hari, jam_mulai: j.jam_mulai, jam_selesai: j.jam_selesai, ruangan: j.ruangan,
      });
    } else {
      setCurrentId(null);
      setForm({
        matkul_id: matkulList[0]?.id ?? '',
        dosen_id: dosenList[0]?.id ?? '',
        kelas_id: filterKelas !== 'all' ? filterKelas : (kelasList[0]?.id ?? ''),
        hari: 'Senin',
        jam_mulai: '08:00',
        jam_selesai: '10:00',
        ruangan: '',
      });
    }
    setIsMatkulDropdownOpen(false);
    setIsDosenDropdownOpen(false);
    setIsKelasDropdownOpen(false);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.matkul_id || !form.dosen_id || !form.kelas_id || !form.ruangan.trim()) {
      Alert.alert('Error', 'Lengkapi semua field jadwal.');
      return;
    }
    const payload = {
      matkul_id: form.matkul_id,
      dosen_id: form.dosen_id,
      kelas_id: form.kelas_id,
      hari: form.hari,
      jam_mulai: form.jam_mulai,
      jam_selesai: form.jam_selesai,
      ruangan: form.ruangan.trim(),
    };
    try {
      if (currentId) await updateJadwal(currentId, payload);
      else await createJadwal(payload);
      await loadData();
      setModalVisible(false);
      Alert.alert('Sukses', currentId ? 'Jadwal diperbarui.' : 'Jadwal ditambahkan.');
    } catch {
      Alert.alert('Error', 'Gagal menyimpan jadwal.');
    }
  };

  const handleDelete = (id: string) => {
    confirmDelete('Hapus Jadwal', 'Yakin hapus jadwal ini?', async () => {
      try {
        await deleteJadwal(id);
        await loadData();
      } catch {
        Alert.alert('Error', 'Gagal menghapus jadwal.');
      }
    });
  };

  const ChipRow = ({
    label, options, value, onSelect,
  }: {
    label: string;
    options: { id: string; label: string }[];
    value: string;
    onSelect: (id: string) => void;
  }) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {options.map((o) => (
          <TouchableOpacity
            key={o.id}
            style={[styles.chip, value === o.id && styles.chipOn]}
            onPress={() => onSelect(o.id)}
          >
            <Text style={[styles.chipText, value === o.id && styles.chipTextOn]}>
              {o.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const selectedKelasName = filterKelas === 'all'
    ? 'Semua Kelas'
    : `Kelas ${getKelas(filterKelas)?.nama ?? ''}`;

  return (
    <View style={styles.container}>
      {/* Header */}
      <AdminScreenHeader
        title="Jadwal Kuliah"
        subtitle={`${selectedKelasName} · ${filteredJadwal.length} sesi`}
        onBack={() => navigation.goBack()}
        right={
          <TouchableOpacity
            style={styles.viewToggle}
            onPress={() => setViewMode(viewMode === 'list' ? 'grid' : 'list')}
          >
            <Ionicons name={viewMode === 'list' ? 'grid-outline' : 'list-outline'} size={20} color="#FFF" />
          </TouchableOpacity>
        }
      />

      {/* Filter Kelas */}
      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          <TouchableOpacity
            style={[styles.filterChip, filterKelas === 'all' && styles.filterChipOn]}
            onPress={() => setFilterKelas('all')}
          >
            <Text style={[styles.filterChipText, filterKelas === 'all' && styles.filterChipTextOn]}>
              Semua
            </Text>
          </TouchableOpacity>
          {kelasList.map((k) => (
            <TouchableOpacity
              key={k.id}
              style={[styles.filterChip, filterKelas === k.id && styles.filterChipOn]}
              onPress={() => setFilterKelas(k.id)}
            >
              <Text style={[styles.filterChipText, filterKelas === k.id && styles.filterChipTextOn]}>
                {k.nama}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Konten Jadwal */}
      <ScrollView contentContainerStyle={styles.content}>
        {jadwalByHari.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="calendar-outline" size={40} color="#CBD5E1" />
            <Text style={styles.emptyText}>Belum ada jadwal</Text>
            <Text style={styles.emptySubText}>Tekan tombol + untuk menambah jadwal</Text>
          </View>
        ) : viewMode === 'list' ? (
          // ── LIST VIEW ──────────────────────────────────────────────────
          jadwalByHari.map((group) => (
            <View key={group.hari} style={styles.daySection}>
              {/* Label Hari */}
              <View style={styles.dayHeader}>
                <View style={styles.dayDot} />
                <Text style={styles.dayTitle}>{group.hari}</Text>
                <Text style={styles.dayCount}>{group.items.length} sesi</Text>
              </View>

              {/* Kartu Jadwal per Hari */}
              {group.items.map((jadwal) => {
                const matkul = getMatkul(jadwal.matkul_id);
                const kelas = getKelas(jadwal.kelas_id);
                const dosen = getDosen(jadwal.dosen_id);
                return (
                  <View key={jadwal.id} style={styles.card}>
                    {/* Stripe kiri warna */}
                    <View style={styles.cardStripe} />
                    <View style={styles.cardBody}>
                      {/* Baris atas: nama matkul + badge kelas */}
                      <View style={styles.cardTopRow}>
                        <Text style={styles.matkulName} numberOfLines={1}>
                          {matkul?.nama ?? '-'}
                        </Text>
                        <View style={styles.kelasBadge}>
                          <Text style={styles.kelasBadgeText}>
                            {kelas?.nama ?? '-'}
                          </Text>
                        </View>
                      </View>

                      {/* Info baris */}
                      <View style={styles.infoRow}>
                        <Ionicons name="person-outline" size={13} color="#64748B" />
                        <Text style={styles.infoText}>{dosen?.name ?? '-'}</Text>
                      </View>
                      <View style={styles.infoRow}>
                        <Ionicons name="time-outline" size={13} color="#64748B" />
                        <Text style={styles.infoText}>
                          {jadwal.jam_mulai} – {jadwal.jam_selesai}
                        </Text>
                        <View style={styles.dot} />
                        <Ionicons name="location-outline" size={13} color="#64748B" />
                        <Text style={styles.infoText}>{jadwal.ruangan}</Text>
                      </View>

                      {/* Aksi */}
                      <View style={styles.cardActions}>
                        <TouchableOpacity
                          style={styles.editBtn}
                          onPress={() => openModal(jadwal)}
                        >
                          <Ionicons name="pencil-outline" size={14} color="#334155" />
                          <Text style={styles.editText}>Edit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.delBtn}
                          onPress={() => handleDelete(jadwal.id)}
                        >
                          <Ionicons name="trash-outline" size={14} color="#EF4444" />
                          <Text style={styles.delText}>Hapus</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          ))
        ) : (
          // ── GRID VIEW ──────────────────────────────────────────────────
          jadwalByHari.map((group) => (
            <View key={group.hari} style={styles.daySection}>
              <View style={styles.dayHeader}>
                <View style={styles.dayDot} />
                <Text style={styles.dayTitle}>{group.hari}</Text>
                <Text style={styles.dayCount}>{group.items.length} sesi</Text>
              </View>
              <View style={styles.gridRow}>
                {group.items.map((jadwal) => {
                  const matkul = getMatkul(jadwal.matkul_id);
                  const kelas = getKelas(jadwal.kelas_id);
                  const dosen = getDosen(jadwal.dosen_id);
                  return (
                    <View key={jadwal.id} style={styles.gridCard}>
                      <View style={styles.gridCardTop}>
                        <View style={styles.kelasBadge}>
                          <Text style={styles.kelasBadgeText}>{kelas?.nama ?? '-'}</Text>
                        </View>
                        <Text style={styles.gridJam}>{jadwal.jam_mulai}–{jadwal.jam_selesai}</Text>
                      </View>
                      <Text style={styles.gridMatkul} numberOfLines={2}>{matkul?.nama ?? '-'}</Text>
                      <Text style={styles.gridDosen} numberOfLines={1}>{dosen?.name ?? '-'}</Text>
                      <Text style={styles.gridRuangan}>{jadwal.ruangan}</Text>
                      <View style={styles.gridActions}>
                        <TouchableOpacity style={styles.gridEditBtn} onPress={() => openModal(jadwal)}>
                          <Ionicons name="pencil-outline" size={13} color="#334155" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.gridDelBtn} onPress={() => handleDelete(jadwal.id)}>
                          <Ionicons name="trash-outline" size={13} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* FAB Tambah */}
      <TouchableOpacity style={styles.fab} onPress={() => openModal()}>
        <Ionicons name="add" size={26} color="#FFF" />
      </TouchableOpacity>

      {/* Modal Tambah/Edit */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.overlay}>
          <ScrollView contentContainerStyle={styles.modalScroll}>
            <View style={styles.modal}>
              <View style={styles.modalHandle} />
              <Text style={styles.modalTitle}>
                {currentId ? 'Edit Jadwal' : 'Tambah Jadwal Baru'}
              </Text>
              <Text style={styles.modalSubtitle}>
                Pilih mata kuliah, dosen, kelas, hari, dan jam
              </Text>

              {/* Mata Kuliah Dropdown */}
              <View style={styles.field}>
                <Text style={styles.label}>Mata Kuliah</Text>
                <TouchableOpacity
                  style={styles.dropdownSelector}
                  onPress={() => {
                    setIsMatkulDropdownOpen(!isMatkulDropdownOpen);
                    setIsDosenDropdownOpen(false);
                    setIsKelasDropdownOpen(false);
                  }}
                >
                  <Text style={styles.dropdownSelectorText}>
                    {form.matkul_id ? getMatkul(form.matkul_id)?.nama : 'Pilih Mata Kuliah...'}
                  </Text>
                  <Ionicons name={isMatkulDropdownOpen ? 'chevron-up' : 'chevron-down'} size={20} color="#64748B" />
                </TouchableOpacity>
                {isMatkulDropdownOpen && (
                  <View style={styles.dropdownListContainer}>
                    <ScrollView style={styles.dropdownScroll} nestedScrollEnabled>
                      {matkulList.map((m) => (
                        <TouchableOpacity
                          key={m.id}
                          style={styles.dropdownItem}
                          onPress={() => {
                            setForm((p) => ({ ...p, matkul_id: m.id }));
                            setIsMatkulDropdownOpen(false);
                          }}
                        >
                          <Text style={[styles.dropdownItemText, form.matkul_id === m.id && styles.dropdownItemTextActive]}>
                            {m.nama} ({m.kode})
                          </Text>
                          {form.matkul_id === m.id && <Ionicons name="checkmark" size={20} color="#10B981" />}
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>

              {/* Dosen Pengampu Dropdown */}
              <View style={styles.field}>
                <Text style={styles.label}>Dosen Pengampu</Text>
                <TouchableOpacity
                  style={styles.dropdownSelector}
                  onPress={() => {
                    setIsDosenDropdownOpen(!isDosenDropdownOpen);
                    setIsMatkulDropdownOpen(false);
                    setIsKelasDropdownOpen(false);
                  }}
                >
                  <Text style={styles.dropdownSelectorText}>
                    {form.dosen_id ? getDosen(form.dosen_id)?.name : 'Pilih Dosen...'}
                  </Text>
                  <Ionicons name={isDosenDropdownOpen ? 'chevron-up' : 'chevron-down'} size={20} color="#64748B" />
                </TouchableOpacity>
                {isDosenDropdownOpen && (
                  <View style={styles.dropdownListContainer}>
                    <ScrollView style={styles.dropdownScroll} nestedScrollEnabled>
                      {dosenList.map((d) => (
                        <TouchableOpacity
                          key={d.id}
                          style={styles.dropdownItem}
                          onPress={() => {
                            setForm((p) => ({ ...p, dosen_id: d.id }));
                            setIsDosenDropdownOpen(false);
                          }}
                        >
                          <Text style={[styles.dropdownItemText, form.dosen_id === d.id && styles.dropdownItemTextActive]}>
                            {d.name}
                          </Text>
                          {form.dosen_id === d.id && <Ionicons name="checkmark" size={20} color="#10B981" />}
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>

              {/* Kelas Dropdown */}
              <View style={styles.field}>
                <Text style={styles.label}>Kelas</Text>
                <TouchableOpacity
                  style={styles.dropdownSelector}
                  onPress={() => {
                    setIsKelasDropdownOpen(!isKelasDropdownOpen);
                    setIsMatkulDropdownOpen(false);
                    setIsDosenDropdownOpen(false);
                  }}
                >
                  <Text style={styles.dropdownSelectorText}>
                    {form.kelas_id ? `Kelas ${getKelas(form.kelas_id)?.nama}` : 'Pilih Kelas...'}
                  </Text>
                  <Ionicons name={isKelasDropdownOpen ? 'chevron-up' : 'chevron-down'} size={20} color="#64748B" />
                </TouchableOpacity>
                {isKelasDropdownOpen && (
                  <View style={styles.dropdownListContainer}>
                    <ScrollView style={styles.dropdownScroll} nestedScrollEnabled>
                      {kelasList.map((k) => (
                        <TouchableOpacity
                          key={k.id}
                          style={styles.dropdownItem}
                          onPress={() => {
                            setForm((p) => ({ ...p, kelas_id: k.id }));
                            setIsKelasDropdownOpen(false);
                          }}
                        >
                          <Text style={[styles.dropdownItemText, form.kelas_id === k.id && styles.dropdownItemTextActive]}>
                            Kelas {k.nama}
                          </Text>
                          {form.kelas_id === k.id && <Ionicons name="checkmark" size={20} color="#10B981" />}
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>
                )}
              </View>

              <ChipRow
                label="Hari"
                options={HARI_OPTIONS.map((h) => ({ id: h, label: h }))}
                value={form.hari}
                onSelect={(id) => setForm((p) => ({ ...p, hari: id }))}
              />

              {/* Jam Mulai */}
              <View style={styles.field}>
                <Text style={styles.label}>Jam Mulai</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {JAM_SLOTS.map((jam) => (
                    <TouchableOpacity
                      key={jam}
                      style={[styles.chip, form.jam_mulai === jam && styles.chipOn]}
                      onPress={() => setForm((p) => ({ ...p, jam_mulai: jam }))}
                    >
                      <Text style={[styles.chipText, form.jam_mulai === jam && styles.chipTextOn]}>
                        {jam}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <TextInput
                  style={[styles.input, { marginTop: 6 }]}
                  value={form.jam_mulai}
                  onChangeText={(t) => setForm((p) => ({ ...p, jam_mulai: t }))}
                  placeholder="atau ketik manual, cth: 08:30"
                  placeholderTextColor="#94A3B8"
                />
              </View>

              {/* Jam Selesai */}
              <View style={styles.field}>
                <Text style={styles.label}>Jam Selesai</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {JAM_SLOTS.map((jam) => (
                    <TouchableOpacity
                      key={jam}
                      style={[styles.chip, form.jam_selesai === jam && styles.chipOn]}
                      onPress={() => setForm((p) => ({ ...p, jam_selesai: jam }))}
                    >
                      <Text style={[styles.chipText, form.jam_selesai === jam && styles.chipTextOn]}>
                        {jam}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <TextInput
                  style={[styles.input, { marginTop: 6 }]}
                  value={form.jam_selesai}
                  onChangeText={(t) => setForm((p) => ({ ...p, jam_selesai: t }))}
                  placeholder="atau ketik manual, cth: 10:00"
                  placeholderTextColor="#94A3B8"
                />
              </View>

              <Text style={styles.label}>Ruangan</Text>
              <TextInput
                style={styles.input}
                value={form.ruangan}
                onChangeText={(t) => setForm((p) => ({ ...p, ruangan: t }))}
                placeholder="cth: FST H6, Lab Komputer 1"
                placeholderTextColor="#94A3B8"
              />

              {/* Preview ringkasan */}
              {form.matkul_id && form.dosen_id && form.kelas_id && (
                <View style={styles.previewBox}>
                  <Text style={styles.previewLabel}>RINGKASAN</Text>
                  <Text style={styles.previewText}>
                    {getMatkul(form.matkul_id)?.nama} · Kelas {getKelas(form.kelas_id)?.nama}
                  </Text>
                  <Text style={styles.previewMeta}>
                    {getDosen(form.dosen_id)?.name} · {form.hari} {form.jam_mulai}–{form.jam_selesai} · {form.ruangan || '(ruangan belum diisi)'}
                  </Text>
                </View>
              )}

              <View style={styles.modalActions}>
                <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.cancelBtn}>
                  <Text style={styles.cancel}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                  <Ionicons name="checkmark" size={16} color="#FFF" />
                  <Text style={styles.saveText}>Simpan Jadwal</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },

  // Header
  viewToggle: {
    width: 36, height: 36, borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
  },
  // Filter bar
  filterBar: {
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderColor: '#F1F5F9',
    paddingVertical: 10,
  },
  filterScroll: { paddingHorizontal: 16, gap: 8 },
  filterChip: {
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  filterChipOn: { backgroundColor: '#10B981', borderColor: '#10B981', },
  filterChipText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  filterChipTextOn: { color: '#FFF' },

  // Content
  content: { padding: 16, paddingBottom: 100 },

  // Empty state
  emptyBox: {
    alignItems: 'center', justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: { fontSize: 16, fontWeight: '600', color: '#94A3B8', marginTop: 12 },
  emptySubText: { fontSize: 13, color: '#CBD5E1', marginTop: 4 },

  // Day section
  daySection: { marginBottom: 20 },
  dayHeader: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: 10,
  },
  dayDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: '#10B981', marginRight: 8,
  },
  dayTitle: { fontSize: 16, fontWeight: '700', color: '#10B981', flex: 1 },
  dayCount: { fontSize: 12, color: '#94A3B8', fontWeight: '500' },

  // Card jadwal
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    marginBottom: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  cardStripe: { width: 5, backgroundColor: '#10B981' },
  cardBody: { flex: 1, padding: 14 },
  cardTopRow: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 8,
  },
  matkulName: {
    fontSize: 15, fontWeight: '700', color: '#0F172A', flex: 1, marginRight: 8,
  },
  kelasBadge: {
    backgroundColor: '#ECFDF5', paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 8,
  },
  kelasBadgeText: { fontSize: 12, fontWeight: '700', color: '#10B981' },
  infoRow: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 4,
  },
  infoText: { fontSize: 13, color: '#64748B', marginLeft: 5, marginRight: 8 },
  dot: {
    width: 3, height: 3, borderRadius: 2,
    backgroundColor: '#CBD5E1', marginHorizontal: 4,
  },
  cardActions: {
    flexDirection: 'row', gap: 12, marginTop: 10,
    paddingTop: 10, borderTopWidth: 1, borderColor: '#F1F5F9',
  },
  editBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 12, paddingVertical: 6,
    backgroundColor: '#F8FAFC', borderRadius: 8,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  editText: { fontSize: 12, fontWeight: '600', color: '#334155' },
  delBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 12, paddingVertical: 6,
    backgroundColor: '#FFF5F5', borderRadius: 8,
    borderWidth: 1, borderColor: '#FEE2E2',
  },
  delText: { fontSize: 12, fontWeight: '600', color: '#EF4444' },

  // FAB
  fab: {
    position: 'absolute', right: 20, bottom: 24,
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#10B981',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },

  // Modal
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalScroll: { flexGrow: 1, justifyContent: 'flex-end' },
  modal: {
    backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingTop: 16,
  },
  modalHandle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  modalSubtitle: { fontSize: 13, color: '#64748B', marginBottom: 16 },

  // Form
  field: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 8, letterSpacing: 0.5 },
  input: {
    borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10,
    padding: 12, fontSize: 14, color: '#0F172A', backgroundColor: '#F8FAFC',
  },
  chip: {
    paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0',
    marginRight: 8, marginBottom: 4, backgroundColor: '#F8FAFC',
  },
  chipOn: { backgroundColor: '#10B981', borderColor: '#10B981' },
  chipText: { fontSize: 12, color: '#64748B', fontWeight: '500' },
  chipTextOn: { color: '#FFF', fontWeight: '700' },

  // Dropdown styles
  dropdownSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#F8FAFC',
  },
  dropdownSelectorText: { fontSize: 14, color: '#0F172A', flex: 1 },
  dropdownListContainer: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    marginTop: 8,
    maxHeight: 200,
    backgroundColor: '#FFF',
  },
  dropdownScroll: {
    maxHeight: 200,
  },
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownItemText: { fontSize: 14, color: '#475569', flex: 1 },
  dropdownItemTextActive: { fontWeight: '600', color: '#10B981' },

  // Preview
  previewBox: {
    backgroundColor: '#F0FDF4', borderRadius: 12,
    padding: 14, marginBottom: 16,
    borderWidth: 1, borderColor: '#BBF7D0',
  },
  previewLabel: {
    fontSize: 10, fontWeight: '700', color: '#16A34A',
    letterSpacing: 1, marginBottom: 4, paddingTop: 5.
  },
  previewText: { fontSize: 14, fontWeight: '700', color: '#10B981', marginBottom: 2 },
  previewMeta: { fontSize: 12, color: '#16A34A' },

  // Modal actions
  modalActions: {
    flexDirection: 'row', justifyContent: 'flex-end',
    gap: 12, marginTop: 8,
  },
  cancelBtn: { paddingHorizontal: 16, paddingVertical: 12 },
  cancel: { color: '#64748B', fontWeight: '600', fontSize: 14 },
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#10B981', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10,
  },
  saveText: { color: '#FFF', fontWeight: '700', fontSize: 14 },

  // ── Grid View ────────────────────────────────────────────────────────────
  gridRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  gridCard: {
    width: '48%',
    backgroundColor: '#FFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    overflow: 'hidden',
  },
  gridCardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  gridJam: { fontSize: 10, fontWeight: '700', color: '#10B981' },
  gridMatkul: { fontSize: 13, fontWeight: '700', color: '#0F172A', marginBottom: 4, lineHeight: 18 },
  gridDosen: { fontSize: 11, color: '#64748B', marginBottom: 2 },
  gridRuangan: { fontSize: 11, color: '#94A3B8', marginBottom: 10 },
  gridActions: { flexDirection: 'row', gap: 6 },
  gridEditBtn: {
    flex: 1, alignItems: 'center', paddingVertical: 6,
    backgroundColor: '#F8FAFC', borderRadius: 6,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  gridDelBtn: {
    flex: 1, alignItems: 'center', paddingVertical: 6,
    backgroundColor: '#FFF5F5', borderRadius: 6,
    borderWidth: 1, borderColor: '#FEE2E2',
  },
});

export default ManajemenJadwalScreen;

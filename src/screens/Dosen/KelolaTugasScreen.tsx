import React, { useCallback, useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, TextInput,
  Platform, KeyboardAvoidingView, ScrollView, ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSupabase } from '../../context/SupabaseContext';
import { fetchMatkul, fetchKelas, fetchTugas, createTugas, updateTugas, deleteTugas, fetchPengumpulanByTugasIds } from '../../services/lmsApi';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import type { Matkul, Kelas, Tugas } from '../../types';
import DateTimePickerWrapper from '../../components/DateTimePickerWrapper';
import AdminScreenHeader from '../../components/AdminScreenHeader';
import {
  formatTenggatWaktu,
  parseTenggatWaktu,
  toTenggatIso,
} from '../../utils/tenggatWaktu';

// ── Helpers ──────────────────────────────────────────────────────────────────
const pad = (n: number) => n.toString().padStart(2, '0');

const formatDateDisplay = (date: Date): string => {
  const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
};

const formatTimeDisplay = (date: Date): string =>
  `${pad(date.getHours())}:${pad(date.getMinutes())} WIB`;

// ── Component ─────────────────────────────────────────────────────────────────
const KelolaTugasScreen = ({ navigation }: any) => {
  const { user } = useSupabase();

  const [matkulList, setMatkulList] = useState<Matkul[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [tugasList, setTugasList] = useState<Tugas[]>([]);
  const [loading, setLoading] = useState(true);
  // Map tugasId -> jumlah pengumpulan
  const [pengumpulanCount, setPengumpulanCount] = useState<Record<string, number>>({});

  // Form State
  const [modalVisible, setModalVisible] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [formMatkul, setFormMatkul] = useState<string | null>(null);
  const [formKelasIds, setFormKelasIds] = useState<string[]>([]); // ← multi-select
  const [formJudul, setFormJudul] = useState('');
  const [formDeskripsi, setFormDeskripsi] = useState('');
  const [formTenggatDate, setFormTenggatDate] = useState<Date>(new Date());

  // Dropdown visibility
  const [ddMatkulOpen, setDdMatkulOpen] = useState(false);
  const [ddKelasOpen, setDdKelasOpen] = useState(false);

  // DateTimePicker visibility
  const [showPicker, setShowPicker] = useState<false | 'date' | 'time'>(false);

  // Custom Alert States
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ title: '', message: '' });
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({ title: '', message: '', onConfirm: () => {} });

  const showAlert = (title: string, message: string) => {
    setAlertConfig({ title, message });
    setAlertVisible(true);
  };

  const showConfirm = (title: string, message: string, onConfirm: () => void) => {
    setConfirmConfig({ title, message, onConfirm });
    setConfirmVisible(true);
  };

  // ── Load Data ─────────────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [allMatkul, allKelas, tugas] = await Promise.all([
        fetchMatkul(),
        fetchKelas(),
        fetchTugas(),
      ]);
      const filteredMatkul = user.matkul_ids?.length
        ? allMatkul.filter((m) => user.matkul_ids!.includes(m.id))
        : allMatkul;
      const filteredKelas = user.kelas_ids?.length
        ? allKelas.filter((k) => user.kelas_ids!.includes(k.id))
        : allKelas;

      setMatkulList(filteredMatkul);
      setKelasList(filteredKelas);
      setTugasList(tugas);

      // Hitung jumlah pengumpulan per tugas
      if (tugas.length > 0) {
        const pengumpulan = await fetchPengumpulanByTugasIds(tugas.map((t) => t.id));
        const countMap: Record<string, number> = {};
        tugas.forEach((t) => { countMap[t.id] = 0; });
        pengumpulan.forEach((p) => {
          if (countMap[p.tugas_id] !== undefined) countMap[p.tugas_id]++;
        });
        setPengumpulanCount(countMap);
      }
    } catch {
      showAlert('Error', 'Gagal memuat data tugas.');
    } finally {
      setLoading(false);
    }
  }, [user?.id, user?.matkul_ids, user?.kelas_ids]);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));
  useRealtimeRefresh(['tugas'], loadData, !!user?.id);

  // ── Reset Form ─────────────────────────────────────────────────────────────
  const resetForm = () => {
    setEditId(null);
    setFormMatkul(matkulList[0]?.id ?? null);
    setFormKelasIds([]);
    setFormJudul('');
    setFormDeskripsi('');
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 7);
    tomorrow.setHours(23, 59, 0, 0);
    setFormTenggatDate(tomorrow);
    setDdMatkulOpen(false);
    setDdKelasOpen(false);
    setShowPicker(false);
  };

  const openModal = (tugas?: Tugas) => {
    if (tugas) {
      setEditId(tugas.id);
      setFormMatkul(tugas.matkul_id);
      setFormKelasIds([tugas.kelas_id]);
      setFormJudul(tugas.judul);
      setFormDeskripsi(tugas.deskripsi);
      setFormTenggatDate(parseTenggatWaktu(tugas.tenggat_waktu));
    } else {
      resetForm();
    }
    setDdMatkulOpen(false);
    setDdKelasOpen(false);
    setShowPicker(false);
    setModalVisible(true);
  };

  // ── Toggle Kelas Multi-Select ──────────────────────────────────────────────
  const toggleKelas = (id: string) => {
    setFormKelasIds(prev =>
      prev.includes(id) ? prev.filter(k => k !== id) : [...prev, id]
    );
  };

  // ── DateTimePicker Handler (native only) ──────────────────────────────────
  const onPickerChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      if (event.type === 'set' && selectedDate) {
        setFormTenggatDate(selectedDate);
        if (showPicker === 'date') {
          setShowPicker('time');
        } else {
          setShowPicker(false);
        }
      } else {
        setShowPicker(false);
      }
    } else {
      // iOS: update langsung (inline)
      if (selectedDate) setFormTenggatDate(selectedDate);
    }
  };

  // ── Web: handler untuk input date/time HTML ────────────────────────────────
  const handleWebDateChange = (e: any) => {
    const val = e.target.value; // format: YYYY-MM-DD
    if (!val) return;
    const [year, month, day] = val.split('-').map(Number);
    const updated = new Date(formTenggatDate);
    updated.setFullYear(year, month - 1, day);
    setFormTenggatDate(updated);
  };

  const handleWebTimeChange = (e: any) => {
    const val = e.target.value; // format: HH:MM
    if (!val) return;
    const [hours, minutes] = val.split(':').map(Number);
    const updated = new Date(formTenggatDate);
    updated.setHours(hours, minutes, 0, 0);
    setFormTenggatDate(updated);
  };

  // Format untuk value input HTML
  const webDateValue = `${formTenggatDate.getFullYear()}-${pad(formTenggatDate.getMonth() + 1)}-${pad(formTenggatDate.getDate())}`;
  const webTimeValue = `${pad(formTenggatDate.getHours())}:${pad(formTenggatDate.getMinutes())}`;

  // ── Simpan ─────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!formMatkul || formKelasIds.length === 0) {
      showAlert('Peringatan', 'Pilih Mata Kuliah dan minimal satu Kelas tujuan.');
      return;
    }
    if (!formJudul.trim() || !formDeskripsi.trim()) {
      showAlert('Peringatan', 'Lengkapi judul dan deskripsi tugas.');
      return;
    }
    try {
      const tenggatStr = toTenggatIso(formTenggatDate);
      if (editId) {
        // Mode edit: update satu tugas
        await updateTugas(editId, {
          matkul_id: formMatkul,
          kelas_id: formKelasIds[0],
          judul: formJudul.trim(),
          deskripsi: formDeskripsi.trim(),
          tenggat_waktu: tenggatStr,
        });
      } else {
        // Mode buat baru: buat tugas untuk setiap kelas yang dipilih
        await Promise.all(
          formKelasIds.map((kelasId) =>
            createTugas({
              matkul_id: formMatkul!,
              kelas_id: kelasId,
              judul: formJudul.trim(),
              deskripsi: formDeskripsi.trim(),
              tenggat_waktu: tenggatStr,
            })
          )
        );
      }
      await loadData();
      setModalVisible(false);
      showAlert(
        'Berhasil ✅',
        editId
          ? 'Tugas berhasil diperbarui.'
          : `Tugas berhasil dikirim ke ${formKelasIds.length} kelas!`
      );
    } catch (e: any) {
      showAlert('Error', e?.message ?? 'Gagal menyimpan tugas.');
    }
  };

  // ── Hapus ─────────────────────────────────────────────────────────────────
  const handleDelete = (id: string, judul: string) => {
    showConfirm('Hapus Tugas', `Yakin ingin menghapus tugas "${judul}"?`, async () => {
      try {
        await deleteTugas(id);
        await loadData();
      } catch {
        showAlert('Error', 'Gagal menghapus tugas.');
      }
    });
  };

  const getMatkulName = (id: string) => matkulList.find((m) => m.id === id)?.nama ?? '-';
  const getKelasName = (id: string) => kelasList.find((k) => k.id === id)?.nama ?? id;

  // Tab kelas aktif — default ke kelas pertama
  const [selectedKelasTab, setSelectedKelasTab] = useState<string | null>(null);
  useEffect(() => {
    if (kelasList.length > 0 && !selectedKelasTab) {
      setSelectedKelasTab(kelasList[0].id);
    }
  }, [kelasList]);

  // Tugas yang tampil sesuai tab aktif
  const tugasFiltered = selectedKelasTab
    ? tugasList.filter((t) => t.kelas_id === selectedKelasTab)
    : tugasList;

  return (
    <View style={styles.container}>
      {/* Header */}
      <AdminScreenHeader
        title="Kelola Tugas"
        subtitle={`${tugasFiltered.length} tugas`}
      />

      {/* Tab bar kelas */}
      {kelasList.length > 1 && (
        <View style={styles.tabBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabBarContent}>
            {kelasList.map((k) => {
              const active = selectedKelasTab === k.id;
              const count = tugasList.filter((t) => t.kelas_id === k.id).length;
              return (
                <TouchableOpacity
                  key={k.id}
                  style={[styles.tabBtn, active && styles.tabBtnActive]}
                  onPress={() => setSelectedKelasTab(k.id)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.tabBtnText, active && styles.tabBtnTextActive]}>
                    {k.nama}
                  </Text>
                  {count > 0 && (
                    <View style={[styles.tabCountBadge, active && styles.tabCountBadgeActive]}>
                      <Text style={[styles.tabCountText, active && styles.tabCountTextActive]}>{count}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* List */}
      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} size="large" color="#064E3B" />
      ) : (
        <FlatList
          data={tugasFiltered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardBadgeRow}>
                <View style={styles.matkulBadge}>
                  <Ionicons name="book-outline" size={11} color="#064E3B" />
                  <Text style={styles.matkulBadgeText}>{getMatkulName(item.matkul_id)}</Text>
                </View>
                <View style={[styles.pengumpulanBadge, (pengumpulanCount[item.id] ?? 0) > 0 && styles.pengumpulanBadgeActive]}>
                  <Ionicons name="cloud-upload-outline" size={11} color={(pengumpulanCount[item.id] ?? 0) > 0 ? '#7C3AED' : '#94A3B8'} />
                  <Text style={[(pengumpulanCount[item.id] ?? 0) > 0 ? styles.pengumpulanBadgeTextActive : styles.pengumpulanBadgeText]}>
                    {pengumpulanCount[item.id] ?? 0} kumpul
                  </Text>
                </View>
              </View>
              <Text style={styles.cardTitle}>{item.judul}</Text>
              <Text style={styles.cardDesc} numberOfLines={2}>{item.deskripsi}</Text>
              <View style={styles.deadlineRow}>
                <Ionicons name="calendar-outline" size={13} color="#EF4444" />
                <Text style={styles.deadlineText}>
                  Tenggat: {formatTenggatWaktu(item.tenggat_waktu)}
                </Text>
              </View>
              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={styles.lihatBtn}
                  onPress={() => navigation.navigate('PenilaianDosenStack', {
                    initialTab: 'pengumpulan',
                    filterKelasId: item.kelas_id,
                    filterTugasId: item.id,
                  })}
                >
                  <Ionicons name="eye-outline" size={14} color="#7C3AED" />
                  <Text style={styles.lihatBtnText}>
                    Pengumpulan {(pengumpulanCount[item.id] ?? 0) > 0 ? `(${pengumpulanCount[item.id]})` : ''}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.editBtn} onPress={() => openModal(item)}>
                  <Ionicons name="create-outline" size={14} color="#334155" />
                  <Text style={styles.editBtnText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.hapusBtn} onPress={() => handleDelete(item.id, item.judul)}>
                  <Ionicons name="trash-outline" size={14} color="#EF4444" />
                  <Text style={styles.hapusBtnText}>Hapus</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
              <Text style={styles.emptyText}>Belum ada tugas</Text>
              <Text style={styles.emptyHint}>Tap + untuk membuat tugas baru</Text>
            </View>
          }
        />
      )}

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => openModal()} activeOpacity={0.8}>
        <Ionicons name="add" size={26} color="#FFF" />
      </TouchableOpacity>

      {/* ── Modal Buat/Edit Tugas ──────────────────────────────────────────── */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20} style={styles.overlay}>
          <View style={styles.modalBox}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editId ? 'Edit Tugas' : 'Buat Tugas Baru'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 24 }}
              keyboardShouldPersistTaps="handled"
            >

              {/* ── Mata Kuliah Dropdown ─────────────────────────────────── */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>MATA KULIAH</Text>
                <TouchableOpacity
                  style={[styles.ddBtn, ddMatkulOpen && styles.ddBtnActive]}
                  onPress={() => { setDdMatkulOpen(p => !p); setDdKelasOpen(false); setShowPicker(false); }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="book-outline" size={16} color="#475569" style={{ marginRight: 8 }} />
                  <Text style={styles.ddBtnText}>
                    {formMatkul ? getMatkulName(formMatkul) : 'Pilih Mata Kuliah...'}
                  </Text>
                  <Ionicons name={ddMatkulOpen ? 'chevron-up' : 'chevron-down'} size={16} color="#475569" />
                </TouchableOpacity>
                {ddMatkulOpen && (
                  <View style={styles.ddList}>
                    {matkulList.length === 0 ? (
                      <Text style={styles.ddEmpty}>Belum ada mata kuliah yang diampu.</Text>
                    ) : matkulList.map((mk) => {
                      const sel = formMatkul === mk.id;
                      return (
                        <TouchableOpacity
                          key={mk.id}
                          style={[styles.ddItem, sel && styles.ddItemSel]}
                          onPress={() => { setFormMatkul(mk.id); setDdMatkulOpen(false); }}
                        >
                          <Text style={[styles.ddItemText, sel && styles.ddItemTextSel]}>{mk.nama}</Text>
                          {sel && <Ionicons name="checkmark" size={16} color="#064E3B" />}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>

              {/* ── Kelas Tujuan Multi-Select ────────────────────────────── */}
              <View style={styles.inputGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.label}>KELAS TUJUAN</Text>
                  {formKelasIds.length > 0 && (
                    <View style={styles.countBadge}>
                      <Text style={styles.countBadgeText}>{formKelasIds.length} dipilih</Text>
                    </View>
                  )}
                </View>

                <TouchableOpacity
                  style={[styles.ddBtn, ddKelasOpen && styles.ddBtnActive]}
                  onPress={() => { setDdKelasOpen(p => !p); setDdMatkulOpen(false); setShowPicker(false); }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="people-outline" size={16} color="#475569" style={{ marginRight: 8 }} />
                  <Text style={styles.ddBtnText}>
                    {formKelasIds.length === 0
                      ? 'Pilih Kelas (bisa lebih dari satu)...'
                      : `${formKelasIds.length} kelas dipilih`}
                  </Text>
                  <Ionicons name={ddKelasOpen ? 'chevron-up' : 'chevron-down'} size={16} color="#475569" />
                </TouchableOpacity>

                {/* Chips kelas yang dipilih */}
                {formKelasIds.length > 0 && (
                  <View style={styles.chipsRow}>
                    {formKelasIds.map(id => (
                      <View key={id} style={styles.chip}>
                        <Text style={styles.chipText}>Kelas {getKelasName(id)}</Text>
                        <TouchableOpacity onPress={() => toggleKelas(id)} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                          <Ionicons name="close-circle" size={15} color="#2563EB" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}

                {/* Dropdown list multi-select */}
                {ddKelasOpen && (
                  <View style={styles.ddList}>
                    {kelasList.length === 0 ? (
                      <Text style={styles.ddEmpty}>Belum ada kelas yang diampu.</Text>
                    ) : kelasList.map((k) => {
                      const sel = formKelasIds.includes(k.id);
                      return (
                        <TouchableOpacity
                          key={k.id}
                          style={[styles.ddItem, sel && styles.ddItemSel]}
                          onPress={() => toggleKelas(k.id)}
                        >
                          {/* Checkbox icon */}
                          <View style={[styles.checkbox, sel && styles.checkboxChecked]}>
                            {sel && <Ionicons name="checkmark" size={12} color="#FFF" />}
                          </View>
                          <Text style={[styles.ddItemText, sel && styles.ddItemTextSel, { flex: 1, marginLeft: 10 }]}>
                            Kelas {k.nama}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                    {/* Done button */}
                    <TouchableOpacity style={styles.doneBtn} onPress={() => setDdKelasOpen(false)}>
                      <Text style={styles.doneBtnText}>Selesai Pilih ({formKelasIds.length})</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              {/* ── Judul ───────────────────────────────────────────────── */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>JUDUL TUGAS</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan judul tugas..."
                  placeholderTextColor="#94A3B8"
                  value={formJudul}
                  onChangeText={setFormJudul}
                  onFocus={() => { setDdMatkulOpen(false); setDdKelasOpen(false); setShowPicker(false); }}
                />
              </View>

              {/* ── Deskripsi ────────────────────────────────────────────── */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>DESKRIPSI / INSTRUKSI</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Tuliskan instruksi tugas di sini..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  value={formDeskripsi}
                  onChangeText={setFormDeskripsi}
                  onFocus={() => { setDdMatkulOpen(false); setDdKelasOpen(false); setShowPicker(false); }}
                />
              </View>

              {/* ── Tenggat Waktu ─────────────────────────────────────────── */}
              <View style={styles.inputGroup}>
                <Text style={styles.label}>TENGGAT WAKTU</Text>

                {/* Preview tanggal & waktu */}
                <View style={styles.dateTimePreview}>
                  <Ionicons name="calendar-outline" size={18} color="#064E3B" />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.datePreviewDate}>{formatDateDisplay(formTenggatDate)}</Text>
                    <Text style={styles.datePreviewTime}>{formatTimeDisplay(formTenggatDate)}</Text>
                  </View>
                </View>

                {/* Tombol pilih tanggal & waktu */}
                <View style={styles.dateTimeRow}>
                  <TouchableOpacity
                    style={[styles.dateBtn, showPicker === 'date' && styles.dateBtnActive]}
                    onPress={() => {
                      setDdMatkulOpen(false);
                      setDdKelasOpen(false);
                      setShowPicker(showPicker === 'date' ? false : 'date');
                    }}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="calendar" size={15} color={showPicker === 'date' ? '#FFF' : '#064E3B'} />
                    <Text style={[styles.dateBtnText, showPicker === 'date' && { color: '#FFF' }]}>Pilih Tanggal</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.dateBtn, showPicker === 'time' && styles.dateBtnActive]}
                    onPress={() => {
                      setDdMatkulOpen(false);
                      setDdKelasOpen(false);
                      setShowPicker(showPicker === 'time' ? false : 'time');
                    }}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="time" size={15} color={showPicker === 'time' ? '#FFF' : '#064E3B'} />
                    <Text style={[styles.dateBtnText, showPicker === 'time' && { color: '#FFF' }]}>Pilih Waktu</Text>
                  </TouchableOpacity>
                </View>

                {/* Web: input HTML native */}
                {Platform.OS === 'web' && showPicker === 'date' && (
                  <View style={styles.webInputWrapper}>
                    <Text style={styles.webInputLabel}>Pilih Tanggal:</Text>
                    {/* @ts-ignore */}
                    <input
                      type="date"
                      value={webDateValue}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={handleWebDateChange}
                      style={{
                        width: '100%', padding: '10px 14px', fontSize: 14,
                        borderRadius: 10, border: '1.5px solid #E2E8F0',
                        backgroundColor: '#F8FAFC', color: '#0F172A',
                        outline: 'none', cursor: 'pointer',
                      }}
                    />
                  </View>
                )}
                {Platform.OS === 'web' && showPicker === 'time' && (
                  <View style={styles.webInputWrapper}>
                    <Text style={styles.webInputLabel}>Pilih Waktu:</Text>
                    {/* @ts-ignore */}
                    <input
                      type="time"
                      value={webTimeValue}
                      onChange={handleWebTimeChange}
                      style={{
                        width: '100%', padding: '10px 14px', fontSize: 14,
                        borderRadius: 10, border: '1.5px solid #E2E8F0',
                        backgroundColor: '#F8FAFC', color: '#0F172A',
                        outline: 'none', cursor: 'pointer',
                      }}
                    />
                  </View>
                )}

                {/* Native: DateTimePicker (iOS / Android) */}
                {Platform.OS !== 'web' && showPicker !== false && (
                  <DateTimePickerWrapper
                    value={formTenggatDate}
                    mode={showPicker}
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onPickerChange}
                    minimumDate={new Date()}
                    locale="id-ID"
                    style={Platform.OS === 'ios' ? styles.iosPicker : undefined}
                  />
                )}
              </View>

              {/* ── Tombol Aksi ──────────────────────────────────────────── */}
              <View style={styles.modalFooter}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelBtnText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.simpanBtn} onPress={handleSave} activeOpacity={0.8}>
                  <Ionicons name={editId ? 'save-outline' : 'send-outline'} size={16} color="#FFF" style={{ marginRight: 6 }} />
                  <Text style={styles.simpanBtnText}>{editId ? 'Simpan Perubahan' : 'Kirim ke Mahasiswa'}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ── Custom Alert Modal ─────────────────────────────────────────────── */}
      <Modal visible={alertVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.alertContent}>
            <View style={styles.alertIconCircle}>
              <Ionicons
                name={
                  alertConfig.title.toLowerCase().includes('error') || alertConfig.title.toLowerCase().includes('peringatan')
                    ? 'warning'
                    : 'checkmark-circle'
                }
                size={40}
                color={
                  alertConfig.title.toLowerCase().includes('error')
                    ? '#EF4444'
                    : alertConfig.title.toLowerCase().includes('peringatan')
                    ? '#F97316'
                    : '#10B981'
                }
              />
            </View>
            <Text style={styles.alertTitle}>{alertConfig.title}</Text>
            <Text style={styles.alertMessage}>{alertConfig.message}</Text>
            <TouchableOpacity style={styles.alertButton} onPress={() => setAlertVisible(false)}>
              <Text style={styles.alertButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Custom Confirm Modal ───────────────────────────────────────────── */}
      <Modal visible={confirmVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.alertContent}>
            <View style={[styles.alertIconCircle, { backgroundColor: '#FEF2F2' }]}>
              <Ionicons name="trash" size={40} color="#EF4444" />
            </View>
            <Text style={styles.alertTitle}>{confirmConfig.title}</Text>
            <Text style={styles.alertMessage}>{confirmConfig.message}</Text>
            <View style={styles.confirmActions}>
              <TouchableOpacity style={styles.confirmCancel} onPress={() => setConfirmVisible(false)}>
                <Text style={styles.confirmCancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmDel}
                onPress={() => { setConfirmVisible(false); confirmConfig.onConfirm(); }}
              >
                <Text style={styles.confirmDelText}>Hapus</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },


  list: { padding: 18, paddingBottom: 100 },

  // Tab bar kelas
  tabBar: {
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
  },
  tabBarContent: { paddingHorizontal: 16, paddingVertical: 0, gap: 0 },
  tabBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabBtnActive: { borderBottomColor: '#064E3B' },
  tabBtnText: { fontSize: 14, fontWeight: '600', color: '#94A3B8' },
  tabBtnTextActive: { color: '#064E3B' },
  tabCountBadge: {
    backgroundColor: '#F1F5F9', borderRadius: 20,
    paddingHorizontal: 7, paddingVertical: 1,
  },
  tabCountBadgeActive: { backgroundColor: '#ECFDF5' },
  tabCountText: { fontSize: 10, fontWeight: '700', color: '#94A3B8' },
  tabCountTextActive: { color: '#064E3B' },

  card: {
    backgroundColor: '#FFF', borderRadius: 16, borderWidth: 1, borderColor: '#E2E8F0',
    padding: 16, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2,
  },
  cardBadgeRow: { flexDirection: 'row', gap: 8, marginBottom: 10, flexWrap: 'wrap' },
  matkulBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
  },
  matkulBadgeText: { fontSize: 11, color: '#064E3B', fontWeight: '700' },
  kelasBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#EFF6FF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
  },
  kelasBadgeText: { fontSize: 11, color: '#2563EB', fontWeight: '700' },
  pengumpulanBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
  },
  pengumpulanBadgeActive: { backgroundColor: '#F5F3FF' },
  pengumpulanBadgeText: { fontSize: 11, color: '#94A3B8', fontWeight: '600' },
  pengumpulanBadgeTextActive: { fontSize: 11, color: '#7C3AED', fontWeight: '700' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  cardDesc: { fontSize: 13, color: '#64748B', lineHeight: 20, marginBottom: 10 },
  deadlineRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 12 },
  deadlineText: { fontSize: 12, color: '#EF4444', fontWeight: '600' },
  cardActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  lihatBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F3FF', paddingVertical: 7, paddingHorizontal: 12, borderRadius: 8 },
  lihatBtnText: { fontSize: 12, fontWeight: '600', color: '#7C3AED', marginLeft: 4 },
  editBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', paddingVertical: 7, paddingHorizontal: 14, borderRadius: 8 },
  editBtnText: { fontSize: 12, fontWeight: '600', color: '#334155', marginLeft: 4 },
  hapusBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2', paddingVertical: 7, paddingHorizontal: 14, borderRadius: 8 },
  hapusBtnText: { fontSize: 12, fontWeight: '600', color: '#EF4444', marginLeft: 4 },

  emptyBox: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 16, fontWeight: '600', color: '#94A3B8', marginTop: 16 },
  emptyHint: { fontSize: 13, color: '#CBD5E1', marginTop: 6 },

  fab: {
    position: 'absolute', right: 20, bottom: 24, width: 54, height: 54,
    borderRadius: 27, backgroundColor: '#064E3B',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 6,
  },

  overlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  modalBox: {
    backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingHorizontal: 22, paddingTop: 22,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    maxHeight: '92%',
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },

  inputGroup: { marginBottom: 16 },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 7 },
  label: { fontSize: 11, fontWeight: '700', color: '#64748B', letterSpacing: 0.5 },
  countBadge: { backgroundColor: '#2563EB', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 },
  countBadgeText: { fontSize: 10, fontWeight: '700', color: '#FFF' },

  input: {
    backgroundColor: '#F8FAFC', borderWidth: 1.5, borderColor: '#E2E8F0',
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: '#0F172A',
  },
  textArea: { minHeight: 90, paddingTop: 12 },

  ddBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC',
    borderWidth: 1.5, borderColor: '#E2E8F0', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, marginBottom: 4,
  },
  ddBtnActive: { borderColor: '#064E3B' },
  ddBtnText: { flex: 1, fontSize: 14, color: '#0F172A', fontWeight: '500' },
  ddList: {
    backgroundColor: '#FFF', borderWidth: 1.5, borderColor: '#E2E8F0',
    borderRadius: 10, marginBottom: 4, paddingVertical: 4,
  },
  ddItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 12, paddingHorizontal: 16,
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  ddItemSel: { backgroundColor: '#ECFDF5' },
  ddItemText: { fontSize: 14, color: '#475569', fontWeight: '500' },
  ddItemTextSel: { color: '#064E3B', fontWeight: '700' },
  ddEmpty: { fontSize: 13, color: '#94A3B8', textAlign: 'center', padding: 16 },

  // Checkbox
  checkbox: {
    width: 20, height: 20, borderRadius: 5, borderWidth: 2, borderColor: '#CBD5E1',
    justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF',
  },
  checkboxChecked: { backgroundColor: '#064E3B', borderColor: '#064E3B' },

  // Chips multi-select
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8, marginBottom: 4 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#BFDBFE',
    borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5,
  },
  chipText: { fontSize: 12, fontWeight: '700', color: '#1D4ED8' },

  // Done button inside dropdown
  doneBtn: {
    margin: 10, backgroundColor: '#064E3B', borderRadius: 10,
    paddingVertical: 10, alignItems: 'center',
  },
  doneBtnText: { color: '#FFF', fontWeight: '700', fontSize: 13 },

  // DateTime picker area
  dateTimePreview: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#ECFDF5', borderRadius: 12, padding: 14, marginBottom: 10,
  },
  datePreviewDate: { fontSize: 15, fontWeight: '700', color: '#064E3B' },
  datePreviewTime: { fontSize: 13, fontWeight: '500', color: '#10B981', marginTop: 2 },

  dateTimeRow: { flexDirection: 'row', gap: 10 },
  dateBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: '#ECFDF5', borderWidth: 1.5, borderColor: '#10B981',
    borderRadius: 10, paddingVertical: 11,
  },
  dateBtnActive: { backgroundColor: '#064E3B', borderColor: '#064E3B' },
  dateBtnText: { fontSize: 13, fontWeight: '700', color: '#064E3B' },
  iosPicker: { height: 120, marginTop: 8 },
  webInputWrapper: {
    marginTop: 10,
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  webInputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#064E3B',
    marginBottom: 8,
    letterSpacing: 0.5,
  },

  modalFooter: { flexDirection: 'row', gap: 12, marginTop: 8 },
  cancelBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#F1F5F9' },
  cancelBtnText: { fontSize: 15, fontWeight: '600', color: '#475569' },
  simpanBtn: { flex: 2, flexDirection: 'row', paddingVertical: 14, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#064E3B' },
  simpanBtnText: { fontSize: 15, fontWeight: '700', color: '#FFF' },

  // Alert / Confirm Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  alertContent: { backgroundColor: '#FFF', borderRadius: 24, padding: 28, width: '100%', maxWidth: 400, alignItems: 'center' },
  alertIconCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#ECFDF5', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  alertTitle: { fontSize: 20, fontWeight: '700', color: '#1F2937', marginBottom: 8 },
  alertMessage: { fontSize: 14, color: '#4B5563', textAlign: 'center', marginBottom: 24, lineHeight: 22 },
  alertButton: { backgroundColor: '#064E3B', paddingVertical: 14, paddingHorizontal: 32, borderRadius: 12, width: '100%', alignItems: 'center' },
  alertButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  confirmActions: { flexDirection: 'row', width: '100%', gap: 12 },
  confirmCancel: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#F1F5F9' },
  confirmCancelText: { color: '#475569', fontSize: 15, fontWeight: '600' },
  confirmDel: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center', backgroundColor: '#EF4444' },
  confirmDelText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
});

export default KelolaTugasScreen;

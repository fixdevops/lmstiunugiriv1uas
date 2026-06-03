import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Platform,
  ActivityIndicator, TouchableOpacity, Linking, Modal,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSupabase } from '../../context/SupabaseContext';
import { fetchMatkul, fetchModulByKelas } from '../../services/lmsApi';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import { outerContainerStyle, innerContainerStyle } from '../../utils/responsive';
import type { Modul } from '../../types/lms';
import type { Matkul } from '../../types';

const PRIMARY = '#10B981';

// Label tipe sesuai referensi (Video → Vidio, Link → Link)
const FILTER_TYPES = ['Semua', 'PDF', 'PPTX', 'Link'];

// Map tipe DB → label filter
const tipeToFilter: Record<string, string> = {
  PDF:   'PDF',
  PPT:   'PPTX',
  Link:  'Link',
};

// Warna tipe untuk teks meta
const tipeColor: Record<string, string> = {
  PDF:   '#10B981',
  PPT:   '#10B981',
  Link:  '#10B981',
};

const tipeOrder: Record<string, number> = { PDF: 1, PPT: 2, Link: 3 };

const MahasiswaModulScreen = () => {
  const { user } = useSupabase();
  const [modulList, setModulList] = useState<Modul[]>([]);
  const [matkulList, setMatkulList] = useState<Matkul[]>([]);
  const [selectedFilter, setSelectedFilter] = useState('Semua');
  const [selectedMatkulId, setSelectedMatkulId] = useState<string | null>(null);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!user?.kelas_id) { setLoading(false); return; }
    try {
      const [modul, matkul] = await Promise.all([
        fetchModulByKelas(user.kelas_id),
        fetchMatkul(),
      ]);
      setModulList(modul);
      setMatkulList(matkul);
    } finally {
      setLoading(false);
    }
  }, [user?.kelas_id]);

  useFocusEffect(useCallback(() => { setLoading(true); loadData(); }, [loadData]));
  useRealtimeRefresh(['modul', 'matkul'], loadData, !!user?.kelas_id);

  const handleOpenModul = (mod: Modul) => {
    const url = mod.tipe === 'Link' ? mod.link_drive : mod.file_url;
    if (url) Linking.openURL(url).catch(() => {});
  };

  // Filter berdasarkan tipe
  const filtered = selectedFilter === 'Semua'
    ? modulList
    : modulList.filter((m) => tipeToFilter[m.tipe] === selectedFilter);

  // Group by matkul, filter by selectedMatkulId
  const matkulIds = [...new Set(filtered.map((m) => m.matkul_id))];
  const grouped = matkulIds
    .map((id) => ({
      matkul: matkulList.find((m) => m.id === id),
      items: [...filtered.filter((m) => m.matkul_id === id)]
        .sort((a, b) => (tipeOrder[a.tipe] || 9) - (tipeOrder[b.tipe] || 9)),
    }))
    .filter((g) => (selectedMatkulId ? g.matkul?.id === selectedMatkulId : true));

  const availableMatkuls = [...new Set(modulList.map((m) => m.matkul_id))]
    .map((id) => matkulList.find((m) => m.id === id))
    .filter(Boolean) as Matkul[];

  const selectedMatkulNama = selectedMatkulId
    ? (matkulList.find((m) => m.id === selectedMatkulId)?.nama ?? 'Mata Kuliah')
    : null;

  return (
    <View style={outerContainerStyle as any}>
      <View style={innerContainerStyle as any}>

        {/* ── Header hijau ──────────────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>Modul Kuliah</Text>
            <Text style={styles.headerSub}>{modulList.length} Modul Kuliah Terdaftar</Text>
          </View>
          {/* Tombol dropdown matkul */}
          <TouchableOpacity
            style={styles.dropdownBtn}
            onPress={() => setDropdownVisible(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="chevron-down" size={22} color="#FFF" />
          </TouchableOpacity>
        </View>

        {/* Label matkul terpilih (jika ada) */}
        {selectedMatkulNama && (
          <View style={styles.matkulFilterBar}>
            <Text style={styles.matkulFilterText}>{selectedMatkulNama}</Text>
            <TouchableOpacity onPress={() => setSelectedMatkulId(null)}>
              <Ionicons name="close-circle" size={18} color="#64748B" />
            </TouchableOpacity>
          </View>
        )}

        {/* ── Filter tipe ───────────────────────────────────────────── */}
        <View style={styles.filterBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            {FILTER_TYPES.map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.filterChip, selectedFilter === f && styles.filterChipOn]}
                onPress={() => setSelectedFilter(f)}
                activeOpacity={0.8}
              >
                <Text style={[styles.filterChipText, selectedFilter === f && styles.filterChipTextOn]}>
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── Konten ────────────────────────────────────────────────── */}
        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} size="large" color={PRIMARY} />
        ) : (
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {grouped.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="folder-open-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyText}>Tidak ada modul</Text>
              </View>
            ) : (
              grouped.map(({ matkul, items }) => (
                <View key={matkul?.id ?? 'x'} style={styles.group}>
                  {/* Judul matkul */}
                  <Text style={styles.groupTitle}>{matkul?.nama ?? 'Mata Kuliah'}</Text>

                  {/* Kartu modul */}
                  {items.map((mod) => {
                    const filterLabel = tipeToFilter[mod.tipe] ?? mod.tipe;
                    return (
                      <TouchableOpacity
                        key={mod.id}
                        style={styles.card}
                        onPress={() => handleOpenModul(mod)}
                        activeOpacity={0.75}
                      >
                        {/* Stripe hijau kiri */}
                        <View style={styles.cardStripe} />

                        <View style={styles.cardBody}>
                          <Text style={styles.cardTitle} numberOfLines={2}>{mod.judul}</Text>
                          {mod.deskripsi ? (
                            <Text style={styles.cardDesc} numberOfLines={1}>{mod.deskripsi}</Text>
                          ) : (
                            <Text style={styles.cardDesc}>Deskripsi</Text>
                          )}
                          <Text style={styles.cardMeta}>
                            {mod.tanggal_upload}{'  '}
                            <Text style={styles.cardTipe}>{filterLabel.toUpperCase()}</Text>
                          </Text>
                        </View>

                        {/* Chevron kanan */}
                        <View style={styles.cardArrow}>
                          <Text style={styles.cardArrowText}>{'»'}</Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))
            )}
          </ScrollView>
        )}

        {/* ── Modal pilih matkul ────────────────────────────────────── */}
        <Modal visible={dropdownVisible} transparent animationType="fade">
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setDropdownVisible(false)}
          >
            <View style={styles.modalBox}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Pilih Mata Kuliah</Text>
                <TouchableOpacity onPress={() => setDropdownVisible(false)}>
                  <Ionicons name="close" size={22} color="#64748B" />
                </TouchableOpacity>
              </View>
              <ScrollView showsVerticalScrollIndicator={false}>
                <TouchableOpacity
                  style={[styles.modalItem, selectedMatkulId === null && styles.modalItemOn]}
                  onPress={() => { setSelectedMatkulId(null); setDropdownVisible(false); }}
                >
                  <Text style={[styles.modalItemText, selectedMatkulId === null && styles.modalItemTextOn]}>
                    Semua Mata Kuliah
                  </Text>
                  {selectedMatkulId === null && <Ionicons name="checkmark" size={18} color={PRIMARY} />}
                </TouchableOpacity>
                {availableMatkuls.map((m) => (
                  <TouchableOpacity
                    key={m.id}
                    style={[styles.modalItem, selectedMatkulId === m.id && styles.modalItemOn]}
                    onPress={() => { setSelectedMatkulId(m.id); setDropdownVisible(false); }}
                  >
                    <Text style={[styles.modalItemText, selectedMatkulId === m.id && styles.modalItemTextOn]}>
                      {m.nama}
                    </Text>
                    {selectedMatkulId === m.id && <Ionicons name="checkmark" size={18} color={PRIMARY} />}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </TouchableOpacity>
        </Modal>

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // ── Header ──────────────────────────────────────────────────────────────
  header: {
    backgroundColor: PRIMARY,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: { flex: 1 },
  headerTitle: { color: '#FFF', fontSize: 22, fontWeight: '800' },
  headerSub: { color: '#D1FAE5', fontSize: 13, marginTop: 4 },
  dropdownBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },

  // Matkul filter bar (saat ada matkul terpilih)
  matkulFilterBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#ECFDF5', paddingHorizontal: 16, paddingVertical: 8,
    borderBottomWidth: 1, borderColor: '#A7F3D0',
  },
  matkulFilterText: { fontSize: 13, fontWeight: '600', color: '#065F46', flex: 1 },

  // ── Filter tipe ──────────────────────────────────────────────────────────
  filterBar: {
    backgroundColor: '#FFF',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#F1F5F9',
  },
  filterScroll: { paddingHorizontal: 16, gap: 8 },
  filterChip: {
    paddingHorizontal: 18, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  filterChipOn: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  filterChipText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  filterChipTextOn: { color: '#FFF' },

  // ── Konten ───────────────────────────────────────────────────────────────
  content: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 100 },

  // Group matkul
  group: { marginBottom: 20 },
  groupTitle: {
    fontSize: 15, fontWeight: '700', color: '#1E293B',
    marginBottom: 10,
  },

  // Kartu modul — sesuai referensi: stripe hijau kiri, teks, chevron kanan
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    // borderRadius: 8,
    marginBottom: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  cardStripe: { width: 5, backgroundColor: PRIMARY },
  cardBody: { flex: 1, paddingVertical: 12, paddingHorizontal: 14 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: '#0F172A', marginBottom: 3 },
  cardDesc: { fontSize: 12, color: '#64748B', marginBottom: 6 },
  cardMeta: { fontSize: 11, color: '#94A3B8' },
  cardTipe: { fontSize: 11, fontWeight: '700', color: PRIMARY },
  cardArrow: {
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 14,
  },
  cardArrowText: { fontSize: 18, color: '#94A3B8', fontWeight: '300' },

  // Empty
  emptyBox: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 14, color: '#94A3B8', marginTop: 12 },

  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    maxHeight: '70%',
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
  },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 20, borderBottomWidth: 1, borderColor: '#F1F5F9',
  },
  modalTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  modalItem: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 14, paddingHorizontal: 20,
    borderBottomWidth: 1, borderColor: '#F8FAFC',
  },
  modalItemOn: { backgroundColor: '#F0FDF4' },
  modalItemText: { fontSize: 14, color: '#475569', flex: 1 },
  modalItemTextOn: { color: PRIMARY, fontWeight: '600' },
});

export default MahasiswaModulScreen;

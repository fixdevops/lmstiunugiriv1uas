import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Platform, StatusBar,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSupabase } from '../../context/SupabaseContext';
import { fetchJadwal, fetchMatkul, fetchKelas, fetchModul, fetchMahasiswaByKelas } from '../../services/lmsApi';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import { outerContainerStyle, innerContainerStyle, rs, sp } from '../../utils/responsive';
import AdminScreenHeader from '../../components/AdminScreenHeader';
import type { Jadwal, Matkul, Kelas } from '../../types';

const PRIMARY = '#10B981';

const LecturerDashboard = ({ navigation }: any) => {
  const { user } = useSupabase();
  const [jadwalList, setJadwalList] = useState<Jadwal[]>([]);
  const [matkulList, setMatkulList] = useState<Matkul[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [modulCount, setModulCount] = useState(0);
  const [mahasiswaCount, setMahasiswaCount] = useState(0);

  const loadData = useCallback(async () => {
    if (!user?.id) return;
    try {
      const [jadwal, matkul, kelas, modul] = await Promise.all([
        fetchJadwal({ dosen_id: user.id }),
        fetchMatkul(),
        fetchKelas(),
        fetchModul({ dosen_id: user.id }),
      ]);
      setJadwalList(jadwal);
      setMatkulList(matkul);
      setKelasList(kelas);
      setModulCount(modul.length);

      // Hitung total mahasiswa dari semua kelas yang diajar
      if (user.kelas_ids && user.kelas_ids.length > 0) {
        const counts = await Promise.all(
          user.kelas_ids.map((kid) =>
            fetchMahasiswaByKelas(kid).then((list) => list.length).catch(() => 0)
          )
        );
        setMahasiswaCount(counts.reduce((a, b) => a + b, 0));
      } else {
        setMahasiswaCount(0);
      }
    } catch { /* ignore */ }
  }, [user?.id, user?.kelas_ids]);

  useFocusEffect(useCallback(() => { loadData(); }, [loadData]));
  useRealtimeRefresh(['jadwal', 'matkul', 'kelas', 'modul'], loadData, !!user?.id);

  const statsData = [
    { value: mahasiswaCount, label: 'Jumlah Mahasiswa' },
    { value: user?.kelas_ids?.length || 0, label: 'Kelas Diajar' },
    { value: modulCount, label: 'Materi Modul' },
    { value: user?.matkul_ids?.length || 0, label: 'Mata Kuliah' },
  ];

  const menuItems = [
    { id: 2, title: 'Buka Absensi' },
    { id: 7, title: 'Rekap Absensi per Tanggal' },
    { id: 3, title: 'Penilaian Mahasiswa' },
    { id: 4, title: 'Kelola Modul' },
    { id: 5, title: 'Kelola Tugas' },
    { id: 6, title: 'Profile' },
  ];

  const handleMenuPress = (id: number) => {
    switch (id) {
      case 2: navigation.navigate('BukaAbsenDosen'); break;
      case 7: navigation.getParent()?.navigate('RekapAbsensiDosen'); break;
      case 3: navigation.getParent()?.navigate('PenilaianDosenStack'); break;
      case 4: navigation.navigate('ModulDosen'); break;
      case 5: navigation.navigate('TugasDosen'); break;
      case 6: navigation.navigate('ProfileDosen'); break;
    }
  };

  return (
    <View style={outerContainerStyle as any}>
      <View style={[innerContainerStyle as any, { flex: 1, backgroundColor: '#F5F5F5' }]}>
        <StatusBar barStyle="light-content" backgroundColor={PRIMARY} />

        {/* ── Header hijau ──────────────────────────────────────────── */}
        <AdminScreenHeader
          title={user?.name?.toUpperCase() ?? 'DOSEN'}
          subtitle="Halo Bpk/Ibu Dosen"
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

          {/* ── Data Ikhtisar ─────────────────────────────────────────── */}
          <Text style={styles.sectionTitle}>Data Ikhtisar</Text>
          <View style={styles.statsCard}>
            {statsData.map((s, i) => (
              <React.Fragment key={i}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{s.value}</Text>
                  <Text style={styles.statLabel}>{s.label}</Text>
                </View>
                {i < statsData.length - 1 && <View style={styles.statDivider} />}
              </React.Fragment>
            ))}
          </View>

          {/* ── Akses Cepat ───────────────────────────────────────────── */}
          <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Akses cepat</Text>
          <View style={styles.menuCard}>
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={styles.menuRow}
                onPress={() => handleMenuPress(item.id)}
                activeOpacity={0.7}
              >
                {/* Stripe hijau kiri — full tinggi */}
                <View style={styles.menuStripe} />
                <Text style={styles.menuText}>{item.title}</Text>
                <Text style={styles.menuArrow}>{'»'}</Text>
              </TouchableOpacity>
            ))}
          </View>

        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  content: { padding: sp(16), paddingBottom: 100 },

  // ── Section title ────────────────────────────────────────────────────────
  sectionTitle: {
    fontSize: rs(13), fontWeight: '600', color: '#475569',
    marginBottom: sp(10),
  },

  // ── Stats Card — satu card dengan divider vertikal ───────────────────────
  statsCard: {
    backgroundColor: '#FFF',
    flexDirection: 'row',
    borderWidth: 1, borderColor: '#EBEBEB',
    marginBottom: 4,
  },
  statItem: { flex: 1, alignItems: 'center', paddingVertical: sp(16) },
  statValue: { fontSize: rs(20), fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  statLabel: { fontSize: rs(9), color: '#94A3B8', fontWeight: '600', textAlign: 'center' },
  statDivider: { width: 1, backgroundColor: '#F1F5F9', marginVertical: sp(12) },

  // ── Menu Card ────────────────────────────────────────────────────────────
  menuCard: {
    gap: 6,
  },
  menuRow: {
    flexDirection: 'row', alignItems: 'stretch',
    backgroundColor: '#FFF',
    borderWidth: 1, borderColor: '#EBEBEB',
    minHeight: sp(52),
    overflow: 'hidden',
  },
  menuStripe: { width: 5, backgroundColor: PRIMARY, marginRight: sp(16) },
  menuText: { flex: 1, fontSize: rs(14), fontWeight: '600', color: '#1E293B', alignSelf: 'center' },
  menuArrow: { fontSize: rs(18), color: '#94A3B8', fontWeight: '300', alignSelf: 'center', paddingRight: sp(16) },
});

export default LecturerDashboard;

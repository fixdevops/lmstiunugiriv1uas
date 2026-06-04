import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Platform, StatusBar,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSupabase } from '../../context/SupabaseContext';
import { fetchKelas, fetchMatkul, fetchProfilesByRole } from '../../services/lmsApi';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import { outerContainerStyle, innerContainerStyle, rs, sp } from '../../utils/responsive';
import AdminScreenHeader from '../../components/AdminScreenHeader';

const PRIMARY = '#10B981';

const AdminDashboard = ({ navigation }: any) => {
  const { user } = useSupabase();
  const [stats, setStats] = useState({ mahasiswa: 0, dosen: 0, kelas: 0, matkul: 0 });

  const loadStats = useCallback(async () => {
    try {
      const [mhs, dosen, kelas, matkul] = await Promise.all([
        fetchProfilesByRole('mahasiswa'),
        fetchProfilesByRole('dosen'),
        fetchKelas(),
        fetchMatkul(),
      ]);
      setStats({
        mahasiswa: mhs.length,
        dosen: dosen.length,
        kelas: kelas.length,
        matkul: matkul.length,
      });
    } catch { /* keep previous */ }
  }, []);

  useFocusEffect(useCallback(() => { loadStats(); }, [loadStats]));
  useRealtimeRefresh(['profiles', 'kelas', 'matkul'], loadStats);

  const statsData = [
    { value: stats.mahasiswa, label: 'Mahasiswa' },
    { value: stats.dosen,     label: 'Dosen'     },
    { value: stats.kelas,     label: 'Kelas'     },
    { value: stats.matkul,    label: 'Matkul'    },
  ];

  const menuItems = [
    { id: 1, title: 'Manajemen User'    },
    { id: 2, title: 'Data Mahasiswa'    },
    { id: 7, title: 'Data Dosen'        },
    { id: 3, title: 'Kelas & Matkul'   },
    { id: 4, title: 'Jadwal Kuliah'     },
    { id: 5, title: 'Pengumuman'        },
    { id: 6, title: 'Kelola Banner'     },
  ];

  const handleMenuPress = (id: number) => {
    switch (id) {
      case 1: navigation.navigate('UsersAdmin');              break;
      case 2: navigation.navigate('ManajemenMahasiswaAdmin'); break;
      case 7: navigation.navigate('ManajemenDosenAdmin');     break;
      case 3: navigation.navigate('ManajemenKelasAdmin');     break;
      case 4: navigation.navigate('ManajemenJadwalAdmin');    break;
      case 5: navigation.navigate('PengumumanAdmin');         break;
      case 6: navigation.navigate('ManajemenBannerAdmin');    break;
    }
  };

  return (
    <View style={outerContainerStyle as any}>
      <View style={[innerContainerStyle as any, { flex: 1, backgroundColor: '#F5F5F5' }]}>
        <StatusBar barStyle="light-content" backgroundColor={PRIMARY} />

        {/* ── Header hijau ──────────────────────────────────────────── */}
        <AdminScreenHeader
          title={user?.name?.toUpperCase() ?? 'ADMINISTRATOR'}
          subtitle="Selamat datang"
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

          {/* ── Menu Manajemen ────────────────────────────────────────── */}
          <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Menu Manajemen</Text>
          <View style={styles.menuCard}>
            {menuItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.menuRow}
                onPress={() => handleMenuPress(item.id)}
                activeOpacity={0.7}
              >
                {/* Stripe hijau kiri */}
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

  // ── Stats Card ───────────────────────────────────────────────────────────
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

export default AdminDashboard;

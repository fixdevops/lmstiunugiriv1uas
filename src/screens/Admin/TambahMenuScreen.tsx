import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { outerContainerStyle, innerContainerStyle } from '../../utils/responsive';
import AdminScreenHeader from '../../components/AdminScreenHeader';

const PRIMARY = '#10B981';

const menuItems = [
  {
    id: 'dosen',
    title: 'Daftarkan Dosen',
    desc: 'Tambah data pengajar baru beserta NIDN & Email',
    icon: 'account-tie' as const,
    route: 'TambahDosenAdmin',
  },
  {
    id: 'mahasiswa',
    title: 'Daftarkan Mahasiswa',
    desc: 'Tambah data mahasiswa baru beserta NIM',
    icon: 'account-group' as const,
    route: 'TambahMahasiswaAdmin',
  },
  {
    id: 'matkul',
    title: 'Daftarkan Mata Kuliah',
    desc: 'Tambah matkul baru, kode, dan bobot SKS',
    icon: 'book-open-page-variant-outline' as const,
    route: 'TambahMatkulAdmin',
  },
  {
    id: 'kelas',
    title: 'Kelola Kelas',
    desc: 'Tambah, edit, dan hapus data kelas',
    icon: 'google-classroom' as const,
    route: 'ManajemenKelasAdmin',
  },
  {
    id: 'jadwal',
    title: 'Kelola Jadwal Kuliah',
    desc: 'Atur jadwal, dosen, kelas, dan ruangan',
    icon: 'calendar-clock' as const,
    route: 'ManajemenJadwalAdmin',
  },
  {
    id: 'pengumuman',
    title: 'Kirim Pengumuman',
    desc: 'Broadcast info ke seluruh pengguna aplikasi',
    icon: 'bullhorn-outline' as const,
    route: 'PengumumanAdmin',
  },
  {
    id: 'banner',
    title: 'Kelola Banner',
    desc: 'Tambah, edit, dan atur banner di halaman mahasiswa',
    icon: 'image-multiple-outline' as const,
    route: 'ManajemenBannerAdmin',
  },
];

const TambahMenuScreen = ({ navigation }: any) => {
  return (
    <View style={outerContainerStyle as any}>
      <View style={[innerContainerStyle as any, { flex: 1, backgroundColor: '#F5F5F5' }]}>

        {/* ── Header hijau ──────────────────────────────────────────── */}
        <AdminScreenHeader
          title="MANAJEMEN DATA"
          subtitle="Pilih entitas yang ingin didaftarkan"
        />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

          <Text style={styles.sectionTitle}>Menu Tersedia</Text>

          {/* ── Menu list dengan stripe hijau kiri ── */}
          <View style={styles.menuCard}>
            {menuItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.menuRow}
                onPress={() => navigation.navigate(item.route)}
                activeOpacity={0.7}
              >
                {/* Stripe hijau kiri */}
                <View style={styles.menuStripe} />

                {/* Icon */}
                <View style={styles.iconBox}>
                  <MaterialCommunityIcons name={item.icon} size={22} color={PRIMARY} />
                </View>

                {/* Teks */}
                <View style={styles.menuTextWrap}>
                  <Text style={styles.menuTitle}>{item.title}</Text>
                  <Text style={styles.menuDesc} numberOfLines={1}>{item.desc}</Text>
                </View>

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
  content: { padding: 16, paddingBottom: 100 },

  // ── Section title ────────────────────────────────────────────────────────
  sectionTitle: {
    fontSize: 13, fontWeight: '600', color: '#475569',
    marginBottom: 10,
  },

  // ── Menu Card ────────────────────────────────────────────────────────────
  menuCard: { gap: 6 },
  menuRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF',
    borderWidth: 1, borderColor: '#EBEBEB',
    minHeight: 64,
    overflow: 'hidden',
  },
  menuStripe: { width: 5, alignSelf: 'stretch', backgroundColor: PRIMARY },
  iconBox: {
    width: 40, height: 40, borderRadius: 6,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center', alignItems: 'center',
    marginLeft: 12, marginRight: 12,
  },
  menuTextWrap: { flex: 1, paddingVertical: 12 },
  menuTitle: { fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 2 },
  menuDesc: { fontSize: 11, color: '#94A3B8', fontWeight: '500' },
  menuArrow: { fontSize: 18, color: '#94A3B8', fontWeight: '300', paddingRight: 16 },
});

export default TambahMenuScreen;

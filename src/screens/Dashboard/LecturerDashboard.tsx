import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Platform, Alert } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { useSupabase } from '../../context/SupabaseContext';
import { mockDosen, mockJadwal, mockMatkul, mockKelas } from '../../data/mockData';

const { width } = Dimensions.get('window');

const LecturerDashboard = ({ navigation }: any) => {
  const { user, logout } = useSupabase();

  // Temukan dosen yang login berdasarkan email/nip, default ke d1
  const lecturerInfo = mockDosen.find(d => d.nim_nip === user?.nim_nip || d.email === user?.email) || mockDosen[0];

  const handleMenuPress = (id: number) => {
    switch (id) {
      case 1:
        // Tampilkan ringkasan jadwal mengajar dosen dalam Alert
        const scheduleList = mockJadwal
          .filter(j => j.dosen_id === lecturerInfo?.id)
          .map(j => {
            const matkul = mockMatkul.find(m => m.id === j.matkul_id);
            const kelas = mockKelas.find(k => k.id === j.kelas_id);
            return `• ${j.hari}, ${j.jam_mulai}-${j.jam_selesai}\n  ${matkul?.nama} (${kelas?.nama})`;
          })
          .join('\n\n');

        Alert.alert(
          'Jadwal Mengajar Anda',
          scheduleList || 'Tidak ada jadwal mengajar aktif semester ini.'
        );
        break;
      case 2:
        navigation.navigate('BukaAbsenDosen');
        break;
      case 3:
        navigation.navigate('PenilaianDosen');
        break;
      case 4:
        navigation.navigate('ModulDosen');
        break;
      case 5:
        Alert.alert('Rekapitulasi', 'Fitur rekap data kehadiran & nilai mahasiswa sedang dipersiapkan.');
        break;
      case 6:
        navigation.navigate('ProfileDosen');
        break;
      default:
        break;
    }
  };

  const menuItems = [
    { id: 1, title: 'Jadwal', icon: 'calendar-outline', type: 'ion', bgColor: '#F4F0FF', iconColor: '#7C3AED' },
    { id: 2, title: 'Buka Absen', icon: 'qrcode-scan', type: 'material', bgColor: '#E6F8F3', iconColor: '#10B981' },
    { id: 3, title: 'Penilaian', icon: 'checkmark-circle-outline', type: 'ion', bgColor: '#ECFDF5', iconColor: '#059669' },
    { id: 4, title: 'Modul', icon: 'book-open-page-variant-outline', type: 'material', bgColor: '#FFFBEB', iconColor: '#D97706' },
    { id: 5, title: 'Rekap', icon: 'pie-chart-outline', type: 'ion', bgColor: '#FDF2F8', iconColor: '#DB2777' },
    { id: 6, title: 'Profil', icon: 'person-outline', type: 'ion', bgColor: '#F4F0FF', iconColor: '#7C3AED' },
  ];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header Curve */}
        <View style={styles.headerBackground}>
          <View style={styles.headerTop}>
            <View style={styles.headerProfile}>
              <View style={styles.avatarContainer}>
                <Ionicons name="person" size={26} color="#FFF" />
              </View>
              <View>
                <Text style={styles.greetingText}>Selamat Datang,</Text>
                <Text style={styles.nameText}>{lecturerInfo ? lecturerInfo.name : 'Bapak/Ibu Dosen'}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.notifBtn} activeOpacity={0.7}>
              <Ionicons name="notifications-outline" size={28} color="#FFF" />
              <View style={styles.notifBadge} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Info Cards (Overlapping) */}
        <View style={styles.infoCardsContainer}>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Mata Kuliah</Text>
            <Text style={styles.infoValue}>{lecturerInfo?.matkul_ids?.length || 0} Matkul</Text>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Kelas Diajar</Text>
            <Text style={styles.infoValue}>{lecturerInfo?.kelas_ids?.length || 0} Kelas</Text>
          </View>
        </View>

        {/* Menu Utama */}
        <View style={styles.menuSection}>
          <Text style={styles.menuTitle}>Menu Dosen</Text>
          <View style={styles.gridContainer}>
            {menuItems.map((item) => (
              <TouchableOpacity 
                key={item.id} 
                style={styles.gridItem} 
                activeOpacity={0.7}
                onPress={() => handleMenuPress(item.id)}
              >
                <View style={[styles.iconBox, { backgroundColor: item.bgColor }]}>
                  {item.type === 'ion' ? (
                    <Ionicons name={item.icon as any} size={28} color={item.iconColor} />
                  ) : (
                    <MaterialCommunityIcons name={item.icon as any} size={28} color={item.iconColor} />
                  )}
                </View>
                <Text style={styles.menuItemText}>{item.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Aktifitas Terkini */}
        <View style={styles.recentSection}>
          <Text style={styles.menuTitle}>Jadwal Mengajar Terdekat</Text>
          <View style={styles.recentCard}>
            <View style={styles.recentIcon}>
              <Ionicons name="time" size={24} color={colors.primary} />
            </View>
            <View style={styles.recentText}>
              <Text style={styles.recentTitle}>Pemrograman Web Lanjut</Text>
              <Text style={styles.recentDesc}>Kelas 4A • Ruang Lab Komputer 1</Text>
            </View>
            <TouchableOpacity style={styles.startBtn} onPress={() => navigation.navigate('BukaAbsenDosen')}>
              <Text style={styles.startBtnText}>Mulai</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.7}>
          <Ionicons name="log-out-outline" size={20} color="#EF4444" style={styles.logoutIcon} />
          <Text style={styles.logoutText}>Keluar dari Akun</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#FAFAFA' 
  },
  scrollContent: {
    paddingBottom: 110,
  },
  headerBackground: {
    backgroundColor: colors.primaryDark, // Pakai hijau yang lebih gelap sedikit untuk Dosen agar beda vibes
    height: 220,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    paddingHorizontal: 25,
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerProfile: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  greetingText: {
    color: '#E2E8F0',
    fontSize: 15,
    marginBottom: 2,
  },
  nameText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
  },
  avatarContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.4)',
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  notifBtn: {
    padding: 8,
    position: 'relative',
  },
  notifBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 10,
    height: 10,
    backgroundColor: '#EF4444',
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#047857',
  },
  infoCardsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 25,
    marginTop: -45,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    width: (width - 65) / 2, 
    padding: 20,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  infoLabel: {
    color: '#64748B',
    fontSize: 13,
    marginBottom: 8,
  },
  infoValue: {
    color: '#0F172A',
    fontSize: 22,
    fontWeight: '900',
  },
  menuSection: {
    paddingHorizontal: 25,
    marginTop: 30,
  },
  menuTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 15,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: (width - 70) / 3,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
  iconBox: {
    width: 55,
    height: 55,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  menuItemText: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '600',
  },
  recentSection: {
    paddingHorizontal: 25,
    marginTop: 10,
  },
  recentCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  recentIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  recentText: {
    flex: 1,
  },
  recentTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  recentDesc: {
    fontSize: 12,
    color: '#64748B',
  },
  startBtn: {
    backgroundColor: colors.primaryDark,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  startBtnText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  logoutBtn: {
    flexDirection: 'row',
    backgroundColor: '#FEF2F2',
    marginHorizontal: 25,
    marginTop: 25,
    paddingVertical: 16,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutIcon: {
    marginRight: 8,
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: 'bold',
  }
});

export default LecturerDashboard;

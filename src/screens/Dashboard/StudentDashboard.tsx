import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Dimensions, Platform } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { useSupabase } from '../../context/SupabaseContext';
import { mockMahasiswa, mockKelas } from '../../data/mockData';

const { width } = Dimensions.get('window');

const StudentDashboard = ({ navigation }: any) => {
  const { user, logout } = useSupabase();

  // Temukan data mahasiswa yang login berdasarkan nim_nip (atau default ke m1)
  const studentInfo = mockMahasiswa.find(m => m.nim_nip === user?.nim_nip) || mockMahasiswa[0];
  const classInfo = studentInfo ? mockKelas.find(k => k.id === studentInfo.kelas_id) : null;

  const handleMenuPress = (id: number) => {
    switch (id) {
      case 1:
        navigation.navigate('Jadwal');
        break;
      case 2:
        navigation.navigate('AbsensiStudent', { initialTab: 'absen' });
        break;
      case 3:
        navigation.navigate('Tugas');
        break;
      case 4:
        navigation.navigate('ModulMahasiswa');
        break;
      case 5:
        navigation.navigate('AbsensiStudent', { initialTab: 'izin' });
        break;
      case 6:
        navigation.navigate('Profile');
        break;
      default:
        break;
    }
  };

  const menuItems = [
    { id: 1, title: 'Jadwal', icon: 'calendar-outline', type: 'ion', bgColor: '#F4F0FF', iconColor: '#7C3AED' },
    { id: 2, title: 'Absensi', icon: 'fingerprint', type: 'material', bgColor: '#E6F8F3', iconColor: '#10B981' },
    { id: 3, title: 'Tugas', icon: 'book-open-outline', type: 'material', bgColor: '#ECFDF5', iconColor: '#059669' },
    { id: 4, title: 'Modul', icon: 'book-open-page-variant-outline', type: 'material', bgColor: '#FFFBEB', iconColor: '#D97706' },
    { id: 5, title: 'Izin', icon: 'mail-outline', type: 'ion', bgColor: '#FDF2F8', iconColor: '#DB2777' },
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
                <Text style={styles.nameText}>{studentInfo ? studentInfo.name : 'Mahasiswa'}</Text>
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
            <Text style={styles.infoLabel}>Kelas</Text>
            <Text style={styles.infoValue}>{classInfo ? classInfo.nama : '4A'}</Text>
          </View>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Semester</Text>
            <Text style={styles.infoValue}>{classInfo ? classInfo.semester : '4'}</Text>
          </View>
        </View>

        {/* Menu Utama */}
        <View style={styles.menuSection}>
          <Text style={styles.menuTitle}>Menu Utama</Text>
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

        {/* Recent History Section */}
        <View style={{ paddingHorizontal: 25, marginTop: 15 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold', color: '#1E293B' }}>Kehadiran Terkini</Text>
            <TouchableOpacity onPress={() => navigation.navigate('HistoriStudent')}>
              <Text style={{ color: colors.primary, fontWeight: 'bold', fontSize: 14 }}>Lihat Semua</Text>
            </TouchableOpacity>
          </View>
          <View style={{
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
          }}>
            <View style={{
              width: 45,
              height: 45,
              borderRadius: 15,
              backgroundColor: '#ECFDF5',
              justifyContent: 'center',
              alignItems: 'center',
              marginRight: 15,
            }}>
              <Ionicons name="checkmark-circle" size={24} color="#059669" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: 'bold', color: '#1E293B', marginBottom: 4 }}>Pemrograman Web Lanjut</Text>
              <Text style={{ fontSize: 12, color: '#64748B' }}>Selasa, 19 Mei 2026 • 08:02 WIB</Text>
            </View>
            <View style={{ backgroundColor: '#ECFDF5', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 }}>
              <Text style={{ color: '#059669', fontSize: 12, fontWeight: 'bold' }}>Hadir</Text>
            </View>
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
    backgroundColor: '#FAFAFA' // Sangat terang mendekati putih
  },
  scrollContent: {
    paddingBottom: 100, // Ruang untuk bottom tab
  },
  headerBackground: {
    backgroundColor: colors.primary,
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
    borderColor: colors.primary,
  },
  infoCardsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 25,
    marginTop: -45, // Overlap ke header hijau
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    width: (width - 65) / 2, // 2 kolom dgn gap 15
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
    marginBottom: 20,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: (width - 70) / 3, // 3 kolom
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

export default StudentDashboard;

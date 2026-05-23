import React from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, ScrollView, 
  Dimensions, Platform, StatusBar, SafeAreaView 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { useSupabase } from '../../context/SupabaseContext';
import { mockDosen, mockMahasiswa, mockKelas, mockMatkul } from '../../data/mockData';

const { width } = Dimensions.get('window');

const AdminDashboard = ({ navigation }: any) => {
  const { user, logout } = useSupabase();

  const handleMenuPress = (id: number) => {
    switch(id) {
      case 1: navigation.navigate('UsersAdmin'); break;
      case 2: navigation.navigate('UsersAdmin'); break;
      case 3: navigation.navigate('PenugasanDosenAdmin'); break;
      case 4: navigation.navigate('MatkulAdmin'); break;
      case 5: navigation.navigate('ActionAdmin'); break;
      default: break;
    }
  };

  const menuItems = [
    { id: 1, title: 'Data Dosen', icon: 'person' },
    { id: 2, title: 'Mahasiswa', icon: 'people' },
    { id: 3, title: 'Jadwal Kuliah', icon: 'calendar' },
    { id: 4, title: 'Kelas & Matkul', icon: 'book' },
    { id: 5, title: 'Pengumuman', icon: 'megaphone' },
    { id: 6, title: 'Laporan', icon: 'document-text' },
  ];

  const statsData = [
    { value: mockMahasiswa.length, label: 'Mahasiswa Aktif', icon: 'people', color: '#22C55E' },
    { value: mockDosen.length, label: 'Dosen', icon: 'person', color: '#3B82F6' },
    { value: mockKelas.length, label: 'Kelas', icon: 'home', color: '#A855F7' },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#16A34A" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerSubtitle}>ADMIN PANEL</Text>
          <Text style={styles.headerTitle}>Dashboard</Text>
        </View>
        <TouchableOpacity style={styles.avatarButton}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>A</Text>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Statistics Section */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionLabel}>Statistics</Text>
          <View style={styles.statsGrid}>
            {statsData.map((stat, index) => (
              <View key={index} style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: `${stat.color}15` }]}>
                  <Ionicons name={stat.icon as any} size={24} color={stat.color} />
                </View>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Menu Utama Section */}
        <View style={styles.menuSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>MENU UTAMA</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>6</Text>
            </View>
          </View>
          
          <View style={styles.menuList}>
            {menuItems.map((item, index) => (
              <TouchableOpacity 
                key={item.id} 
                style={[
                  styles.menuItem,
                  index === 0 && styles.menuItemActive
                ]} 
                activeOpacity={0.7}
                onPress={() => handleMenuPress(item.id)}
              >
                <Ionicons 
                  name={item.icon as any} 
                  size={20} 
                  color={index === 0 ? '#16A34A' : '#6B7280'} 
                  style={styles.menuIcon}
                />
                <Text style={[
                  styles.menuItemText,
                  index === 0 && styles.menuItemTextActive
                ]}>{item.title}</Text>
                {index === 0 && <View style={styles.activeIndicator} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Pengumuman Section */}
        <View style={styles.announcementSection}>
          <Text style={styles.sectionTitle}>PENGUMUMAN</Text>
          <View style={styles.announcementCard}>
            <View style={styles.announcementIndicator} />
            <View style={styles.announcementContent}>
              <Text style={styles.announcementTitle}>Libur Idul Fitri & Cuti Bersama</Text>
              <Text style={styles.announcementMeta}>20 Mei 2026 • Semua Pengguna</Text>
            </View>
            <TouchableOpacity style={styles.actionButton}>
              <Text style={styles.actionButtonText}>Kelola</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Status Sistem Section */}
        <View style={styles.statusSection}>
          <View style={styles.statusCard}>
            <Text style={styles.statusLabel}>Status Sistem</Text>
            <View style={styles.statusRow}>
              <View style={styles.statusItem}>
                <Text style={styles.statusText}>Online</Text>
                <View style={styles.statusDot} />
              </View>
              <Text style={styles.statusSeparator}>•</Text>
              <Text style={styles.statusText}>Terakhir: 2 menit</Text>
            </View>
          </View>
        </View>

        {/* Bottom Spacer for FAB */}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab} activeOpacity={0.8}>
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="home" size={24} color="#16A34A" />
          <Text style={[styles.navText, styles.navTextActive]}>Beranda</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="people" size={24} color="#9CA3AF" />
          <Text style={styles.navText}>Users</Text>
        </TouchableOpacity>
        
        <View style={styles.fabPlaceholder} />
        
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="library" size={24} color="#9CA3AF" />
          <Text style={styles.navText}>Buku</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="settings" size={24} color="#9CA3AF" />
          <Text style={styles.navText}>Pengaturan</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#FFFFFF' 
  },
  scrollContent: {
    paddingBottom: 20,
  },

  // Header
  header: {
    backgroundColor: '#16A34A',
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: 25,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flex: 1,
  },
  headerSubtitle: {
    color: '#86EFAC',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
  },
  avatarButton: {
    marginLeft: 12,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#16A34A',
    fontSize: 18,
    fontWeight: '700',
  },

  // Stats Section
  statsSection: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  statValue: {
    fontSize: 26,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#6B7280',
    textAlign: 'center',
    fontWeight: '500',
  },

  // Menu Section
  menuSection: {
    paddingHorizontal: 20,
    paddingTop: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  badge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    color: '#16A34A',
    fontSize: 11,
    fontWeight: '700',
  },
  menuList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    position: 'relative',
  },
  menuItemActive: {
    backgroundColor: '#F0FDF4',
    borderLeftWidth: 3,
    borderLeftColor: '#16A34A',
  },
  menuIcon: {
    marginRight: 14,
    width: 20,
  },
  menuItemText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
  menuItemTextActive: {
    color: '#16A34A',
    fontWeight: '600',
  },
  activeIndicator: {
    position: 'absolute',
    right: 16,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16A34A',
  },

  // Announcement Section
  announcementSection: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  announcementCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
  },
  announcementIndicator: {
    width: 4,
    height: 42,
    backgroundColor: '#16A34A',
    borderRadius: 2,
    marginRight: 14,
  },
  announcementContent: {
    flex: 1,
  },
  announcementTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  announcementMeta: {
    fontSize: 12,
    color: '#6B7280',
  },
  actionButton: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionButtonText: {
    color: '#16A34A',
    fontSize: 12,
    fontWeight: '600',
  },

  // Status Section
  statusSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  statusCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22C55E',
    marginLeft: 8,
  },
  statusSeparator: {
    fontSize: 13,
    color: '#9CA3AF',
    marginHorizontal: 12,
  },

  // Bottom Spacer
  bottomSpacer: {
    height: 90,
  },

  // Floating Action Button
  fab: {
    position: 'absolute',
    bottom: 90,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  fabButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#16A34A',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },

  // Bottom Navigation
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  navText: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
    fontWeight: '500',
  },
  navTextActive: {
    color: '#16A34A',
    fontWeight: '600',
  },
  fabPlaceholder: {
    width: 56,
  },
});

export default AdminDashboard;
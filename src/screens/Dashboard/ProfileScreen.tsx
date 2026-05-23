import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { useSupabase } from '../../context/SupabaseContext';
import { mockMahasiswa, mockDosen } from '../../data/mockData';

const ProfileScreen = () => {
  const { user, logout } = useSupabase();
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);

  let displayName = user?.name || 'Super Admin';
  let displayNim = user?.nim_nip || 'ADMIN';
  
  if (user?.role === 'mahasiswa') {
    const student = mockMahasiswa.find(m => m.nim_nip === user.nim_nip) || mockMahasiswa[0];
    displayName = student?.name;
    displayNim = `NIM: ${student?.nim_nip}`;
  } else if (user?.role === 'dosen') {
    const dosen = mockDosen.find(d => d.nim_nip === user.nim_nip || d.email === user.email) || mockDosen[0];
    displayName = dosen?.name;
    displayNim = `NIP: ${dosen?.nim_nip}`;
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header Curve & Avatar */}
        <View style={styles.headerBackground}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatarContainer}>
              <Ionicons name="person" size={50} color={colors.primary} />
            </View>
            <TouchableOpacity style={styles.editAvatarBtn}>
              <Ionicons name="camera" size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.userName}>{displayName}</Text>
          <Text style={styles.userNim}>{displayNim}</Text>
        </View>

        {/* Informasi Pribadi */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informasi Pribadi</Text>
          <View style={styles.card}>
            <View style={styles.row}>
              <View style={styles.iconBox}>
                <Ionicons name="mail-outline" size={20} color="#6B7280" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.label}>Email</Text>
                <Text style={styles.value}>{user?.email || 'mahasiswa@lms.ac.id'}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <View style={styles.iconBox}>
                <Ionicons name="school-outline" size={20} color="#6B7280" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.label}>Program Studi</Text>
                <Text style={styles.value}>Teknik Informatika</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <View style={styles.iconBox}>
                <Ionicons name="business-outline" size={20} color="#6B7280" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.label}>Fakultas</Text>
                <Text style={styles.value}>Ilmu Komputer</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Pengaturan Aplikasi */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pengaturan</Text>
          <View style={styles.card}>
            <TouchableOpacity style={styles.rowBtn} activeOpacity={0.6}>
              <View style={[styles.iconBox, { backgroundColor: '#E0F2FE' }]}>
                <Ionicons name="lock-closed-outline" size={20} color="#0284C7" />
              </View>
              <Text style={styles.rowBtnText}>Ubah Kata Sandi</Text>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" style={styles.chevron} />
            </TouchableOpacity>
            
            <View style={styles.divider} />
            
            <View style={styles.rowBtn}>
              <View style={[styles.iconBox, { backgroundColor: '#DCFCE7' }]}>
                <Ionicons name="finger-print-outline" size={20} color="#16A34A" />
              </View>
              <View style={styles.rowText}>
                <Text style={styles.rowBtnText}>Login Biometrik</Text>
              </View>
              <Switch
                trackColor={{ false: '#D1D5DB', true: colors.primary }}
                thumbColor={'#FFFFFF'}
                ios_backgroundColor="#D1D5DB"
                onValueChange={() => setIsBiometricEnabled(prev => !prev)}
                value={isBiometricEnabled}
              />
            </View>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.rowBtn} activeOpacity={0.6}>
              <View style={[styles.iconBox, { backgroundColor: '#F3E8FF' }]}>
                <Ionicons name="notifications-outline" size={20} color="#9333EA" />
              </View>
              <Text style={styles.rowBtnText}>Notifikasi</Text>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" style={styles.chevron} />
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.rowBtn} activeOpacity={0.6}>
              <View style={[styles.iconBox, { backgroundColor: '#FFEDD5' }]}>
                <Ionicons name="help-circle-outline" size={20} color="#EA580C" />
              </View>
              <Text style={styles.rowBtnText}>Bantuan & Dukungan</Text>
              <Ionicons name="chevron-forward" size={20} color="#9CA3AF" style={styles.chevron} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.7}>
          <Ionicons name="log-out-outline" size={22} color="#EF4444" style={styles.logoutIcon} />
          <Text style={styles.logoutText}>Keluar dari Akun</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  scrollContent: {
    paddingBottom: 110,
  },
  headerBackground: {
    backgroundColor: colors.primary,
    height: 260,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    alignItems: 'center',
    paddingTop: Platform.OS === 'ios' ? 70 : 60,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 15,
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  editAvatarBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#0F172A',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  userName: {
    color: '#FFF',
    fontSize: 22,
    fontWeight: 'bold',
  },
  userNim: {
    color: '#E2E8F0',
    fontSize: 15,
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 20,
    marginTop: 25,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
    marginLeft: 5,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },
  rowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  rowText: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 2,
  },
  value: {
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '600',
  },
  rowBtnText: {
    flex: 1,
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '600',
  },
  chevron: {
    opacity: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginLeft: 55,
  },
  logoutBtn: {
    flexDirection: 'row',
    backgroundColor: '#FEF2F2',
    marginHorizontal: 20,
    marginTop: 35,
    paddingVertical: 16,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FECACA',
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

export default ProfileScreen;

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Platform,
  Dimensions,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { mockMahasiswa, mockJadwal, getMatkulById, getKelasById } from '../../data/mockData';

const { width } = Dimensions.get('window');

const BukaAbsenScreen = () => {
  const [checkedIn, setCheckedIn] = useState<string[]>([]);

  // Use first jadwal as current session
  const currentJadwal = mockJadwal[0];
  const matkul = getMatkulById(currentJadwal.matkul_id);
  const kelas = getKelasById(currentJadwal.kelas_id);
  const totalMahasiswa = mockMahasiswa.length;

  const handleSimulasiCheckin = () => {
    const nextIndex = checkedIn.length;
    if (nextIndex < mockMahasiswa.length) {
      setCheckedIn((prev) => [...prev, mockMahasiswa[nextIndex].id]);
    }
  };

  const checkedInStudents = mockMahasiswa.filter((m) => checkedIn.includes(m.id));

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerBackground}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Buka Sesi Absensi</Text>
          <View style={{ width: 40 }} />
        </View>
      </View>

      <FlatList
        data={checkedInStudents}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        ListHeaderComponent={
          <>
            {/* Class Info Card */}
            <View style={styles.classInfoCard}>
              <View style={styles.classInfoRow}>
                <View style={styles.classInfoIcon}>
                  <Ionicons name="book" size={20} color={colors.primaryDark} />
                </View>
                <View style={styles.classInfoText}>
                  <Text style={styles.classInfoLabel}>Mata Kuliah</Text>
                  <Text style={styles.classInfoValue}>{matkul?.nama || '-'}</Text>
                </View>
              </View>
              <View style={styles.classInfoDivider} />
              <View style={styles.classInfoRow}>
                <View style={styles.classInfoIcon}>
                  <Ionicons name="people" size={20} color={colors.primaryDark} />
                </View>
                <View style={styles.classInfoText}>
                  <Text style={styles.classInfoLabel}>Kelas</Text>
                  <Text style={styles.classInfoValue}>{kelas?.nama || '-'}</Text>
                </View>
              </View>
              <View style={styles.classInfoDivider} />
              <View style={styles.classInfoRow}>
                <View style={styles.classInfoIcon}>
                  <Ionicons name="time" size={20} color={colors.primaryDark} />
                </View>
                <View style={styles.classInfoText}>
                  <Text style={styles.classInfoLabel}>Hari & Jam</Text>
                  <Text style={styles.classInfoValue}>
                    {currentJadwal.hari}, {currentJadwal.jam_mulai} - {currentJadwal.jam_selesai}
                  </Text>
                </View>
              </View>
            </View>

            {/* QR Code Placeholder */}
            <View style={styles.qrContainer}>
              <View style={styles.qrBox}>
                <MaterialCommunityIcons name="qrcode" size={100} color={colors.primaryDark} />
                <Text style={styles.qrText}>QR Code Absensi</Text>
              </View>
            </View>

            {/* Active Status */}
            <View style={styles.statusContainer}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>Sesi Absensi Aktif</Text>
            </View>

            {/* Counter */}
            <View style={styles.counterCard}>
              <Ionicons name="people-circle" size={28} color={colors.primaryDark} />
              <Text style={styles.counterText}>
                {checkedIn.length}/{totalMahasiswa} Mahasiswa Hadir
              </Text>
            </View>

            {/* Simulasi Button */}
            <TouchableOpacity
              style={[
                styles.simulasiBtn,
                checkedIn.length >= totalMahasiswa && styles.simulasiBtnDisabled,
              ]}
              onPress={handleSimulasiCheckin}
              disabled={checkedIn.length >= totalMahasiswa}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons name="account-check" size={22} color="#FFF" />
              <Text style={styles.simulasiBtnText}>Simulasi Check-in</Text>
            </TouchableOpacity>

            {/* Section Title */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Mahasiswa Sudah Hadir</Text>
            </View>

            {checkedInStudents.length === 0 && (
              <View style={styles.emptyState}>
                <Ionicons name="person-outline" size={40} color={colors.border} />
                <Text style={styles.emptyText}>Belum ada mahasiswa yang check-in</Text>
              </View>
            )}
          </>
        }
        renderItem={({ item, index }) => (
          <View style={styles.studentRow}>
            <View style={styles.studentAvatar}>
              <Text style={styles.studentAvatarText}>
                {item.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.studentInfo}>
              <Text style={styles.studentName}>{item.name}</Text>
              <Text style={styles.studentNim}>NIM: {item.nim_nip}</Text>
            </View>
            <View style={styles.checkinBadge}>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              <Text style={styles.checkinTime}>Hadir</Text>
            </View>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  headerBackground: {
    backgroundColor: colors.primaryDark,
    paddingTop: Platform.OS === 'ios' ? 60 : 45,
    paddingBottom: 25,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 110,
  },
  classInfoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
    marginBottom: 20,
  },
  classInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  classInfoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  classInfoText: {
    flex: 1,
  },
  classInfoLabel: {
    fontSize: 12,
    color: '#94A3B8',
    marginBottom: 2,
  },
  classInfoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
  },
  classInfoDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginLeft: 54,
  },
  qrContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  qrBox: {
    width: width - 80,
    height: width - 80,
    maxWidth: 280,
    maxHeight: 280,
    borderWidth: 3,
    borderColor: colors.primaryDark,
    borderRadius: 24,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
  },
  qrText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.success,
    marginRight: 8,
  },
  statusText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.success,
  },
  counterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ECFDF5',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  counterText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primaryDark,
    marginLeft: 10,
  },
  simulasiBtn: {
    flexDirection: 'row',
    backgroundColor: colors.primaryDark,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  simulasiBtnDisabled: {
    backgroundColor: '#94A3B8',
    shadowColor: '#94A3B8',
  },
  simulasiBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyText: {
    marginTop: 10,
    fontSize: 14,
    color: '#94A3B8',
  },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  studentAvatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.primaryDark,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  studentAvatarText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
  },
  studentNim: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  checkinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  checkinTime: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.success,
    marginLeft: 4,
  },
});

export default BukaAbsenScreen;

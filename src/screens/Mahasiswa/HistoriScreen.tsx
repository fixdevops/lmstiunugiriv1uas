import React from 'react';
import { View, Text, StyleSheet, ScrollView, Platform, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';

// Mock histori absensi
const mockHistori = [
  { id: '1', matkul: 'Pemrograman Web Lanjut', tanggal: '2026-05-19', status: 'Hadir', jam: '08:02' },
  { id: '2', matkul: 'Rekayasa Perangkat Lunak', tanggal: '2026-05-18', status: 'Hadir', jam: '10:05' },
  { id: '3', matkul: 'Basis Data Lanjut', tanggal: '2026-05-17', status: 'Izin', jam: '-' },
  { id: '4', matkul: 'Jaringan Komputer', tanggal: '2026-05-16', status: 'Hadir', jam: '13:01' },
  { id: '5', matkul: 'Kecerdasan Buatan', tanggal: '2026-05-15', status: 'Sakit', jam: '-' },
  { id: '6', matkul: 'Pemrograman Web Lanjut', tanggal: '2026-05-12', status: 'Hadir', jam: '08:00' },
  { id: '7', matkul: 'Rekayasa Perangkat Lunak', tanggal: '2026-05-11', status: 'Hadir', jam: '10:03' },
  { id: '8', matkul: 'Basis Data Lanjut', tanggal: '2026-05-10', status: 'Alfa', jam: '-' },
];

const getStatusStyle = (status: string) => {
  switch (status) {
    case 'Hadir': return { bg: '#ECFDF5', text: '#059669', icon: 'checkmark-circle' as const };
    case 'Izin': return { bg: '#EFF6FF', text: '#2563EB', icon: 'information-circle' as const };
    case 'Sakit': return { bg: '#FFFBEB', text: '#D97706', icon: 'medkit' as const };
    case 'Alfa': return { bg: '#FEF2F2', text: '#DC2626', icon: 'close-circle' as const };
    default: return { bg: '#F3F4F6', text: '#6B7280', icon: 'help-circle' as const };
  }
};

const HistoriScreen = ({ navigation }: any) => {
  const totalHadir = mockHistori.filter(h => h.status === 'Hadir').length;
  const persentase = Math.round((totalHadir / mockHistori.length) * 100);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Histori Kehadiran</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{mockHistori.length}</Text>
            <Text style={styles.summaryLabel}>Total Sesi</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: colors.primary }]}>{totalHadir}</Text>
            <Text style={styles.summaryLabel}>Hadir</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: persentase >= 75 ? colors.primary : '#EF4444' }]}>{persentase}%</Text>
            <Text style={styles.summaryLabel}>Persentase</Text>
          </View>
        </View>

        {/* List Histori */}
        {mockHistori.map((item) => {
          const statusStyle = getStatusStyle(item.status);
          return (
            <View key={item.id} style={styles.card}>
              <View style={[styles.statusIcon, { backgroundColor: statusStyle.bg }]}>
                <Ionicons name={statusStyle.icon} size={24} color={statusStyle.text} />
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.matkulText}>{item.matkul}</Text>
                <Text style={styles.dateText}>{item.tanggal}</Text>
              </View>
              <View style={styles.cardRight}>
                <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                  <Text style={[styles.statusText, { color: statusStyle.text }]}>{item.status}</Text>
                </View>
                {item.jam !== '-' && <Text style={styles.jamText}>{item.jam}</Text>}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: {
    backgroundColor: colors.primary,
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
    paddingBottom: 25,
    paddingHorizontal: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: { color: '#FFF', fontSize: 22, fontWeight: 'bold' },
  content: { padding: 20, paddingBottom: 100 },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryValue: { fontSize: 24, fontWeight: '900', color: '#0F172A', marginBottom: 4 },
  summaryLabel: { fontSize: 12, color: '#64748B' },
  summaryDivider: { width: 1, backgroundColor: '#E5E7EB' },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 15,
    marginBottom: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  statusIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardContent: { flex: 1 },
  matkulText: { fontSize: 14, fontWeight: 'bold', color: '#0F172A', marginBottom: 3 },
  dateText: { fontSize: 12, color: '#94A3B8' },
  cardRight: { alignItems: 'flex-end' },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 4,
  },
  statusText: { fontSize: 11, fontWeight: 'bold' },
  jamText: { fontSize: 11, color: '#94A3B8' },
});

export default HistoriScreen;

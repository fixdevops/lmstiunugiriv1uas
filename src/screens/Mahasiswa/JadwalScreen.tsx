import React from 'react';
import { View, Text, StyleSheet, ScrollView, Platform } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { mockJadwal, getMatkulById, getDosenById } from '../../data/mockData';

const hariUrutan = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];

const JadwalScreen = () => {
  const jadwalByHari = hariUrutan.map(hari => ({
    hari,
    items: mockJadwal.filter(j => j.hari === hari),
  })).filter(g => g.items.length > 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Jadwal Kuliah</Text>
        <Text style={styles.headerSub}>Semester 4 - Kelas 4A</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {jadwalByHari.map((group) => (
          <View key={group.hari} style={styles.daySection}>
            <Text style={styles.dayTitle}>{group.hari}</Text>
            {group.items.map((jadwal) => {
              const matkul = getMatkulById(jadwal.matkul_id);
              const dosen = getDosenById(jadwal.dosen_id);
              return (
                <View key={jadwal.id} style={styles.card}>
                  <View style={styles.cardLeft} />
                  <View style={styles.cardContent}>
                    <Text style={styles.matkulName}>{matkul?.nama || '-'}</Text>
                    <View style={styles.infoRow}>
                      <Ionicons name="person-outline" size={14} color="#64748B" />
                      <Text style={styles.infoText}>{dosen?.name || '-'}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Ionicons name="time-outline" size={14} color="#64748B" />
                      <Text style={styles.infoText}>{jadwal.jam_mulai} - {jadwal.jam_selesai}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <Ionicons name="location-outline" size={14} color="#64748B" />
                      <Text style={styles.infoText}>{jadwal.ruangan}</Text>
                    </View>
                  </View>
                  <View style={styles.sksBox}>
                    <Text style={styles.sksText}>{matkul?.sks} SKS</Text>
                  </View>
                </View>
              );
            })}
          </View>
        ))}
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
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: { color: '#FFF', fontSize: 22, fontWeight: 'bold' },
  headerSub: { color: '#D1FAE5', fontSize: 14, marginTop: 4 },
  content: { padding: 20, paddingBottom: 100 },
  daySection: { marginBottom: 20 },
  dayTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
    paddingLeft: 5,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardLeft: {
    width: 5,
    backgroundColor: colors.primary,
  },
  cardContent: {
    flex: 1,
    padding: 15,
  },
  matkulName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: '#64748B',
    marginLeft: 8,
  },
  sksBox: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
    backgroundColor: '#ECFDF5',
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
  },
  sksText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.primary,
  },
});

export default JadwalScreen;

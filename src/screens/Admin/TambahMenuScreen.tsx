import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const TambahMenuScreen = ({ navigation }: any) => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Pusat Registrasi</Text>
        <Text style={styles.headerSub}>Pilih entitas yang ingin Anda daftarkan</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <TouchableOpacity 
          style={styles.card} 
          activeOpacity={0.8}
          onPress={() => navigation.navigate('TambahDosenAdmin')}
        >
          <View style={[styles.iconBox, { backgroundColor: '#E0F2FE' }]}>
            <MaterialCommunityIcons name="account-tie" size={32} color="#0284C7" />
          </View>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Daftarkan Dosen</Text>
            <Text style={styles.cardDesc}>Tambah data pengajar baru beserta NIP & Email</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#CBD5E1" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.card} 
          activeOpacity={0.8}
          onPress={() => navigation.navigate('TambahMahasiswaAdmin')}
        >
          <View style={[styles.iconBox, { backgroundColor: '#FEF08A' }]}>
            <MaterialCommunityIcons name="account-group" size={32} color="#CA8A04" />
          </View>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Daftarkan Mahasiswa</Text>
            <Text style={styles.cardDesc}>Tambah data mahasiswa baru beserta NIM</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#CBD5E1" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.card} 
          activeOpacity={0.8}
          onPress={() => navigation.navigate('TambahMatkulAdmin')}
        >
          <View style={[styles.iconBox, { backgroundColor: '#F3E8FF' }]}>
            <MaterialCommunityIcons name="google-classroom" size={32} color="#9333EA" />
          </View>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Daftarkan Mata Kuliah</Text>
            <Text style={styles.cardDesc}>Tambah matkul baru, kode, dan bobot SKS</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#CBD5E1" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.card} 
          activeOpacity={0.8}
          onPress={() => navigation.navigate('PenempatanKelasAdmin')}
        >
          <View style={[styles.iconBox, { backgroundColor: '#ECFDF5' }]}>
            <MaterialCommunityIcons name="google-classroom" size={32} color="#059669" />
          </View>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Atur Kelas Mahasiswa</Text>
            <Text style={styles.cardDesc}>Tentukan mahasiswa masuk ke kelas mana (4A/4B/4C)</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#CBD5E1" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.card} 
          activeOpacity={0.8}
          onPress={() => navigation.navigate('PenugasanDosenAdmin')}
        >
          <View style={[styles.iconBox, { backgroundColor: '#FFFBEB' }]}>
            <MaterialCommunityIcons name="calendar-sync-outline" size={32} color="#D97706" />
          </View>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Buat Jadwal Dosen</Text>
            <Text style={styles.cardDesc}>Tentukan dosen mengajar matkul apa di kelas mana</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#CBD5E1" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.card} 
          activeOpacity={0.8}
          onPress={() => navigation.navigate('PengumumanAdmin')}
        >
          <View style={[styles.iconBox, { backgroundColor: '#FEE2E2' }]}>
            <MaterialCommunityIcons name="bullhorn-outline" size={32} color="#DC2626" />
          </View>
          <View style={styles.cardText}>
            <Text style={styles.cardTitle}>Kirim Pengumuman</Text>
            <Text style={styles.cardDesc}>Broadcast info ke seluruh dosen, mahasiswa, atau semua</Text>
          </View>
          <Ionicons name="chevron-forward" size={24} color="#CBD5E1" />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: {
    backgroundColor: '#064E3B',
    paddingTop: Platform.OS === 'ios' ? 70 : 60,
    paddingBottom: 30,
    paddingHorizontal: 25,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    alignItems: 'center',
  },
  headerTitle: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
  headerSub: { color: '#D1FAE5', fontSize: 14, marginTop: 8 },
  content: { padding: 20, marginTop: 10 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  cardText: { flex: 1 },
  cardTitle: { fontSize: 17, fontWeight: 'bold', color: '#0F172A', marginBottom: 4 },
  cardDesc: { fontSize: 13, color: '#64748B', lineHeight: 18 },
});

export default TambahMenuScreen;

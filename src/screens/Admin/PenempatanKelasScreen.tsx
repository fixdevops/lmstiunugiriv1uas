import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { mockMahasiswa, mockKelas } from '../../data/mockData';

const PenempatanKelasScreen = ({ navigation }: any) => {
  const [selectedMhs, setSelectedMhs] = useState<string | null>(null);
  const [selectedKelas, setSelectedKelas] = useState<string | null>(null);

  const handleSave = () => {
    if (!selectedMhs || !selectedKelas) {
      Alert.alert('Error', 'Silakan pilih Mahasiswa dan Kelas!');
      return;
    }
    Alert.alert('Sukses', 'Mahasiswa berhasil dimasukkan ke kelas tersebut!', [
      { text: 'OK', onPress: () => navigation.goBack() }
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Penempatan Kelas</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>1. Pilih Mahasiswa</Text>
          <View style={styles.pillContainer}>
            {mockMahasiswa.map((mhs) => (
              <TouchableOpacity
                key={mhs.id}
                style={[styles.pill, selectedMhs === mhs.id && styles.pillSelected]}
                onPress={() => setSelectedMhs(mhs.id)}
              >
                <Text style={[styles.pillText, selectedMhs === mhs.id && styles.pillTextSelected]}>
                  {mhs.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.formTitle, { marginTop: 20 }]}>2. Pilih Kelas Tujuan</Text>
          <View style={styles.pillContainer}>
            {mockKelas.map((kelas) => (
              <TouchableOpacity
                key={kelas.id}
                style={[styles.pill, selectedKelas === kelas.id && styles.pillSelectedKelas]}
                onPress={() => setSelectedKelas(kelas.id)}
              >
                <Text style={[styles.pillText, selectedKelas === kelas.id && styles.pillTextSelected]}>
                  Kelas {kelas.nama}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.simpanBtn} onPress={handleSave} activeOpacity={0.8}>
            <Ionicons name="checkmark-circle-outline" size={20} color="#FFF" style={{ marginRight: 8 }} />
            <Text style={styles.simpanBtnText}>Simpan Penempatan</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: {
    backgroundColor: '#064E3B',
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  backBtn: { padding: 5 },
  headerTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  content: { padding: 20 },
  formCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 15,
  },
  pillContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  pill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pillSelected: {
    backgroundColor: '#0284C7',
    borderColor: '#0284C7',
  },
  pillSelectedKelas: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  pillText: { color: '#475569', fontSize: 14, fontWeight: '600' },
  pillTextSelected: { color: '#FFF' },
  simpanBtn: {
    backgroundColor: '#064E3B',
    flexDirection: 'row',
    paddingVertical: 16,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  simpanBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
});

export default PenempatanKelasScreen;

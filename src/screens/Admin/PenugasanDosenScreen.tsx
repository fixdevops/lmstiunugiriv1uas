import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform, ScrollView, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { mockDosen, mockMatkul, mockKelas } from '../../data/mockData';

const PenugasanDosenScreen = ({ navigation }: any) => {
  const [selectedDosen, setSelectedDosen] = useState<string | null>(null);
  const [selectedMatkul, setSelectedMatkul] = useState<string | null>(null);
  const [selectedKelas, setSelectedKelas] = useState<string | null>(null);
  const [hari, setHari] = useState('');
  const [jam, setJam] = useState('');
  const [ruangan, setRuangan] = useState('');
  const [isMatkulDropdownOpen, setIsMatkulDropdownOpen] = useState(false);

  const handleSave = () => {
    if (!selectedDosen || !selectedMatkul || !selectedKelas || !hari || !jam || !ruangan) {
      Alert.alert('Error', 'Semua pilihan dan input harus diisi!');
      return;
    }
    Alert.alert('Sukses', 'Jadwal dan penugasan dosen berhasil dibuat!', [
      { text: 'OK', onPress: () => navigation.goBack() }
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Jadwal & Penugasan</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>1. Pilih Dosen Pengajar</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollRow}>
            {mockDosen.map((dosen) => (
              <TouchableOpacity
                key={dosen.id}
                style={[styles.pill, selectedDosen === dosen.id && styles.pillSelected]}
                onPress={() => setSelectedDosen(dosen.id)}
              >
                <Text style={[styles.pillText, selectedDosen === dosen.id && styles.pillTextSelected]}>
                  {dosen.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.formTitle}>2. Pilih Mata Kuliah</Text>
          <TouchableOpacity
            style={[styles.ddSelector, isMatkulDropdownOpen && styles.ddSelectorActive]}
            onPress={() => setIsMatkulDropdownOpen(prev => !prev)}
            activeOpacity={0.8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <Ionicons name="book-outline" size={18} color="#475569" style={{ marginRight: 10 }} />
              <Text style={styles.ddSelectorText}>
                {selectedMatkul
                  ? mockMatkul.find(m => m.id === selectedMatkul)?.nama ?? 'Pilih Mata Kuliah...'
                  : 'Pilih Mata Kuliah...'}
              </Text>
            </View>
            <Ionicons
              name={isMatkulDropdownOpen ? 'chevron-up' : 'chevron-down'}
              size={18}
              color="#475569"
            />
          </TouchableOpacity>
          {isMatkulDropdownOpen && (
            <View style={styles.ddList}>
              {mockMatkul.map((mk) => {
                const isSelected = selectedMatkul === mk.id;
                return (
                  <TouchableOpacity
                    key={mk.id}
                    style={[styles.ddItem, isSelected && styles.ddItemActive]}
                    onPress={() => {
                      setSelectedMatkul(mk.id);
                      setIsMatkulDropdownOpen(false);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.ddItemText, isSelected && styles.ddItemTextActive]}>
                      {mk.nama}
                    </Text>
                    {isSelected && <Ionicons name="checkmark" size={18} color="#064E3B" />}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          <Text style={styles.formTitle}>3. Pilih Kelas</Text>
          <View style={styles.pillContainer}>
            {mockKelas.map((kelas) => (
              <TouchableOpacity
                key={kelas.id}
                style={[styles.pill, selectedKelas === kelas.id && styles.pillSelected]}
                onPress={() => setSelectedKelas(kelas.id)}
              >
                <Text style={[styles.pillText, selectedKelas === kelas.id && styles.pillTextSelected]}>
                  Kelas {kelas.nama}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.formTitle, { marginTop: 10 }]}>4. Detail Waktu & Tempat</Text>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Hari</Text>
            <TextInput style={styles.input} placeholder="Cth: Senin" value={hari} onChangeText={setHari} />
          </View>
          <View style={styles.rowInputs}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
              <Text style={styles.label}>Jam Mulai-Selesai</Text>
              <TextInput style={styles.input} placeholder="08:00 - 10:30" value={jam} onChangeText={setJam} />
            </View>
            <View style={[styles.inputGroup, { flex: 1, marginLeft: 10 }]}>
              <Text style={styles.label}>Ruangan</Text>
              <TextInput style={styles.input} placeholder="Lab Komputer 1" value={ruangan} onChangeText={setRuangan} />
            </View>
          </View>

          <TouchableOpacity style={styles.simpanBtn} onPress={handleSave} activeOpacity={0.8}>
            <Ionicons name="calendar-outline" size={20} color="#FFF" style={{ marginRight: 8 }} />
            <Text style={styles.simpanBtnText}>Buat Jadwal Mengajar</Text>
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
  formTitle: { fontSize: 16, fontWeight: 'bold', color: '#0F172A', marginBottom: 15 },
  scrollRow: { marginBottom: 20 },
  pillContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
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
  pillSelected: { backgroundColor: '#0284C7', borderColor: '#0284C7' },
  pillText: { color: '#475569', fontSize: 14, fontWeight: '600' },
  pillTextSelected: { color: '#FFF' },
  inputGroup: { marginBottom: 15 },
  rowInputs: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontSize: 13, color: '#475569', marginBottom: 6, fontWeight: '600' },
  input: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, padding: 12, fontSize: 14, color: '#0F172A' },
  simpanBtn: {
    backgroundColor: '#064E3B',
    flexDirection: 'row',
    paddingVertical: 16,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  simpanBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
  // Dropdown styles
  ddSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 14,
    marginBottom: 4,
  },
  ddSelectorActive: {
    borderColor: '#064E3B',
    backgroundColor: '#FFF',
  },
  ddSelectorText: {
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '500',
  },
  ddList: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    marginBottom: 20,
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 4,
  },
  ddItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  ddItemActive: { backgroundColor: '#ECFDF5' },
  ddItemText: { fontSize: 14, color: '#475569', fontWeight: '500', flex: 1 },
  ddItemTextActive: { color: '#064E3B', fontWeight: '700' },
});

export default PenugasanDosenScreen;

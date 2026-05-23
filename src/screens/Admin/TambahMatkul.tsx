import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { mockMatkul } from '../../data/mockData';

const TambahMatkulScreen = ({ navigation }: any) => {
  const [formData, setFormData] = useState({ kode: '', nama: '', sks: '', semester: '' });
  const [isManualKode, setIsManualKode] = useState(false);

  // Helper untuk generate kode otomatis
  const generateMatkulCode = (semesterVal: string) => {
    if (!semesterVal) return '';
    const semNum = parseInt(semesterVal);
    if (isNaN(semNum)) return '';
    
    // Hitung berapa matkul di semester ini yang ada di mockData global
    const countInSemester = mockMatkul.filter(m => m.semester === semNum).length;
    const nextNum = countInSemester + 1;
    const padNum = nextNum < 10 ? `0${nextNum}` : `${nextNum}`;
    return `IF${semNum}${padNum}`;
  };

  const handleSemesterChange = (text: string) => {
    const cleanText = text.replace(/[^0-9]/g, ''); // Hanya angka
    setFormData(prev => {
      let nextKode = prev.kode;
      if (!isManualKode) {
        nextKode = generateMatkulCode(cleanText);
      }
      return { ...prev, semester: cleanText, kode: nextKode };
    });
  };

  const handleKodeChange = (text: string) => {
    setIsManualKode(true);
    setFormData(prev => ({ ...prev, kode: text }));
  };

  const handleSave = () => {
    if (!formData.kode || !formData.nama || !formData.sks || !formData.semester) {
      Alert.alert('Error', 'Semua field harus diisi!');
      return;
    }

    // Tambahkan ke database mockData global
    mockMatkul.push({
      id: `mk${mockMatkul.length + 1}_${Date.now()}`,
      kode: formData.kode,
      nama: formData.nama,
      sks: parseInt(formData.sks) || 3,
      semester: parseInt(formData.semester) || 4,
    });
    
    Alert.alert('Sukses ✓', `Mata Kuliah "${formData.nama}" (${formData.kode}) berhasil ditambahkan!`, [
      { text: 'OK', onPress: () => navigation.goBack() }
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tambah Mata Kuliah</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Data Matkul & SKS</Text>

          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Kode Mata Kuliah</Text>
              {!isManualKode && formData.semester ? (
                <View style={styles.autoBadge}>
                  <Ionicons name="sparkles" size={10} color="#059669" style={{ marginRight: 3 }} />
                  <Text style={styles.autoBadgeText}>Otomatis</Text>
                </View>
              ) : null}
            </View>
            <TextInput
              style={[styles.input, (!isManualKode && !!formData.semester) ? styles.autoInput : null]}
              placeholder="Cth: IF401"
              value={formData.kode}
              onChangeText={handleKodeChange}
              autoCapitalize="characters"
            />
            {!isManualKode && formData.semester ? (
              <Text style={styles.hintText}>Kode dibuat otomatis. Ketik langsung jika ingin mengubah manual.</Text>
            ) : null}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nama Mata Kuliah</Text>
            <TextInput
              style={styles.input}
              placeholder="Cth: Rekayasa Perangkat Lunak"
              value={formData.nama}
              onChangeText={(text) => setFormData(prev => ({ ...prev, nama: text }))}
            />
          </View>

          <View style={styles.rowInputs}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
              <Text style={styles.label}>Bobot SKS</Text>
              <TextInput
                style={styles.input}
                placeholder="Cth: 3"
                value={formData.sks}
                onChangeText={(text) => setFormData(prev => ({ ...prev, sks: text.replace(/[^0-9]/g, '') }))}
                keyboardType="numeric"
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1, marginLeft: 10 }]}>
              <Text style={styles.label}>Semester</Text>
              <TextInput
                style={styles.input}
                placeholder="Cth: 4"
                value={formData.semester}
                onChangeText={handleSemesterChange}
                keyboardType="numeric"
              />
            </View>
          </View>

          <TouchableOpacity style={styles.simpanBtn} onPress={handleSave} activeOpacity={0.8}>
            <Ionicons name="save-outline" size={20} color="#FFF" style={{ marginRight: 8 }} />
            <Text style={styles.simpanBtnText}>Simpan Mata Kuliah</Text>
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
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 25,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 15,
  },
  inputGroup: { marginBottom: 20 },
  rowInputs: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontSize: 14, color: '#475569', marginBottom: 8, fontWeight: '600' },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 15,
    fontSize: 15,
    color: '#0F172A',
  },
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
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  autoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  autoBadgeText: {
    color: '#065F46',
    fontSize: 10,
    fontWeight: 'bold',
  },
  autoInput: {
    borderColor: '#A7F3D0',
    backgroundColor: '#ECFDF5',
  },
  hintText: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 5,
  },
});

export default TambahMatkulScreen;

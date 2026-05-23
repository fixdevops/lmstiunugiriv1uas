import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { mockKelas, mockMahasiswa } from '../../data/mockData';

const TambahMahasiswaScreen = ({ navigation, route }: any) => {
  const [formData, setFormData] = useState({ name: '', nim: '', email: '' });
  const [selectedKelas, setSelectedKelas] = useState<string | null>(null);

  const handleSave = () => {
    if (!formData.name || !formData.nim || !formData.email) {
      Alert.alert('Error', 'Semua field harus diisi!');
      return;
    }
    if (!selectedKelas) {
      Alert.alert('Error', 'Pilih kelas untuk mahasiswa ini!');
      return;
    }

    const kelasNama = mockKelas.find(k => k.id === selectedKelas)?.nama;
    
    // Buat mahasiswa baru dan masukkan ke data mock global
    const newId = `m${mockMahasiswa.length + 1}_${Date.now()}`;
    mockMahasiswa.push({
      id: newId,
      name: formData.name,
      nim_nip: formData.nim,
      email: formData.email,
      role: 'mahasiswa',
      kelas_id: selectedKelas,
    });

    Alert.alert(
      'Sukses ✓',
      `Mahasiswa "${formData.name}" berhasil didaftarkan ke Kelas ${kelasNama}!`,
      [{ text: 'OK', onPress: () => navigation.goBack() }]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tambah Mahasiswa</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Data Mahasiswa Baru</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>NIM (Nomor Induk Mahasiswa)</Text>
            <TextInput
              style={styles.input}
              placeholder="Masukkan NIM"
              value={formData.nim}
              onChangeText={(text) => setFormData(prev => ({ ...prev, nim: text }))}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nama Lengkap</Text>
            <TextInput
              style={styles.input}
              placeholder="Cth: Andi Pratama"
              value={formData.name}
              onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Alamat Email</Text>
            <TextInput
              style={styles.input}
              placeholder="andi@mhs.ac.id"
              value={formData.email}
              onChangeText={(text) => setFormData(prev => ({ ...prev, email: text }))}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          {/* Pilih Kelas */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Pilih Kelas</Text>
            <View style={styles.kelasRow}>
              {mockKelas.map((kelas) => (
                <TouchableOpacity
                  key={kelas.id}
                  style={[
                    styles.kelasOption,
                    selectedKelas === kelas.id && styles.kelasOptionActive,
                  ]}
                  onPress={() => setSelectedKelas(kelas.id)}
                  activeOpacity={0.8}
                >
                  <Text style={[
                    styles.kelasOptionText,
                    selectedKelas === kelas.id && styles.kelasOptionTextActive,
                  ]}>
                    Kelas {kelas.nama}
                  </Text>
                  {selectedKelas === kelas.id && (
                    <Ionicons name="checkmark-circle" size={18} color="#FFF" style={{ marginLeft: 6 }} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
            {selectedKelas && (
              <View style={styles.kelasInfoBox}>
                <Ionicons name="information-circle-outline" size={16} color="#059669" />
                <Text style={styles.kelasInfoText}>
                  Mahasiswa akan masuk ke Kelas {mockKelas.find(k => k.id === selectedKelas)?.nama}
                </Text>
              </View>
            )}
          </View>

          <TouchableOpacity style={styles.simpanBtn} onPress={handleSave} activeOpacity={0.8}>
            <Ionicons name="save-outline" size={20} color="#FFF" style={{ marginRight: 8 }} />
            <Text style={styles.simpanBtnText}>Simpan Data Mahasiswa</Text>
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
  kelasRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -5,
  },
  kelasOption: {
    flex: 1,
    minWidth: '28%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
    marginHorizontal: 5,
    marginVertical: 5,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  kelasOptionActive: {
    backgroundColor: '#064E3B',
    borderColor: '#064E3B',
  },
  kelasOptionText: {
    color: '#475569',
    fontWeight: '600',
    fontSize: 14,
  },
  kelasOptionTextActive: {
    color: '#FFF',
  },
  kelasInfoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  kelasInfoText: {
    color: '#047857',
    fontSize: 13,
    fontWeight: '500',
    marginLeft: 6,
  },
});

export default TambahMahasiswaScreen;

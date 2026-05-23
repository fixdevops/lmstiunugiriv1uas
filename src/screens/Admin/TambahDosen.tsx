import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { mockKelas, mockDosen, mockMatkul } from '../../data/mockData';

const TambahDosenScreen = ({ navigation }: any) => {
  const [formData, setFormData] = useState({ name: '', nim_nip: '', email: '' });
  const [selectedKelasList, setSelectedKelasList] = useState<string[]>([]);
  const [selectedMatkulList, setSelectedMatkulList] = useState<string[]>([]);
  const [isMatkulDropdownOpen, setIsMatkulDropdownOpen] = useState(false);

  const toggleKelas = (id: string) => {
    if (selectedKelasList.includes(id)) {
      setSelectedKelasList(prev => prev.filter(k => k !== id));
    } else {
      setSelectedKelasList(prev => [...prev, id]);
    }
  };

  const toggleMatkul = (id: string) => {
    if (selectedMatkulList.includes(id)) {
      setSelectedMatkulList(prev => prev.filter(m => m !== id));
    } else {
      setSelectedMatkulList(prev => [...prev, id]);
    }
  };

  const handleSave = () => {
    if (!formData.name || !formData.nim_nip || !formData.email) {
      Alert.alert('Error', 'Semua field harus diisi!');
      return;
    }
    if (selectedKelasList.length === 0) {
      Alert.alert('Error', 'Pilih minimal satu kelas yang akan diampu oleh dosen ini!');
      return;
    }
    if (selectedMatkulList.length === 0) {
      Alert.alert('Error', 'Pilih minimal satu mata kuliah yang diampu oleh dosen ini!');
      return;
    }

    // Buat data dosen baru dan daftarkan secara global
    const newId = `d${mockDosen.length + 1}_${Date.now()}`;
    mockDosen.push({
      id: newId,
      name: formData.name,
      nim_nip: formData.nim_nip,
      email: formData.email,
      role: 'dosen',
      kelas_ids: selectedKelasList,
      matkul_ids: selectedMatkulList,
    });

    const kelasTerpilihNama = selectedKelasList
      .map(id => mockKelas.find(k => k.id === id)?.nama)
      .filter(Boolean)
      .join(', ');
    
    Alert.alert('Sukses ✓', `Dosen "${formData.name}" berhasil didaftarkan mengampu Kelas: ${kelasTerpilihNama}!`, [
      { text: 'OK', onPress: () => navigation.goBack() }
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tambah Dosen</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Data Dosen Baru</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>NIP (Nomor Induk Pegawai)</Text>
            <TextInput
              style={styles.input}
              placeholder="Masukkan NIP dosen"
              value={formData.nim_nip}
              onChangeText={(text) => setFormData(prev => ({ ...prev, nim_nip: text }))}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nama Lengkap & Gelar</Text>
            <TextInput
              style={styles.input}
              placeholder="Cth: Dr. Budi Santoso, M.Kom"
              value={formData.name}
              onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Alamat Email</Text>
            <TextInput
              style={styles.input}
              placeholder="budi@lms.ac.id"
              value={formData.email}
              onChangeText={(text) => setFormData(prev => ({ ...prev, email: text }))}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          {/* Pilih Kelas (Multi-select) */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Pilih Kelas yang Diampu (Bisa Pilih Banyak)</Text>
            <View style={styles.kelasRow}>
              {mockKelas.map((kelas) => {
                const isSelected = selectedKelasList.includes(kelas.id);
                return (
                  <TouchableOpacity
                    key={kelas.id}
                    style={[
                      styles.kelasOption,
                      isSelected && styles.kelasOptionActive,
                    ]}
                    onPress={() => toggleKelas(kelas.id)}
                    activeOpacity={0.8}
                  >
                    <Text style={[
                      styles.kelasOptionText,
                      isSelected && styles.kelasOptionTextActive,
                    ]}>
                      Kelas {kelas.nama}
                    </Text>
                    {isSelected && (
                      <Ionicons name="checkmark-circle" size={18} color="#FFF" style={{ marginLeft: 6 }} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
            {selectedKelasList.length > 0 && (
              <View style={styles.kelasInfoBox}>
                <Ionicons name="information-circle-outline" size={16} color="#059669" />
                <Text style={styles.kelasInfoText}>
                  Dosen diatur mengampu {selectedKelasList.length} kelas sekaligus.
                </Text>
              </View>
            )}
          </View>

          {/* Pilih Mata Kuliah (Multi-select Dropdown) */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Pilih Mata Kuliah yang Diampu (Bisa Pilih Banyak)</Text>
            <TouchableOpacity 
              style={[styles.dropdownSelector, isMatkulDropdownOpen && styles.dropdownSelectorActive]} 
              onPress={() => setIsMatkulDropdownOpen(prev => !prev)}
              activeOpacity={0.8}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                <Ionicons name="book-outline" size={20} color="#475569" style={{ marginRight: 10 }} />
                <Text style={styles.dropdownSelectorText}>
                  {selectedMatkulList.length === 0 
                    ? "Pilih Mata Kuliah..." 
                    : `${selectedMatkulList.length} Mata Kuliah Terpilih`
                  }
                </Text>
              </View>
              <Ionicons 
                name={isMatkulDropdownOpen ? "chevron-up" : "chevron-down"} 
                size={20} 
                color="#475569" 
              />
            </TouchableOpacity>

            {isMatkulDropdownOpen && (
              <View style={styles.dropdownListContainer}>
                {mockMatkul.map((matkul) => {
                  const isSelected = selectedMatkulList.includes(matkul.id);
                  return (
                    <TouchableOpacity
                      key={matkul.id}
                      style={[
                        styles.dropdownItem,
                        isSelected && styles.dropdownItemActive,
                      ]}
                      onPress={() => toggleMatkul(matkul.id)}
                      activeOpacity={0.8}
                    >
                      <Text style={[
                        styles.dropdownItemText,
                        isSelected && styles.dropdownItemTextActive,
                      ]}>
                        {matkul.nama} ({matkul.kode})
                      </Text>
                      {isSelected ? (
                        <Ionicons name="checkmark" size={18} color="#064E3B" />
                      ) : (
                        <View style={styles.checkboxPlaceholder} />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {selectedMatkulList.length > 0 && (
              <View style={styles.selectedMatkulNamesRow}>
                {selectedMatkulList.map((id) => {
                  const name = mockMatkul.find(m => m.id === id)?.nama;
                  return (
                    <View key={id} style={styles.selectedMatkulTag}>
                      <Text style={styles.selectedMatkulTagText}>{name}</Text>
                      <TouchableOpacity onPress={() => toggleMatkul(id)}>
                        <Ionicons name="close-circle" size={16} color="#047857" style={{ marginLeft: 6 }} />
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          <TouchableOpacity style={styles.simpanBtn} onPress={handleSave} activeOpacity={0.8}>
            <Ionicons name="save-outline" size={20} color="#FFF" style={{ marginRight: 8 }} />
            <Text style={styles.simpanBtnText}>Simpan Data Dosen</Text>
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
  backBtn: {
    padding: 5,
  },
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
  dropdownSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 15,
  },
  dropdownSelectorActive: {
    borderColor: '#064E3B',
    backgroundColor: '#FFF',
  },
  dropdownSelectorText: {
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '500',
  },
  dropdownListContainer: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    marginTop: 8,
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    maxHeight: 250,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownItemActive: {
    backgroundColor: '#ECFDF5',
  },
  dropdownItemText: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '500',
    flex: 1,
  },
  dropdownItemTextActive: {
    color: '#064E3B',
    fontWeight: '600',
  },
  checkboxPlaceholder: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
  },
  selectedMatkulNamesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    marginHorizontal: -4,
  },
  selectedMatkulTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginHorizontal: 4,
    marginVertical: 4,
  },
  selectedMatkulTagText: {
    color: '#047857',
    fontSize: 13,
    fontWeight: '600',
  },
});

export default TambahDosenScreen;

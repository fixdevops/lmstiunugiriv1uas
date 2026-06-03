import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Platform, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AdminScreenHeader from '../../components/AdminScreenHeader';
import { generateNextMatkulCode, createMatkulAdmin } from '../../services/lmsApi';
import { showSuccess } from '../../utils/alertUtils';

const TambahMatkulScreen = ({ navigation }: any) => {
  const [formData, setFormData] = useState({ kode: '', nama: '', sks: '', semester: '' });
  const [isManualKode, setIsManualKode] = useState(false);

  const handleSemesterChange = (text: string) => {
    const cleanText = text.replace(/[^0-9]/g, '');
    setFormData((prev) => ({ ...prev, semester: cleanText }));
    if (!isManualKode && cleanText) {
      const semNum = parseInt(cleanText, 10);
      if (!isNaN(semNum)) {
        generateNextMatkulCode(semNum).then((kode) => {
          setFormData((prev) => ({ ...prev, kode }));
        });
      }
    }
  };

  const handleKodeChange = (text: string) => {
    setIsManualKode(true);
    setFormData(prev => ({ ...prev, kode: text }));
  };

  const handleSave = async () => {
    try {
      const message = await createMatkulAdmin(formData);
      showSuccess(message, () => navigation.goBack());
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Gagal menyimpan mata kuliah.');
    }
  };

  return (
    <View style={styles.container}>
      <AdminScreenHeader title="Tambah Mata Kuliah" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Data Mata Kuliah</Text>

          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Kode Mata Kuliah</Text>
              {!isManualKode && formData.semester ? (
                <Text style={styles.autoBadgeText}>Dibuat Otomatis</Text>
              ) : null}
            </View>
            <TextInput
              style={[styles.input, (!isManualKode && !!formData.semester) && styles.autoInput]}
              placeholder="Cth: IF401"
              placeholderTextColor="#94A3B8"
              value={formData.kode}
              onChangeText={handleKodeChange}
              autoCapitalize="characters"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nama Mata Kuliah</Text>
            <TextInput
              style={styles.input}
              placeholder="Cth: Rekayasa Perangkat Lunak"
              placeholderTextColor="#94A3B8"
              value={formData.nama}
              onChangeText={(text) => setFormData(prev => ({ ...prev, nama: text }))}
            />
          </View>

          <View style={styles.rowInputs}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.label}>Bobot SKS</Text>
              <TextInput
                style={styles.input}
                placeholder="Cth: 3"
                placeholderTextColor="#94A3B8"
                value={formData.sks}
                onChangeText={(text) => setFormData(prev => ({ ...prev, sks: text.replace(/[^0-9]/g, '') }))}
                keyboardType="numeric"
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
              <Text style={styles.label}>Semester</Text>
              <TextInput
                style={styles.input}
                placeholder="Cth: 4"
                placeholderTextColor="#94A3B8"
                value={formData.semester}
                onChangeText={handleSemesterChange}
                keyboardType="numeric"
              />
            </View>
          </View>

          <TouchableOpacity style={styles.simpanBtn} onPress={handleSave} activeOpacity={0.8}>
            <Text style={styles.simpanBtnText}>Simpan Mata Kuliah</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  content: { padding: 20 },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  formTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A', marginBottom: 20 },
  inputGroup: { marginBottom: 20 },
  rowInputs: { flexDirection: 'row', justifyContent: 'space-between' },
  labelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  label: { fontSize: 13, color: '#475569', fontWeight: '600' },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0F172A',
  },
  autoInput: { backgroundColor: '#F8FAFC', color: '#64748B' },
  autoBadgeText: { fontSize: 11, color: '#64748B', fontWeight: '500', fontStyle: 'italic' },
  simpanBtn: {
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  simpanBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
});

export default TambahMatkulScreen;
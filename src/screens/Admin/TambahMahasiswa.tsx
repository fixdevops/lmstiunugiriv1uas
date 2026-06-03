import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AdminScreenHeader from '../../components/AdminScreenHeader';
import { fetchKelas, createMahasiswaAdmin } from '../../services/lmsApi';
import type { Kelas } from '../../types';
import { showSuccess } from '../../utils/alertUtils';

const TambahMahasiswaScreen = ({ navigation }: any) => {
  const [formData, setFormData] = useState({ name: '', nim: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [selectedKelas, setSelectedKelas] = useState<string | null>(null);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchKelas().then(setKelasList).catch(() => {});
    }, [])
  );

  const handleSave = async () => {
    const { name, nim, email, password } = formData;
    if (!name.trim() || !nim.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Peringatan', 'Semua field harus diisi.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      Alert.alert('Email Tidak Valid', 'Format email salah.\nContoh yang benar: nama@domain.com');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Password Terlalu Pendek', 'Password minimal 6 karakter.');
      return;
    }
    if (!selectedKelas) {
      Alert.alert('Peringatan', 'Pilih kelas untuk mahasiswa ini.');
      return;
    }

    setSaving(true);
    try {
      const message = await createMahasiswaAdmin({
        ...formData,
        kelas_id: selectedKelas,
        kelasList,
      });
      showSuccess(message, () => navigation.goBack());
    } catch (e: any) {
      Alert.alert('Gagal Menambah Mahasiswa', e.message || 'Terjadi kesalahan. Coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <AdminScreenHeader title="Tambah Mahasiswa" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Data Mahasiswa Baru</Text>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>NIM</Text>
            <TextInput
              style={styles.input}
              value={formData.nim}
              onChangeText={(text) => setFormData((p) => ({ ...p, nim: text }))}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nama Lengkap</Text>
            <TextInput
              style={styles.input}
              value={formData.name}
              onChangeText={(text) => setFormData((p) => ({ ...p, name: text }))}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={formData.email}
              onChangeText={(text) => setFormData((p) => ({ ...p, email: text }))}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password Login</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Password untuk login mahasiswa"
                value={formData.password}
                onChangeText={(text) => setFormData((p) => ({ ...p, password: text }))}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity
                style={styles.eyeBtn}
                onPress={() => setShowPassword((p) => !p)}
                accessibilityLabel={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              >
                <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={22} color="#64748B" />
              </TouchableOpacity>
            </View>
            <Text style={styles.hint}>Minimal 6 karakter. Berikan ke mahasiswa untuk login ke aplikasi.</Text>
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Kelas</Text>
            <View style={styles.kelasRow}>
              {kelasList.map((kelas) => (
                <TouchableOpacity
                  key={kelas.id}
                  style={[styles.kelasOption, selectedKelas === kelas.id && styles.kelasOptionActive]}
                  onPress={() => setSelectedKelas(kelas.id)}
                >
                  <Text
                    style={[
                      styles.kelasOptionText,
                      selectedKelas === kelas.id && styles.kelasOptionTextActive,
                    ]}
                  >
                    Kelas {kelas.nama}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity style={styles.simpanBtn} onPress={handleSave} disabled={saving}>
            {saving ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.simpanBtnText}>Simpan Data Mahasiswa</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  content: { padding: 20 },
  formCard: { backgroundColor: '#FFF', borderRadius: 16, padding: 24, borderWidth: 1, borderColor: '#E2E8F0' },
  formTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  hint: { fontSize: 12, color: '#64748B', marginTop: 6 },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingRight: 8,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0F172A',
  },
  eyeBtn: { padding: 8 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 13, fontWeight: '600', color: '#475569', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10, padding: 12, fontSize: 14 },
  kelasRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kelasOption: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, borderWidth: 1, borderColor: '#E2E8F0' },
  kelasOptionActive: { backgroundColor: '#10B981', borderColor: '#10B981' },
  kelasOptionText: { color: '#64748B', fontSize: 13 },
  kelasOptionTextActive: { color: '#FFF', fontWeight: '600' },
  simpanBtn: { backgroundColor: '#10B981', padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 12 },
  simpanBtnText: { color: '#FFF', fontWeight: '600' },
});

export default TambahMahasiswaScreen;

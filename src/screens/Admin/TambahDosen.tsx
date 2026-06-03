import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AdminScreenHeader from '../../components/AdminScreenHeader';
import { fetchKelas, fetchMatkul, createDosenAdmin } from '../../services/lmsApi';
import type { Kelas, Matkul } from '../../types';
import { showSuccess } from '../../utils/alertUtils';

const TambahDosenScreen = ({ navigation }: any) => {
  const [formData, setFormData] = useState({ name: '', nim_nip: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [selectedKelasList, setSelectedKelasList] = useState<string[]>([]);
  const [selectedMatkulList, setSelectedMatkulList] = useState<string[]>([]);
  const [isMatkulDropdownOpen, setIsMatkulDropdownOpen] = useState(false);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [matkulList, setMatkulList] = useState<Matkul[]>([]);
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [kelas, matkul] = await Promise.all([fetchKelas(), fetchMatkul()]);
        setKelasList(kelas);
        setMatkulList(matkul);
      })();
    }, [])
  );

  const toggleKelas = (id: string) => {
    setSelectedKelasList((prev) =>
      prev.includes(id) ? prev.filter((k) => k !== id) : [...prev, id]
    );
  };

  const toggleMatkul = (id: string) => {
    setSelectedMatkulList((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    // Validasi dasar di UI
    const { name, nim_nip, email, password } = formData;
    if (!name.trim() || !nim_nip.trim() || !email.trim() || !password.trim()) {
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
    if (selectedKelasList.length === 0) {
      Alert.alert('Peringatan', 'Pilih minimal satu kelas yang diampu.');
      return;
    }
    if (selectedMatkulList.length === 0) {
      Alert.alert('Peringatan', 'Pilih minimal satu mata kuliah yang diampu.');
      return;
    }

    setSaving(true);
    try {
      const message = await createDosenAdmin({
        ...formData,
        kelas_ids: selectedKelasList,
        matkul_ids: selectedMatkulList,
        kelasList,
      });
      showSuccess(message, () => navigation.goBack());
    } catch (e: any) {
      Alert.alert('Gagal Menambah Dosen', e.message || 'Terjadi kesalahan. Coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <AdminScreenHeader title="Tambah Dosen" onBack={() => navigation.goBack()} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Data Dosen Baru</Text>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>NIDN</Text>
            <TextInput
              style={styles.input}
              placeholder="Masukkan NIDN dosen"
              value={formData.nim_nip}
              onChangeText={(text) => setFormData((prev) => ({ ...prev, nim_nip: text }))}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nama Lengkap & Gelar</Text>
            <TextInput
              style={styles.input}
              placeholder="Dr. Budi Santoso, M.Kom"
              value={formData.name}
              onChangeText={(text) => setFormData((prev) => ({ ...prev, name: text }))}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="budi@lms.ac.id"
              value={formData.email}
              onChangeText={(text) => setFormData((prev) => ({ ...prev, email: text }))}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password Login</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Password untuk login dosen"
                value={formData.password}
                onChangeText={(text) => setFormData((prev) => ({ ...prev, password: text }))}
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
            <Text style={styles.hint}>Minimal 6 karakter. Berikan ke dosen untuk login ke aplikasi.</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Kelas yang Diampu</Text>
            <View style={styles.kelasRow}>
              {kelasList.map((kelas) => {
                const isSelected = selectedKelasList.includes(kelas.id);
                return (
                  <TouchableOpacity
                    key={kelas.id}
                    style={[styles.kelasOption, isSelected && styles.kelasOptionActive]}
                    onPress={() => toggleKelas(kelas.id)}
                  >
                    <Text style={[styles.kelasOptionText, isSelected && styles.kelasOptionTextActive]}>
                      Kelas {kelas.nama}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Mata Kuliah</Text>
              {selectedMatkulList.length > 0 && (
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{selectedMatkulList.length} dipilih</Text>
                </View>
              )}
            </View>
            <TouchableOpacity
              style={styles.dropdownSelector}
              onPress={() => setIsMatkulDropdownOpen((p) => !p)}
            >
              <Text style={[styles.dropdownSelectorText, selectedMatkulList.length === 0 && styles.placeholderText]}>
                {selectedMatkulList.length === 0
                  ? 'Pilih Mata Kuliah...'
                  : `${selectedMatkulList.length} mata kuliah terpilih`}
              </Text>
              <Ionicons name={isMatkulDropdownOpen ? 'chevron-up' : 'chevron-down'} size={20} color="#64748B" />
            </TouchableOpacity>
            {isMatkulDropdownOpen && (
              <View style={styles.dropdownListContainer}>
                <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={true}>
                  {matkulList.map((matkul) => {
                    const isSelected = selectedMatkulList.includes(matkul.id);
                    return (
                      <TouchableOpacity
                        key={matkul.id}
                        style={styles.dropdownItem}
                        onPress={() => toggleMatkul(matkul.id)}
                      >
                        <Text style={[styles.dropdownItemText, isSelected && styles.dropdownItemTextActive]}>
                          {matkul.nama} ({matkul.kode})
                        </Text>
                        {isSelected && <Ionicons name="checkmark-circle" size={20} color="#10B981" />}
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}
          </View>

          <TouchableOpacity style={styles.simpanBtn} onPress={handleSave} disabled={saving}>
            {saving ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.simpanBtnText}>Simpan Data Dosen</Text>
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
  formCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 24, borderWidth: 1, borderColor: '#E2E8F0' },
  formTitle: { fontSize: 16, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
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
  label: { fontSize: 13, color: '#475569', marginBottom: 8, fontWeight: '600' },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  countBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  countBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#10B981',
  },
  placeholderText: {
    color: '#94A3B8',
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0F172A',
  },
  kelasRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kelasOption: {
    backgroundColor: '#F8FAFC',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  kelasOptionActive: { backgroundColor: '#10B981', borderColor: '#10B981' },
  kelasOptionText: { color: '#64748B', fontWeight: '500', fontSize: 13 },
  kelasOptionTextActive: { color: '#FFFFFF', fontWeight: '600' },
  dropdownSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
  },
  dropdownSelectorText: { fontSize: 14, color: '#0F172A' },
  dropdownListContainer: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    marginTop: 8,
    maxHeight: 180,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownItemText: { fontSize: 13, color: '#475569', flex: 1, paddingRight: 8 },
  dropdownItemTextActive: { fontWeight: '600', color: '#0F172A' },
  simpanBtn: {
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  simpanBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
});

export default TambahDosenScreen;

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors } from '../../theme/colors';
import { useSupabase } from '../../context/SupabaseContext';

type NavProp = NativeStackNavigationProp<any>;

const NewPasswordScreen = () => {
  const navigation = useNavigation<NavProp>();
  const { completeOtpReset } = useSupabase();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSave = async () => {
    if (newPassword.length < 6) {
      setErrorMsg('Password minimal 6 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Konfirmasi password tidak cocok.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      await completeOtpReset(newPassword);
      // Kembali ke Login dan tampilkan pesan sukses
      navigation.reset({ index: 0, routes: [{ name: 'Login', params: { pwdChanged: true } }] });
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : 'Gagal menyimpan password baru.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Icon */}
        <View style={styles.iconWrap}>
          <View style={styles.iconCircle}>
            <Ionicons name="lock-closed-outline" size={36} color={colors.primary} />
          </View>
        </View>

        <Text style={styles.title}>Buat Password Baru</Text>
        <Text style={styles.subtitle}>
          Verifikasi berhasil. Masukkan password baru untuk akun Anda.
        </Text>

        {/* Password Baru */}
        <Text style={styles.label}>Password Baru</Text>
        <View style={styles.pwdRow}>
          <TextInput
            style={styles.pwdInput}
            placeholder="Minimal 6 karakter"
            placeholderTextColor="#94A3B8"
            value={newPassword}
            onChangeText={(t) => { setNewPassword(t); setErrorMsg(null); }}
            secureTextEntry={!showNew}
            editable={!loading}
            autoFocus
          />
          <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowNew(p => !p)}>
            <Ionicons name={showNew ? 'eye-off-outline' : 'eye-outline'} size={20} color="#94A3B8" />
          </TouchableOpacity>
        </View>

        {/* Konfirmasi */}
        <Text style={styles.label}>Konfirmasi Password</Text>
        <View style={styles.pwdRow}>
          <TextInput
            style={styles.pwdInput}
            placeholder="Ulangi password baru"
            placeholderTextColor="#94A3B8"
            value={confirmPassword}
            onChangeText={(t) => { setConfirmPassword(t); setErrorMsg(null); }}
            secureTextEntry={!showConfirm}
            editable={!loading}
          />
          <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowConfirm(p => !p)}>
            <Ionicons name={showConfirm ? 'eye-off-outline' : 'eye-outline'} size={20} color="#94A3B8" />
          </TouchableOpacity>
        </View>

        {/* Indikator kekuatan password */}
        {newPassword.length > 0 && (
          <View style={styles.strengthRow}>
            <View style={[styles.strengthBar, { backgroundColor: newPassword.length >= 8 ? '#10B981' : newPassword.length >= 6 ? '#F59E0B' : '#EF4444' }]} />
            <Text style={styles.strengthText}>
              {newPassword.length >= 8 ? 'Kuat' : newPassword.length >= 6 ? 'Cukup' : 'Lemah'}
            </Text>
          </View>
        )}

        {errorMsg ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle-outline" size={16} color="#B91C1C" />
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[styles.btn, loading && styles.btnDisabled]}
          onPress={handleSave}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color="#FFF" />
            : <Text style={styles.btnText}>Simpan Password</Text>
          }
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: 24, paddingTop: Platform.OS === 'ios' ? 80 : 60 },
  iconWrap: { alignItems: 'center', marginBottom: 24 },
  iconCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#A7F3D0',
  },
  title: { fontSize: 24, fontWeight: '800', color: '#0F172A', marginBottom: 10 },
  subtitle: { fontSize: 14, color: '#64748B', lineHeight: 22, marginBottom: 28 },
  label: { fontSize: 13, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  pwdRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: '#CBD5E1', borderRadius: 12,
    backgroundColor: '#fff', marginBottom: 16,
  },
  pwdInput: { flex: 1, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, color: '#0F172A' },
  eyeBtn: { paddingHorizontal: 14, paddingVertical: 14 },
  strengthRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: -8, marginBottom: 16 },
  strengthBar: { height: 4, flex: 1, borderRadius: 2 },
  strengthText: { fontSize: 12, fontWeight: '600', color: '#64748B', width: 40 },
  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA',
    borderRadius: 10, padding: 12, marginBottom: 16,
  },
  errorText: { color: '#B91C1C', fontSize: 13, flex: 1 },
  btn: {
    backgroundColor: colors.primary, padding: 16,
    borderRadius: 12, alignItems: 'center', marginTop: 4,
  },
  btnDisabled: { opacity: 0.7 },
  btnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
});

export default NewPasswordScreen;

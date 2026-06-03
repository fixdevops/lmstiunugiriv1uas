import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput, Image,
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors } from '../../theme/colors';
import { cardShadow } from '../../theme/shadows';
import { useSupabase } from '../../context/SupabaseContext';
import { EmailNotConfirmedError } from '../../context/SupabaseContext';
import { resendVerificationEmail } from '../../services/authApi';
import {
  getBiometricStatus, getBiometricCredentials, authenticateWithBiometric,
} from '../../services/biometricService';

const loginIcon = require('../../../assets/icone/iconLogin.png');

type NavProp = NativeStackNavigationProp<any>;

const LoginScreen = () => {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<any>();
  const { login } = useSupabase();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingBio, setLoadingBio] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [bioAvailable, setBioAvailable] = useState(false);

  // Email belum diverifikasi
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null);
  const [resendLoading, setResendLoading] = useState(false);

  // Tampilkan banner sukses jika baru saja ganti password
  const [pwdChangedBanner, setPwdChangedBanner] = useState(false);

  useEffect(() => {
    if (route.params?.pwdChanged) {
      setPwdChangedBanner(true);
      // Auto-hilang setelah 4 detik
      const t = setTimeout(() => setPwdChangedBanner(false), 4000);
      return () => clearTimeout(t);
    }
  }, [route.params?.pwdChanged]);

  // Cek apakah biometrik tersedia & sudah diaktifkan
  useEffect(() => {
    (async () => {
      const status = await getBiometricStatus();
      setBioAvailable(status.available && status.enrolled && status.enabled && !status.isWeb);
    })();
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setErrorMsg('Email dan password wajib diisi.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    setUnconfirmedEmail(null);
    try {
      await login(email, password);
    } catch (e: unknown) {
      if (e instanceof EmailNotConfirmedError) {
        setUnconfirmedEmail(e.email);
      } else {
        const msg = e instanceof Error ? e.message : 'Login gagal. Periksa email dan password.';
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!unconfirmedEmail) return;
    setResendLoading(true);
    try {
      await resendVerificationEmail(unconfirmedEmail);
      Alert.alert(
        'Email Terkirim ✅',
        `Link verifikasi telah dikirim ulang ke:\n${unconfirmedEmail}\n\nPeriksa inbox (dan folder Spam).`
      );
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Gagal kirim email verifikasi.';
      Alert.alert('Gagal', msg);
    } finally {
      setResendLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    setLoadingBio(true);
    setErrorMsg(null);
    try {
      const authResult = await authenticateWithBiometric();
      if (!authResult.success) {
        setErrorMsg('Verifikasi biometrik gagal. Coba lagi.');
        return;
      }
      const creds = await getBiometricCredentials();
      if (!creds) {
        setErrorMsg('Credentials biometrik tidak ditemukan. Aktifkan ulang di Profil.');
        return;
      }
      await login(creds.email, creds.password);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Login biometrik gagal.';
      setErrorMsg(msg);
    } finally {
      setLoadingBio(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >

        {/* Banner password berhasil diubah */}
        {pwdChangedBanner && (
          <View style={styles.successBanner}>
            <Ionicons name="checkmark-circle" size={18} color="#065F46" />
            <Text style={styles.successBannerText}>
              Password berhasil diperbarui. Silakan login dengan password baru.
            </Text>
          </View>
        )}

        <View style={styles.logoContainer}>
          <Image
            source={loginIcon}
            style={styles.logoImage}
            resizeMode="contain"
            accessibilityLabel="Logo aplikasi LMS"
          />
          <Text style={styles.subtitle}>LMS MAHASISWA</Text>
          <Text style={styles.hint}>
            Masuk dengan akun yang didaftarkan admin. Semua data tersimpan di database Supabase
            dan diperbarui secara realtime.
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="email@domain.ac.id"
            placeholderTextColor="#94A3B8"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            editable={!loading}
          />

          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Password akun Anda"
              placeholderTextColor="#94A3B8"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              editable={!loading}
            />
            <TouchableOpacity
              style={styles.eyeIcon}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Text style={styles.eyeText}>{showPassword ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>

          {/* Lupa Password → navigate ke screen terpisah */}
          <TouchableOpacity
            style={styles.forgotPwdBtn}
            onPress={() => navigation.navigate('ForgotPassword')}
          >
            <Text style={styles.forgotPwdText}>Lupa Password?</Text>
          </TouchableOpacity>

          {/* Banner Email Belum Diverifikasi */}
          {unconfirmedEmail ? (
            <View style={styles.verifyBanner}>
              <View style={styles.verifyBannerTop}>
                <Ionicons name="mail-unread-outline" size={20} color="#92400E" />
                <Text style={styles.verifyBannerTitle}>Email Belum Diverifikasi</Text>
              </View>
              <Text style={styles.verifyBannerMsg}>
                Akun <Text style={{ fontWeight: '700' }}>{unconfirmedEmail}</Text> belum diverifikasi.{'\n'}
                Cek inbox email Anda dan klik link verifikasi.
              </Text>
              <TouchableOpacity
                style={styles.resendBtn}
                onPress={handleResendVerification}
                disabled={resendLoading}
              >
                {resendLoading
                  ? <ActivityIndicator size="small" color="#92400E" />
                  : <Text style={styles.resendBtnText}>🔄 Kirim Ulang Email Verifikasi</Text>
                }
              </TouchableOpacity>
            </View>
          ) : null}

          {errorMsg ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.btnText}>Masuk</Text>}
          </TouchableOpacity>

          {/* Tombol biometrik */}
          {bioAvailable && (
            <TouchableOpacity
              style={[styles.bioBtn, loadingBio && styles.btnDisabled]}
              onPress={handleBiometricLogin}
              disabled={loadingBio || loading}
              activeOpacity={0.8}
            >
              {loadingBio ? (
                <ActivityIndicator color={colors.primary} size="small" />
              ) : (
                <>
                  <Ionicons name="finger-print" size={22} color={colors.primary} />
                  <Text style={styles.bioBtnText}>Login dengan Biometrik</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 25, paddingBottom: 40 },
  successBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#ECFDF5', borderWidth: 1, borderColor: '#6EE7B7',
    borderRadius: 10, padding: 12, marginBottom: 16,
  },
  successBannerText: { color: '#065F46', fontSize: 13, flex: 1, fontWeight: '600' },
  logoContainer: { alignItems: 'center', marginBottom: 32 },
  logoImage: { width: 300, height: 300, marginBottom: 0, marginTop: -50 },
  subtitle: { fontSize: 16, color: colors.textSecondary, marginTop: -40, fontWeight: '600' },
  hint: {
    fontSize: 12, color: colors.textSecondary, marginTop: 12,
    textAlign: 'center', lineHeight: 18, paddingHorizontal: 8,
  },
  formContainer: {
    backgroundColor: colors.surface, padding: 20,
    borderRadius: 1, ...cardShadow(3),
  },
  label: { fontSize: 14, color: colors.text, marginBottom: 6, fontWeight: '600' },
  input: {
    borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12,
    marginBottom: 16, fontSize: 15, color: colors.text,
  },
  passwordContainer: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: '#CBD5E1',
    borderRadius: 10, marginBottom: 16,
  },
  passwordInput: { flex: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: colors.text },
  eyeIcon: { paddingHorizontal: 14, paddingVertical: 12 },
  eyeText: { fontSize: 20 },
  btn: {
    backgroundColor: colors.primary, padding: 15,
    borderRadius: 10, alignItems: 'center', marginTop: 8,
  },
  btnDisabled: { opacity: 0.7 },
  btnText: { color: colors.surface, fontWeight: 'bold', fontSize: 16 },
  errorBox: {
    backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA',
    borderRadius: 8, padding: 12, marginBottom: 12,
  },
  errorText: { color: '#B91C1C', fontSize: 13, lineHeight: 18 },
  verifyBanner: {
    backgroundColor: '#FFFBEB', borderWidth: 1, borderColor: '#FCD34D',
    borderRadius: 10, padding: 14, marginBottom: 12, gap: 8,
  },
  verifyBannerTop: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  verifyBannerTitle: { fontSize: 14, fontWeight: '700', color: '#92400E' },
  verifyBannerMsg: { fontSize: 13, color: '#78350F', lineHeight: 19, marginBottom: 10 },
  resendBtn: {
    backgroundColor: '#FEF3C7', borderWidth: 1, borderColor: '#F59E0B',
    borderRadius: 8, paddingVertical: 9, paddingHorizontal: 14, alignItems: 'center',
  },
  resendBtnText: { color: '#92400E', fontSize: 13, fontWeight: '700' },
  bioBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderWidth: 1.5, borderColor: colors.primary,
    borderRadius: 10, padding: 13, marginTop: 10, backgroundColor: '#F0FDF4',
  },
  bioBtnText: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  forgotPwdBtn: { alignSelf: 'flex-end', marginBottom: 16, marginTop: -6 },
  forgotPwdText: { color: colors.primary, fontSize: 13, fontWeight: '600' },
});

export default LoginScreen;

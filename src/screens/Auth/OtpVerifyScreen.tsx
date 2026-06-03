import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors } from '../../theme/colors';
import { useSupabase } from '../../context/SupabaseContext';

type NavProp = NativeStackNavigationProp<any>;

const OtpVerifyScreen = () => {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<any>();
  const { email } = route.params as { email: string };

  const { verifyOtpReset, sendOtpReset } = useSupabase();

  // 6 kotak OTP terpisah (Supabase default kirim 6 digit)
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const inputs = useRef<(TextInput | null)[]>([]);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleChange = (text: string, idx: number) => {
    const val = text.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[idx] = val;
    setOtp(next);
    setErrorMsg(null);
    // Auto fokus ke kotak berikutnya
    if (val && idx < 5) {
      inputs.current[idx + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, idx: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length < 6) {
      setErrorMsg('Masukkan 6 digit kode OTP dari email Anda.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      await verifyOtpReset(email, code);
      navigation.navigate('NewPassword', { email });
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : 'Kode OTP salah atau kadaluarsa.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResendLoading(true);
    setErrorMsg(null);
    try {
      await sendOtpReset(email);
      Alert.alert('Terkirim ✅', `Kode OTP baru telah dikirim ke ${email}`);
      setOtp(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : 'Gagal mengirim ulang kode.');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

        {/* Tombol kembali */}
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>

        {/* Icon */}
        <View style={styles.iconWrap}>
          <View style={styles.iconCircle}>
            <Ionicons name="key-outline" size={36} color={colors.primary} />
          </View>
        </View>

        <Text style={styles.title}>Masukkan Kode OTP</Text>
        <Text style={styles.subtitle}>
          Kode 6 angka telah dikirim ke:{'\n'}
          <Text style={styles.emailText}>{email}</Text>
          {'\n'}Periksa inbox dan folder spam.
        </Text>

        {/* 8 Kotak OTP */}
        <View style={styles.otpRow}>
          {otp.map((val, idx) => (
            <TextInput
              key={idx}
              ref={(r) => { inputs.current[idx] = r; }}
              style={[styles.otpBox, val ? styles.otpBoxFilled : null]}
              value={val}
              onChangeText={(t) => handleChange(t, idx)}
              onKeyPress={(e) => handleKeyPress(e, idx)}
              keyboardType="number-pad"
              maxLength={1}
              editable={!loading}
              selectTextOnFocus
            />
          ))}
        </View>

        {errorMsg ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle-outline" size={16} color="#B91C1C" />
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[styles.btn, loading && styles.btnDisabled]}
          onPress={handleVerify}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color="#FFF" />
            : <Text style={styles.btnText}>Verifikasi</Text>
          }
        </TouchableOpacity>

        {/* Kirim ulang */}
        <View style={styles.resendRow}>
          <Text style={styles.resendLabel}>Tidak menerima kode? </Text>
          <TouchableOpacity onPress={handleResend} disabled={resendLoading}>
            {resendLoading
              ? <ActivityIndicator size="small" color={colors.primary} />
              : <Text style={styles.resendBtn}>Kirim Ulang</Text>
            }
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: 24, paddingTop: Platform.OS === 'ios' ? 56 : 40 },
  backBtn: { marginBottom: 24 },
  iconWrap: { alignItems: 'center', marginBottom: 24 },
  iconCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#A7F3D0',
  },
  title: { fontSize: 24, fontWeight: '800', color: '#0F172A', marginBottom: 10 },
  subtitle: { fontSize: 14, color: '#64748B', lineHeight: 22, marginBottom: 32 },
  emailText: { fontWeight: '700', color: '#0F172A' },
  otpRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    marginBottom: 24, gap: 8,
  },
  otpBox: {
    flex: 1, height: 52, borderRadius: 10,
    borderWidth: 2, borderColor: '#CBD5E1',
    textAlign: 'center', fontSize: 20, fontWeight: '800', color: '#0F172A',
    backgroundColor: '#fff',
  },
  otpBoxFilled: { borderColor: colors.primary, backgroundColor: '#ECFDF5' },
  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA',
    borderRadius: 10, padding: 12, marginBottom: 16,
  },
  errorText: { color: '#B91C1C', fontSize: 13, flex: 1 },
  btn: {
    backgroundColor: colors.primary, padding: 16,
    borderRadius: 12, alignItems: 'center', marginBottom: 20,
  },
  btnDisabled: { opacity: 0.7 },
  btnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
  resendRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  resendLabel: { fontSize: 14, color: '#64748B' },
  resendBtn: { fontSize: 14, color: colors.primary, fontWeight: '700' },
});

export default OtpVerifyScreen;

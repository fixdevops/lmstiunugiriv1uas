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

const ForgotPasswordScreen = () => {
  const navigation = useNavigation<NavProp>();
  const { sendOtpReset } = useSupabase();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSendOtp = async () => {
    if (!email.trim()) {
      setErrorMsg('Masukkan email Anda terlebih dahulu.');
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      await sendOtpReset(email);
      navigation.navigate('OtpVerify', { email: email.trim().toLowerCase() });
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : 'Gagal mengirim kode OTP.');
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

        {/* Tombol kembali */}
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>

        {/* Icon */}
        <View style={styles.iconWrap}>
          <View style={styles.iconCircle}>
            <Ionicons name="mail-outline" size={36} color={colors.primary} />
          </View>
        </View>

        <Text style={styles.title}>Lupa Password</Text>
        <Text style={styles.subtitle}>
          Masukkan email yang terdaftar, lalu tekan Lanjut. Kode OTP 6 angka akan dikirim ke email Anda.
        </Text>

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="email@domain.ac.id"
          placeholderTextColor="#94A3B8"
          value={email}
          onChangeText={(t) => { setEmail(t); setErrorMsg(null); }}
          autoCapitalize="none"
          keyboardType="email-address"
          editable={!loading}
          autoFocus
        />

        {errorMsg ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle-outline" size={16} color="#B91C1C" />
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[styles.btn, loading && styles.btnDisabled]}
          onPress={handleSendOtp}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading
            ? <ActivityIndicator color="#FFF" />
            : <Text style={styles.btnText}>Lanjut</Text>
          }
        </TouchableOpacity>

        <TouchableOpacity style={styles.backLink} onPress={() => navigation.goBack()}>
          <Text style={styles.backLinkText}>Kembali ke Login</Text>
        </TouchableOpacity>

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
  title: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 10 },
  subtitle: { fontSize: 14, color: '#64748B', lineHeight: 22, marginBottom: 28 },
  label: { fontSize: 13, fontWeight: '700', color: colors.text, marginBottom: 8 },
  input: {
    borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 14,
    fontSize: 15, color: colors.text, backgroundColor: '#fff',
    marginBottom: 16,
  },
  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA',
    borderRadius: 10, padding: 12, marginBottom: 16,
  },
  errorText: { color: '#B91C1C', fontSize: 13, flex: 1 },
  btn: {
    backgroundColor: colors.primary, padding: 16,
    borderRadius: 12, alignItems: 'center', marginBottom: 16,
  },
  btnDisabled: { opacity: 0.7 },
  btnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
  backLink: { alignItems: 'center', paddingVertical: 8 },
  backLinkText: { color: colors.primary, fontSize: 14, fontWeight: '600' },
});

export default ForgotPasswordScreen;

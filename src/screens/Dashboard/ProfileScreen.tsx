import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Switch,
  Modal, TextInput, Alert, KeyboardAvoidingView, ActivityIndicator, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSupabase } from '../../context/SupabaseContext';
import { updateProfile, fetchKelas, fetchMatkul, uploadAvatar } from '../../services/lmsApi';
import * as ImagePickerWrapper from '../../components/ImagePickerWrapper';
import { outerContainerStyle, innerContainerStyle } from '../../utils/responsive';
import {
  getBiometricStatus, saveBiometricCredentials, clearBiometricCredentials,
  authenticateWithBiometric,
} from '../../services/biometricService';

const PRIMARY = '#10B981';

const ProfileScreen = () => {
  const { user, logout, supabase, refreshProfile } = useSupabase();
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnrolled, setBiometricEnrolled] = useState(false);
  const [biometricIsWeb, setBiometricIsWeb] = useState(false);
  const [pwdModal, setPwdModal] = useState(false);
  const [bioSetupModal, setBioSetupModal] = useState(false);
  const [bioPassword, setBioPassword] = useState('');
  const [showBioPwd, setShowBioPwd] = useState(false);
  const [savingBio, setSavingBio] = useState(false);
  const [editName, setEditName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [localAvatarUri, setLocalAvatarUri] = useState<string | null>(null);
  const [matkulList, setMatkulList] = useState<any[]>([]);
  const [kelasList, setKelasList] = useState<any[]>([]);

  // Load biometric status on mount
  useEffect(() => {
    (async () => {
      const status = await getBiometricStatus();
      setBiometricAvailable(status.available);
      setBiometricEnrolled(status.enrolled);
      setBiometricIsWeb(status.isWeb);
      setIsBiometricEnabled(status.enabled);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [mk, kl] = await Promise.all([fetchMatkul(), fetchKelas()]);
        setMatkulList(mk); setKelasList(kl);
      } catch { /* ignore */ }
    })();
  }, []);

  const handlePickAvatar = async () => {
    if (!user?.id) return;
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file'; input.accept = 'image/jpeg,image/png,image/webp';
      input.onchange = async (e: any) => {
        const file: File = e.target.files?.[0];
        if (!file) return;
        const localUrl = URL.createObjectURL(file);
        setLocalAvatarUri(localUrl); setUploadingAvatar(true);
        try {
          const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
          const url = await uploadAvatar({ fileUri: localUrl, fileName: `avatar.${ext}`, mimeType: file.type || 'image/jpeg', userId: user.id });
          await updateProfile(user.id, { avatar_url: url });
          await refreshProfile();
        } catch (e: any) { setLocalAvatarUri(null); Alert.alert('Gagal', e?.message ?? 'Terjadi kesalahan.'); }
        finally { setUploadingAvatar(false); }
      };
      input.click(); return;
    }
    const { status } = await ImagePickerWrapper.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Izin Diperlukan', 'Butuh akses galeri.'); return; }
    const result = await ImagePickerWrapper.launchImageLibraryAsync({ mediaTypes: ImagePickerWrapper.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.8 });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    setLocalAvatarUri(asset.uri); setUploadingAvatar(true);
    try {
      const ext = asset.uri.split('.').pop()?.toLowerCase() ?? 'jpg';
      const mimeType = ext === 'png' ? 'image/png' : 'image/jpeg';
      const url = await uploadAvatar({ fileUri: asset.uri, fileName: `avatar.${ext}`, mimeType, userId: user.id });
      await updateProfile(user.id, { avatar_url: url });
      await refreshProfile();
    } catch (e: any) { setLocalAvatarUri(null); Alert.alert('Gagal', e?.message ?? 'Terjadi kesalahan.'); }
    finally { setUploadingAvatar(false); }
  };

  const openEditProfile = () => {
    setEditName(user?.name ?? ''); setNewPassword(''); setConfirmPassword('');
    setShowPwd(false); setShowConfirmPwd(false); setPwdModal(true);
  };

  const handleSaveProfile = async () => {
    if (!user?.id) return;
    if (!editName.trim()) { Alert.alert('Error', 'Nama tidak boleh kosong.'); return; }
    if (newPassword && newPassword.length < 6) { Alert.alert('Error', 'Password minimal 6 karakter.'); return; }
    if (newPassword && newPassword !== confirmPassword) { Alert.alert('Error', 'Konfirmasi password tidak cocok.'); return; }
    setSaving(true);
    try {
      await updateProfile(user.id, { name: editName.trim() });
      if (newPassword) {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) throw error;
      }
      await refreshProfile();
      setPwdModal(false);
      Alert.alert('Sukses', 'Profil berhasil diperbarui.');
    } catch (e: unknown) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Gagal menyimpan profil.');
    } finally { setSaving(false); }
  };

  // ── Toggle Biometrik ──────────────────────────────────────────────────────
  const handleToggleBiometric = async (value: boolean) => {
    // Web: tidak tersedia
    if (biometricIsWeb) {
      Alert.alert(
        'Tidak Tersedia di Web',
        'Login biometrik hanya tersedia di aplikasi mobile (Android/iOS).',
        [{ text: 'OK' }]
      );
      return;
    }

    if (value) {
      // Aktifkan biometrik
      if (!biometricAvailable) {
        Alert.alert('Tidak Didukung', 'Perangkat Anda tidak mendukung autentikasi biometrik.');
        return;
      }
      if (!biometricEnrolled) {
        Alert.alert(
          'Sidik Jari Belum Terdaftar',
          'Daftarkan sidik jari atau wajah di pengaturan perangkat terlebih dahulu.',
          [{ text: 'OK' }]
        );
        return;
      }
      // Minta verifikasi biometrik dulu sebelum aktifkan
      const authResult = await authenticateWithBiometric();
      if (!authResult.success) {
        Alert.alert('Gagal', 'Verifikasi biometrik gagal. Coba lagi.');
        return;
      }
      // Minta password untuk disimpan
      setBioPassword('');
      setShowBioPwd(false);
      setBioSetupModal(true);
    } else {
      // Nonaktifkan biometrik
      Alert.alert(
        'Nonaktifkan Biometrik',
        'Yakin ingin menonaktifkan login biometrik?',
        [
          { text: 'Batal', style: 'cancel' },
          {
            text: 'Nonaktifkan',
            style: 'destructive',
            onPress: async () => {
              await clearBiometricCredentials();
              setIsBiometricEnabled(false);
              Alert.alert('Berhasil', 'Login biometrik dinonaktifkan.');
            },
          },
        ]
      );
    }
  };

  // Simpan credentials setelah user input password di modal setup
  const handleSaveBiometric = async () => {
    if (!user?.email || !bioPassword.trim()) {
      Alert.alert('Error', 'Masukkan password Anda terlebih dahulu.');
      return;
    }
    if (bioPassword.length < 6) {
      Alert.alert('Error', 'Password minimal 6 karakter.');
      return;
    }
    setSavingBio(true);
    try {
      // Verifikasi password dengan login ke Supabase
      const { error } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: bioPassword,
      });
      if (error) {
        Alert.alert('Password Salah', 'Password yang Anda masukkan tidak sesuai.');
        return;
      }
      // Simpan credentials terenkripsi
      await saveBiometricCredentials(user.email, bioPassword);
      setIsBiometricEnabled(true);
      setBioSetupModal(false);
      Alert.alert('Berhasil ✅', 'Login biometrik berhasil diaktifkan!\nSekarang Anda bisa login menggunakan sidik jari/wajah.');
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Gagal mengaktifkan biometrik.');
    } finally {
      setSavingBio(false);
    }
  };

  const displayName = user?.name?.toUpperCase() || 'PENGGUNA';
  const nimLabel = user?.role === 'mahasiswa' ? 'NIM' : user?.role === 'dosen' ? 'NIDN' : 'ID';
  const userMatkuls = matkulList.filter((m) => user?.matkul_ids?.includes(m.id)).map((m) => m.nama).join(', ');
  const userKelas = kelasList.filter((k) => user?.kelas_ids?.includes(k.id)).map((k) => k.nama).join(', ');
  const userKelasMhs = kelasList.find((k) => k.id === user?.kelas_id)?.nama || '-';
  const avatarSource = localAvatarUri ?? user?.avatar_url ?? null;

  return (
    <View style={outerContainerStyle as any}>
      <View style={[innerContainerStyle as any, { flex: 1, backgroundColor: '#F2F2F2' }]}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

          {/* ── Header hijau — avatar + nama + NIM + badge di dalam ── */}
          <View style={styles.headerGreen}>
            <Text style={styles.headerTitle}>Profile</Text>

            {/* Avatar */}
            <TouchableOpacity
              style={styles.avatarWrap}
              onPress={handlePickAvatar}
              disabled={uploadingAvatar}
              activeOpacity={0.85}
            >
              {avatarSource ? (
                <Image source={{ uri: avatarSource }} style={styles.avatarImg} resizeMode="cover" />
              ) : (
                <View style={styles.avatarFallback}>
                  <Ionicons name="person" size={44} color="#CCC" />
                </View>
              )}
              {/* Tombol kamera di pojok kanan bawah avatar */}
              <View style={styles.cameraBtn}>
                {uploadingAvatar
                  ? <ActivityIndicator size="small" color="#FFF" />
                  : <Ionicons name="camera-outline" size={14} color="#FFF" />
                }
              </View>
            </TouchableOpacity>

            {/* Nama, NIM, Badge */}
            <Text style={styles.userName}>{displayName}</Text>
            {user?.nim_nip ? (
              <Text style={styles.userNim}>{nimLabel}: {user.nim_nip}</Text>
            ) : null}
            <View style={styles.rolePill}>
              <Ionicons name={user?.role === 'admin' ? 'shield-checkmark' : user?.role === 'dosen' ? 'school' : 'person-circle'} size={13} color="rgba(255,255,255,0.9)" />
              <Text style={styles.rolePillText}>
                {user?.role === 'admin' ? 'Administrator' : user?.role === 'dosen' ? 'Dosen' : 'Mahasiswa'}
              </Text>
            </View>
          </View>

          {/* ── Info List dengan stripe hijau kiri ── */}
          <View style={styles.listCard}>
            <InfoRow label="Email" value={user?.email || '-'} />
            <InfoRow label="Program Studi" value="Teknik Informatika" />
            <InfoRow label="Fakultas" value="FST - Fakultas Sains dan Teknologi" />
            {user?.role === 'mahasiswa' && (
              <InfoRow label="Kelas" value={`Kelas ${userKelasMhs}`} last />
            )}
            {user?.role === 'dosen' && (
              <>
                <InfoRow label="Mata Kuliah Diampu" value={userMatkuls || '-'} />
                <InfoRow label="Kelas yang Diajar" value={userKelas || '-'} last />
              </>
            )}
            {user?.role === 'admin' && (
              <InfoRow label="Role" value="Administrator" last />
            )}
          </View>

          {/* ── PENGATURAN ── */}
          <Text style={styles.sectionTitle}>PENGATURAN</Text>
          <View style={styles.listCard}>
            <SettingRow
              icon="checkbox-outline"
              label="Edit Profil & Password"
              onPress={openEditProfile}
            />
            <SettingRow
              icon="camera-outline"
              label={uploadingAvatar ? 'Mengupload...' : 'Ganti Foto Profil'}
              onPress={handlePickAvatar}
              disabled={uploadingAvatar}
            />
            <SettingRow
              icon="ellipse-outline"
              label="Login Biometrik"
              last
              right={
                <Switch
                  trackColor={{ false: '#E2E8F0', true: PRIMARY }}
                  thumbColor="#FFF"
                  onValueChange={handleToggleBiometric}
                  value={isBiometricEnabled}
                />
              }
            />
          </View>

          {/* ── KELUAR AKUN ── */}
          <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.8}>
            <Text style={styles.logoutText}>KELUAR AKUN</Text>
          </TouchableOpacity>

        </ScrollView>

        {/* Modal Edit Profil */}
        <Modal visible={pwdModal} transparent animationType="slide">
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20} style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <View style={styles.modalHandle} />
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Edit Profil</Text>
                <TouchableOpacity onPress={() => setPwdModal(false)}>
                  <Ionicons name="close" size={22} color="#64748B" />
                </TouchableOpacity>
              </View>
              <Text style={styles.modalLabel}>Nama Lengkap</Text>
              <TextInput style={styles.modalInput} value={editName} onChangeText={setEditName} placeholder="Nama lengkap" placeholderTextColor="#94A3B8" />
              <Text style={styles.modalLabel}>Password Baru <Text style={{ color: '#94A3B8', fontWeight: '400' }}>(kosongkan jika tidak diubah)</Text></Text>
              <View style={styles.pwdRow}>
                <TextInput style={styles.pwdInput} value={newPassword} onChangeText={setNewPassword} secureTextEntry={!showPwd} placeholder="Min. 6 karakter" placeholderTextColor="#94A3B8" />
                <TouchableOpacity onPress={() => setShowPwd((p) => !p)} style={styles.eyeBtn}>
                  <Ionicons name={showPwd ? 'eye-off-outline' : 'eye-outline'} size={20} color="#94A3B8" />
                </TouchableOpacity>
              </View>
              <Text style={styles.modalLabel}>Konfirmasi Password</Text>
              <View style={styles.pwdRow}>
                <TextInput style={styles.pwdInput} value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry={!showConfirmPwd} placeholder="Ulangi password baru" placeholderTextColor="#94A3B8" />
                <TouchableOpacity onPress={() => setShowConfirmPwd((p) => !p)} style={styles.eyeBtn}>
                  <Ionicons name={showConfirmPwd ? 'eye-off-outline' : 'eye-outline'} size={20} color="#94A3B8" />
                </TouchableOpacity>
              </View>
              <View style={styles.modalActions}>
                <TouchableOpacity onPress={() => setPwdModal(false)} style={styles.cancelBtn}>
                  <Text style={styles.cancelText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleSaveProfile} disabled={saving}>
                  {saving ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={styles.saveBtnText}>Simpan</Text>}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* ── Modal Setup Biometrik ──────────────────────────────────── */}
        <Modal visible={bioSetupModal} transparent animationType="slide">
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20} style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <View style={styles.modalHandle} />
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Aktifkan Biometrik</Text>
                <TouchableOpacity onPress={() => setBioSetupModal(false)}>
                  <Ionicons name="close" size={22} color="#64748B" />
                </TouchableOpacity>
              </View>

              {/* Info */}
              <View style={styles.bioInfoBox}>
                <Ionicons name="finger-print" size={32} color={PRIMARY} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.bioInfoTitle}>Konfirmasi Password</Text>
                  <Text style={styles.bioInfoDesc}>
                    Masukkan password akun Anda untuk mengaktifkan login biometrik. Password akan disimpan terenkripsi di perangkat.
                  </Text>
                </View>
              </View>

              <Text style={styles.modalLabel}>Password Akun</Text>
              <View style={styles.pwdRow}>
                <TextInput
                  style={styles.pwdInput}
                  value={bioPassword}
                  onChangeText={setBioPassword}
                  secureTextEntry={!showBioPwd}
                  placeholder="Masukkan password Anda"
                  placeholderTextColor="#94A3B8"
                  autoCapitalize="none"
                />
                <TouchableOpacity onPress={() => setShowBioPwd((p) => !p)} style={styles.eyeBtn}>
                  <Ionicons name={showBioPwd ? 'eye-off-outline' : 'eye-outline'} size={20} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity onPress={() => setBioSetupModal(false)} style={styles.cancelBtn}>
                  <Text style={styles.cancelText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.saveBtn} onPress={handleSaveBiometric} disabled={savingBio}>
                  {savingBio
                    ? <ActivityIndicator color="#FFF" size="small" />
                    : <Text style={styles.saveBtnText}>Aktifkan</Text>
                  }
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

      </View>
    </View>
  );
};

// ── Sub-komponen InfoRow ──────────────────────────────────────────────────────
const InfoRow = ({ label, value, last }: { label: string; value: string; last?: boolean }) => (
  <View style={[infoStyles.row, last && { borderBottomWidth: 0 }]}>
    <View style={infoStyles.stripe} />
    <View style={infoStyles.body}>
      <Text style={infoStyles.label}>{label}</Text>
      <Text style={infoStyles.value}>{value}</Text>
    </View>
  </View>
);

const infoStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    backgroundColor: '#FFF',
  },
  stripe: { width: 4, backgroundColor: PRIMARY, marginRight: 14 },
  body: { flex: 1, paddingVertical: 11, paddingRight: 16 },
  label: { fontSize: 11, color: '#94A3B8', fontWeight: '600', marginBottom: 3 },
  value: { fontSize: 14, color: '#1E293B', fontWeight: '500' },
});

// ── Sub-komponen SettingRow ───────────────────────────────────────────────────
const SettingRow = ({
  icon, label, onPress, disabled, last, right,
}: {
  icon: any; label: string; onPress?: () => void;
  disabled?: boolean; last?: boolean; right?: React.ReactNode;
}) => (
  <TouchableOpacity
    style={[settingStyles.row, last && { borderBottomWidth: 0 }]}
    onPress={onPress}
    disabled={disabled || !onPress}
    activeOpacity={0.7}
  >
    <View style={settingStyles.stripe} />
    <View style={settingStyles.iconBox}>
      <Ionicons name={icon} size={18} color={PRIMARY} />
    </View>
    <Text style={settingStyles.label}>{label}</Text>
    {right ?? <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />}
  </TouchableOpacity>
);

const settingStyles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center',
    borderBottomWidth: 1, borderBottomColor: '#F0F0F0',
    backgroundColor: '#FFF', paddingVertical: 14, paddingRight: 16,
  },
  stripe: { width: 4, alignSelf: 'stretch', backgroundColor: PRIMARY, marginRight: 14 },
  iconBox: { width: 32, height: 32, borderRadius: 8, backgroundColor: '#ECFDF5', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  label: { flex: 1, fontSize: 14, color: '#1E293B', fontWeight: '500' },
});

// ── Styles utama ──────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  scroll: { paddingBottom: 60 },

  // Header hijau — semua konten di dalam
  headerGreen: {
    backgroundColor: PRIMARY,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 16,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerTitle: {
    color: '#FFF', fontSize: 18, fontWeight: '700', marginBottom: 24,
    alignSelf: 'flex-start', width: '100%', textAlign: 'left',
  },
  avatarWrap: { position: 'relative', marginBottom: 16 },
  avatarImg: {
    width: 100, height: 100, borderRadius: 50,
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)',
    backgroundColor: '#E2E8F0',
  },
  avatarFallback: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.4)',
    justifyContent: 'center', alignItems: 'center',
  },
  cameraBtn: {
    position: 'absolute', bottom: 4, right: 4,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#FFF',
  },
  avatarLoading: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 50,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center', alignItems: 'center',
  },
  userName: { color: '#FFF', fontSize: 20, fontWeight: '800', textAlign: 'center' },
  userNim: { color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 5 },
  rolePill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16, paddingVertical: 6,
    borderRadius: 20, marginTop: 12,
  },
  rolePillText: { color: '#FFF', fontSize: 13, fontWeight: '600' },

  // Card list
  listCard: {
    marginHorizontal: 20,
    marginTop: 36,
    gap: 15,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#EBEBEB',
  },

  // Section title
  sectionTitle: {
    fontSize: 11, fontWeight: '700', color: '#94A3B8',
    paddingHorizontal: 20, marginTop: 16, marginBottom: -25, letterSpacing: 1.2,
  },

  // Logout
  logoutBtn: {
    backgroundColor: '#FFF',
    marginHorizontal: 20, marginTop: 8,
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1, borderColor: '#EBEBEB',
  },
  logoutText: { fontSize: 14, fontWeight: '700', color: '#1E293B', letterSpacing: 0.5 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalBox: {
    backgroundColor: '#FFF', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingTop: 16, paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0', alignSelf: 'center', marginBottom: 16 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  modalLabel: { fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 6, marginTop: 10 },
  modalInput: {
    borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10,
    padding: 12, fontSize: 14, color: '#0F172A', backgroundColor: '#F8FAFC',
  },
  pwdRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10,
    backgroundColor: '#F8FAFC', paddingRight: 8,
  },
  pwdInput: { flex: 1, padding: 12, fontSize: 14, color: '#0F172A' },
  eyeBtn: { padding: 6 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 20 },
  cancelBtn: { paddingVertical: 12, paddingHorizontal: 16 },
  cancelText: { color: '#64748B', fontWeight: '600', fontSize: 14 },
  saveBtn: {
    backgroundColor: PRIMARY, paddingHorizontal: 24, paddingVertical: 12,
    borderRadius: 10, minWidth: 100, alignItems: 'center',
  },
  saveBtnText: { color: '#FFF', fontWeight: '700', fontSize: 14 },

  // Biometric setup info
  bioInfoBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    backgroundColor: '#ECFDF5', borderRadius: 12, padding: 14,
    marginBottom: 4, borderWidth: 1, borderColor: '#A7F3D0',
  },
  bioInfoTitle: { fontSize: 14, fontWeight: '700', color: '#065F46', marginBottom: 4 },
  bioInfoDesc: { fontSize: 12, color: '#047857', lineHeight: 18 },
});

export default ProfileScreen;

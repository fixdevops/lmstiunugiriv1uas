import { Platform } from 'react-native';
import * as Bio from '../components/BiometricWrapper';

const KEY_EMAIL    = 'bio_email';
const KEY_PASSWORD = 'bio_password';
const KEY_ENABLED  = 'bio_enabled';

export interface BiometricStatus {
  available: boolean;       // hardware ada
  enrolled: boolean;        // sidik jari/wajah sudah terdaftar di device
  enabled: boolean;         // user sudah aktifkan di app
  isWeb: boolean;
}

/** Cek status biometrik device */
export async function getBiometricStatus(): Promise<BiometricStatus> {
  if (Platform.OS === 'web') {
    return { available: false, enrolled: false, enabled: false, isWeb: true };
  }
  const [hasHardware, isEnrolled, enabledStr] = await Promise.all([
    Bio.hasHardwareAsync(),
    Bio.isEnrolledAsync(),
    Bio.getItemAsync(KEY_ENABLED),
  ]);
  return {
    available: hasHardware,
    enrolled: isEnrolled,
    enabled: enabledStr === 'true',
    isWeb: false,
  };
}

/** Simpan credentials untuk login biometrik */
export async function saveBiometricCredentials(email: string, password: string): Promise<void> {
  await Promise.all([
    Bio.setItemAsync(KEY_EMAIL, email),
    Bio.setItemAsync(KEY_PASSWORD, password),
    Bio.setItemAsync(KEY_ENABLED, 'true'),
  ]);
}

/** Hapus credentials biometrik */
export async function clearBiometricCredentials(): Promise<void> {
  await Promise.all([
    Bio.deleteItemAsync(KEY_EMAIL),
    Bio.deleteItemAsync(KEY_PASSWORD),
    Bio.setItemAsync(KEY_ENABLED, 'false'),
  ]);
}

/** Ambil credentials yang tersimpan */
export async function getBiometricCredentials(): Promise<{ email: string; password: string } | null> {
  const [email, password] = await Promise.all([
    Bio.getItemAsync(KEY_EMAIL),
    Bio.getItemAsync(KEY_PASSWORD),
  ]);
  if (!email || !password) return null;
  return { email, password };
}

/** Lakukan autentikasi biometrik */
export async function authenticateWithBiometric(): Promise<{ success: boolean; error?: string }> {
  if (Platform.OS === 'web') {
    return { success: false, error: 'Biometrik tidak tersedia di web browser.' };
  }
  const result = await Bio.authenticateAsync({
    promptMessage: 'Verifikasi identitas Anda',
    cancelLabel: 'Batal',
    fallbackLabel: 'Gunakan Password',
    disableDeviceFallback: false,
  });
  return result;
}

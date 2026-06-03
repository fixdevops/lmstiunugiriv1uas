/**
 * Web stub untuk expo-local-authentication & expo-secure-store.
 * Biometrik tidak tersedia di web browser.
 */

export const AuthenticationType = { FINGERPRINT: 1, FACIAL_RECOGNITION: 2, IRIS: 3 };

export async function hasHardwareAsync(): Promise<boolean> { return false; }
export async function isEnrolledAsync(): Promise<boolean> { return false; }
export async function authenticateAsync(_options?: any): Promise<{ success: boolean; error?: string }> {
  return { success: false, error: 'not_available' };
}
export async function supportedAuthenticationTypesAsync(): Promise<number[]> { return []; }

// SecureStore stubs — gunakan localStorage di web
export async function setItemAsync(key: string, value: string): Promise<void> {
  try { localStorage.setItem(`ss_${key}`, value); } catch { /* ignore */ }
}
export async function getItemAsync(key: string): Promise<string | null> {
  try { return localStorage.getItem(`ss_${key}`); } catch { return null; }
}
export async function deleteItemAsync(key: string): Promise<void> {
  try { localStorage.removeItem(`ss_${key}`); } catch { /* ignore */ }
}

import { Alert, Platform } from 'react-native';

/**
 * Menampilkan konfirmasi untuk menghapus data.
 * Kompatibel dengan Web dan Native (iOS/Android).
 * Pada web menggunakan window.confirm, pada native menggunakan Alert.alert.
 */
export const confirmDelete = (title: string, message: string, onConfirm: () => void) => {
  if (Platform.OS === 'web') {
    const confirmed = window.confirm(`${title}\n\n${message}`);
    if (confirmed) {
      onConfirm();
    }
  } else {
    Alert.alert(title, message, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: onConfirm },
    ]);
  }
};

/**
 * Menampilkan notifikasi sukses.
 * Di web: gunakan window.alert lalu jalankan callback.
 * Di native: gunakan Alert.alert dengan onPress callback.
 *
 * @param message Pesan sukses
 * @param onAfter Callback yang dijalankan setelah user dismiss (atau langsung di web)
 */
export const showAlert = (title: string, message: string) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
  } else {
    Alert.alert(title, message);
  }
};

export const showConfirm = (
  title: string,
  message: string,
  onConfirm: () => void,
  destructive = false
) => {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
  } else {
    Alert.alert(title, message, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Ya', style: destructive ? 'destructive' : 'default', onPress: onConfirm },
    ]);
  }
};

export const showSuccess = (message: string, onAfter?: () => void) => {
  if (Platform.OS === 'web') {
    window.alert(message);
    if (onAfter) onAfter();
  } else {
    if (onAfter) {
      Alert.alert('Sukses', message, [{ text: 'OK', onPress: onAfter }]);
    } else {
      Alert.alert('Sukses', message);
    }
  }
};

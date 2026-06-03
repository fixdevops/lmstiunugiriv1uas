/**
 * Web stub untuk ImagePicker.
 * Di web, kita tidak menggunakan expo-image-picker.
 * Foto dipilih via <input type="file"> HTML langsung di ProfileScreen.
 */

export const MediaTypeOptions = { Images: 'Images' };

export async function requestMediaLibraryPermissionsAsync() {
  return { status: 'granted' };
}

export async function launchImageLibraryAsync(_options: any) {
  return { canceled: true, assets: [] };
}

export default {
  MediaTypeOptions,
  requestMediaLibraryPermissionsAsync,
  launchImageLibraryAsync,
};

import { Platform, ViewStyle } from 'react-native';

/** Shadow yang aman untuk web (boxShadow) dan native (shadow*). */
export function cardShadow(elevation = 3): ViewStyle {
  if (Platform.OS === 'web') {
    return {
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
    } as ViewStyle;
  }
  return {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation,
  };
}

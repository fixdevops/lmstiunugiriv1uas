import { Dimensions, Platform, PixelRatio } from 'react-native';

/** Lebar maksimal konten untuk desktop web (> 1024px) */
export const MAX_WIDTH = 480;

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

/**
 * Hanya layar desktop (> 1024px di web) yang dianggap "wide screen".
 * Tablet (520–1024px) tetap pakai layout full-width seperti mobile.
 */
export const isWideScreen = Platform.OS === 'web' && screenWidth > 1024;

/**
 * Deteksi tablet: lebar >= 600dp (ukuran standar Android tablet, termasuk 10 inch)
 * Ini berlaku untuk native (Android/iOS), bukan web.
 */
export const isTablet = Platform.OS !== 'web' && screenWidth >= 600;

/**
 * Skala font berdasarkan ukuran layar.
 * - Mobile (< 600dp): skala 1.0
 * - Tablet (>= 600dp): skala 1.25 agar teks tidak terlalu kecil di layar besar
 */
export const fontScale = isTablet ? 1.25 : 1.0;

/**
 * Helper untuk font size yang responsive.
 * Gunakan: rs(14) → 14 di HP, 17.5 di tablet
 */
export const rs = (size: number): number => Math.round(size * fontScale);

/**
 * Skala spacing/padding untuk tablet.
 * Tablet dapat padding lebih besar agar tidak terlalu rapat.
 */
export const spacingScale = isTablet ? 1.3 : 1.0;

/**
 * Helper untuk spacing yang responsive.
 * Gunakan: sp(16) → 16 di HP, 20.8 di tablet
 */
export const sp = (size: number): number => Math.round(size * spacingScale);

/** Lebar konten aktual — dibatasi MAX_WIDTH hanya di desktop web */
export const CONTENT_WIDTH = isWideScreen ? MAX_WIDTH : screenWidth;

/**
 * Style untuk wrapper luar (background abu di desktop, stretch di mobile/tablet)
 */
export const outerContainerStyle = {
  flex: 1,
  backgroundColor: isWideScreen ? '#E2E8F0' : '#FAFAFA',
  alignItems: (isWideScreen ? 'center' : 'stretch') as 'center' | 'stretch',
};

/**
 * Style untuk container konten (dibatasi MAX_WIDTH hanya di desktop, shadow di web desktop)
 */
export const innerContainerStyle = {
  flex: 1,
  width: '100%' as const,
  maxWidth: isWideScreen ? MAX_WIDTH : ('100%' as any),
  backgroundColor: '#FAFAFA',
  ...(Platform.OS === 'web' && isWideScreen
    ? ({
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.12,
        shadowRadius: 24,
      } as object)
    : {}),
};

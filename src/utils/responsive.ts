import { Dimensions, Platform } from 'react-native';

/** Lebar maksimal konten untuk desktop (> 1024px) */
export const MAX_WIDTH = 480;

const screenWidth = Dimensions.get('window').width;

/**
 * Hanya layar desktop (> 1024px di web) yang dianggap "wide screen".
 * Tablet (520–1024px) tetap pakai layout full-width seperti mobile.
 */
export const isWideScreen = Platform.OS === 'web' && screenWidth > 1024;

/** Lebar konten aktual — dibatasi MAX_WIDTH hanya di desktop */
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

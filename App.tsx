import 'react-native-url-polyfill/auto';

// Polyfill for DOMRect and DOMRectReadOnly to prevent ReferenceError in Hermes / React Native environment
if (typeof global.DOMRectReadOnly === 'undefined') {
  class DOMRectReadOnly {
    x: number;
    y: number;
    width: number;
    height: number;
    top: number;
    right: number;
    bottom: number;
    left: number;

    constructor(x = 0, y = 0, width = 0, height = 0) {
      this.x = x;
      this.y = y;
      this.width = width;
      this.height = height;
      this.top = y;
      this.right = x + width;
      this.bottom = y + height;
      this.left = x;
    }
    static fromRect(other: any) {
      return new DOMRectReadOnly(other?.x, other?.y, other?.width, other?.height);
    }
    toJSON() {
      return {
        x: this.x,
        y: this.y,
        width: this.width,
        height: this.height,
        top: this.top,
        right: this.right,
        bottom: this.bottom,
        left: this.left,
      };
    }
  }
  (global as any).DOMRectReadOnly = DOMRectReadOnly;
}

if (typeof (global as any).DOMRect === 'undefined') {
  (global as any).DOMRect = (global as any).DOMRectReadOnly;
}

import React from 'react';
import { View, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';
import { SupabaseProvider } from './src/context/SupabaseContext';
import { colors } from './src/theme/colors';
import RecoveryModal from './src/components/RecoveryModal';

const ResponsiveWrapper = ({ children }: { children: React.ReactNode }) => {
  const { width, height } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  const isDesktop = isWeb && width > 1024;

  if (!isDesktop) {
    return <View style={{ flex: 1 }}>{children}</View>;
  }

  const containerHeight = height > 920 ? 880 : height;
  const borderRadius = height > 920 ? 24 : 0;

  return (
    <View style={styles.webOuterContainer}>
      <View style={[styles.webInnerContainer, { height: containerHeight, borderRadius }]}>
        {children}
      </View>
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <SupabaseProvider>
        <StatusBar style="light" backgroundColor={colors.primaryDark} />
        <ResponsiveWrapper>
          <AppNavigator />
          <RecoveryModal />
        </ResponsiveWrapper>
      </SupabaseProvider>
    </SafeAreaProvider>
  );
}


const styles = StyleSheet.create({
  webOuterContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  webInnerContainer: {
    width: '100%',
    maxWidth: 500,
    backgroundColor: '#FAFAFA',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 10,
    overflow: 'hidden',
  },
});

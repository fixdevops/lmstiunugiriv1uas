import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';
import { SupabaseProvider } from './src/context/SupabaseContext';
import { colors } from './src/theme/colors';

export default function App() {
  return (
    <SafeAreaProvider>
      <SupabaseProvider>
        <StatusBar style="light" backgroundColor={colors.primaryDark} />
        <AppNavigator />
      </SupabaseProvider>
    </SafeAreaProvider>
  );
}

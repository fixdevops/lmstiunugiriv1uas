/**
 * Web stub untuk QR Scanner.
 * Di web tidak bisa scan kamera, fallback ke input teks.
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const QrScannerWrapper = ({ onScanned }: { onScanned: (data: string) => void }) => (
  <View style={styles.box}>
    <Text style={styles.text}>Scan QR tidak tersedia di web.</Text>
    <Text style={styles.sub}>Gunakan aplikasi mobile untuk scan QR.</Text>
  </View>
);

const styles = StyleSheet.create({
  box: { alignItems: 'center', padding: 32, backgroundColor: '#F8FAFC', borderRadius: 12 },
  text: { fontSize: 14, fontWeight: '600', color: '#64748B' },
  sub: { fontSize: 12, color: '#94A3B8', marginTop: 6, textAlign: 'center' },
});

export default QrScannerWrapper;

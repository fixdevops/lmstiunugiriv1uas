/**
 * Native QR Scanner menggunakan expo-camera.
 */
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Camera, CameraView } from 'expo-camera';

interface Props {
  onScanned: (data: string) => void;
  onClose?: () => void;
}

const QrScannerWrapper = ({ onScanned, onClose }: Props) => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  if (hasPermission === null) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Meminta izin kamera...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.center}>
        <Text style={styles.text}>Izin kamera ditolak.</Text>
        <Text style={styles.sub}>Aktifkan izin kamera di pengaturan perangkat.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={scanned ? undefined : ({ data }) => {
          setScanned(true);
          onScanned(data);
        }}
      />
      {/* Frame overlay */}
      <View style={styles.overlay}>
        <View style={styles.frame}>
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />
        </View>
        <Text style={styles.hint}>Arahkan kamera ke QR Code dosen</Text>
        {scanned && (
          <TouchableOpacity style={styles.retryBtn} onPress={() => setScanned(false)}>
            <Text style={styles.retryText}>Scan Ulang</Text>
          </TouchableOpacity>
        )}
        {onClose && (
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>Tutup</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const FRAME = 220;
const styles = StyleSheet.create({
  container: { flex: 1, position: 'relative' },
  camera: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  text: { fontSize: 14, fontWeight: '600', color: '#64748B', textAlign: 'center' },
  sub: { fontSize: 12, color: '#94A3B8', marginTop: 6, textAlign: 'center' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center', alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  frame: {
    width: FRAME, height: FRAME,
    position: 'relative',
    backgroundColor: 'transparent',
    marginBottom: 24,
  },
  corner: {
    position: 'absolute', width: 30, height: 30,
    borderColor: '#10B981', borderWidth: 3,
  },
  cornerTL: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0 },
  cornerTR: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
  cornerBL: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0 },
  cornerBR: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0 },
  hint: { color: '#FFF', fontSize: 14, fontWeight: '600', textAlign: 'center', paddingHorizontal: 32 },
  retryBtn: {
    marginTop: 16, backgroundColor: '#10B981',
    paddingHorizontal: 24, paddingVertical: 10, borderRadius: 20,
  },
  retryText: { color: '#FFF', fontWeight: '700' },
  closeBtn: {
    marginTop: 12, paddingHorizontal: 24, paddingVertical: 10,
  },
  closeText: { color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
});

export default QrScannerWrapper;

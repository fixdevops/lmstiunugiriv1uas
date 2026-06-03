import React, { useMemo } from 'react';
import { Image, View, StyleSheet } from 'react-native';
import { buildQrDataUrl } from '../utils/buildQrDataUrl';

type Props = {
  payload: string;
  size: number;
  color: string;
};

/** QR sebagai gambar PNG di browser (bisa discan dari layar) */
const QrMatrixImage = ({ payload, size, color }: Props) => {
  const uri = useMemo(
    () => buildQrDataUrl(payload, size, color),
    [payload, size, color]
  );

  if (!uri) {
    return <View style={[styles.wrap, { width: size, height: size }]} />;
  }

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Image
        source={{ uri }}
        style={{ width: size, height: size }}
        resizeMode="contain"
        accessibilityLabel="Kode QR absensi"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default QrMatrixImage;

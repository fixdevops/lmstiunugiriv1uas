import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import QrMatrixImage from './QrMatrixImage';
import { buildQrPayload, formatTanggalAbsensi } from '../utils/qrAbsensi';

type Props = {
  token: string;
  tanggal: string;
  size?: number;
  color?: string;
  secondsLeft?: number;
};

const AbsensiQrCard = ({
  token,
  tanggal,
  size = 200,
  color = '#064E3B',
  secondsLeft,
}: Props) => {
  const payload = useMemo(
    () => buildQrPayload(token, tanggal),
    [token, tanggal]
  );
  const part1 = token.slice(0, 4);
  const part2 = token.slice(4, 8);
  const tanggalLabel = formatTanggalAbsensi(tanggal);
  const qrSize = Platform.OS === 'web' ? Math.max(size, 240) : size;

  return (
    <View style={styles.card}>
      <View style={styles.dateBanner}>
        <Ionicons name="calendar" size={18} color="#FFF" />
        <View style={styles.dateTexts}>
          <Text style={styles.dateLabel}>TANGGAL ABSENSI</Text>
          <Text style={styles.dateValue}>{tanggalLabel}</Text>
        </View>
      </View>

      {secondsLeft !== undefined && (
        <View style={styles.timerRow}>
          <Ionicons name="timer-outline" size={15} color={secondsLeft < 60 ? '#EF4444' : color} />
          <Text style={[styles.timerText, secondsLeft < 60 && styles.timerUrgent]}>
            Kode berubah dalam {Math.floor(secondsLeft / 60)}:{(secondsLeft % 60).toString().padStart(2, '0')}
          </Text>
        </View>
      )}

      <View style={[styles.qrFrame, Platform.OS === 'web' && styles.qrFrameWeb]}>
        <QrMatrixImage payload={payload} size={qrSize} color={color} />
      </View>
      {Platform.OS === 'web' && (
        <Text style={styles.webNote}>
          Tampilkan QR ini di layar — mahasiswa scan dari HP.
        </Text>
      )}

      <Text style={[styles.token, { color }]}>
        {part1}
        <Text style={styles.dot}> · </Text>
        {part2}
      </Text>
      <Text style={styles.hint}>Scan QR (termasuk tanggal) atau ketik kode di atas</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    alignItems: 'center',
  },
  dateBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    backgroundColor: '#064E3B',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    gap: 12,
  },
  dateTexts: { flex: 1 },
  dateLabel: { fontSize: 10, fontWeight: '700', color: '#A7F3D0', letterSpacing: 1 },
  dateValue: { fontSize: 14, fontWeight: '700', color: '#FFF', marginTop: 2 },
  timerRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12, alignSelf: 'flex-start' },
  timerText: { fontSize: 13, fontWeight: '600', color: '#064E3B' },
  timerUrgent: { color: '#EF4444' },
  qrFrame: {
    padding: 12,
    backgroundColor: '#FFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
    alignItems: 'center',
  },
  qrFrameWeb: {
    padding: 16,
    minWidth: 280,
  },
  webNote: {
    fontSize: 12,
    color: '#1E40AF',
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: '500',
  },
  token: { fontSize: 28, fontWeight: '800', letterSpacing: 4 },
  dot: { fontSize: 24, color: '#10B981', fontWeight: '400' },
  hint: { fontSize: 12, color: '#64748B', marginTop: 8, textAlign: 'center' },
});

export default AbsensiQrCard;

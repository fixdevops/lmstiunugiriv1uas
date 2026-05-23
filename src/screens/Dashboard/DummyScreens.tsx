import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';

const DummyScreen = ({ title }: { title: string }) => (
  <View style={styles.container}>
    <Text style={styles.title}>{title}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  title: { fontSize: 24, fontWeight: 'bold', color: colors.primary }
});

export const ModulScreen = () => <DummyScreen title="Layar Modul" />;
export const HistoriScreen = () => <DummyScreen title="Layar Histori" />;
export const ActionScreen = () => <DummyScreen title="Layar Aksi Admin" />;

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { mockModul, getMatkulById } from '../../data/mockData';

const ModulScreen = () => {
  // Kelompokkan modul berdasarkan mata kuliah
  const matkulIds = [...new Set(mockModul.map(m => m.matkul_id))];
  const grouped = matkulIds.map(id => ({
    matkul: getMatkulById(id),
    items: mockModul.filter(m => m.matkul_id === id),
  }));

  const getTipeBadgeColor = (tipe: string) => {
    switch (tipe) {
      case 'PDF': return { bg: '#DBEAFE', text: '#2563EB' };
      case 'PPT': return { bg: '#FFEDD5', text: '#EA580C' };
      case 'Video': return { bg: '#FEE2E2', text: '#DC2626' };
      default: return { bg: '#E5E7EB', text: '#374151' };
    }
  };

  const handleDownload = (judul: string) => {
    Alert.alert('Berhasil!', `Modul "${judul}" berhasil diunduh!`);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Modul & Materi</Text>
        <Text style={styles.headerSub}>{mockModul.length} materi tersedia</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {grouped.map((group) => (
          <View key={group.matkul?.id} style={styles.groupSection}>
            <Text style={styles.groupTitle}>{group.matkul?.nama || '-'}</Text>
            {group.items.map((modul) => {
              const badgeColor = getTipeBadgeColor(modul.tipe);
              return (
                <View key={modul.id} style={styles.card}>
                  <View style={styles.cardTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.modulTitle}>{modul.judul}</Text>
                      <Text style={styles.modulDesc}>{modul.deskripsi}</Text>
                    </View>
                    <View style={[styles.tipeBadge, { backgroundColor: badgeColor.bg }]}>
                      <Text style={[styles.tipeBadgeText, { color: badgeColor.text }]}>{modul.tipe}</Text>
                    </View>
                  </View>
                  <View style={styles.cardBottom}>
                    <Text style={styles.dateText}>Diunggah: {modul.tanggal_upload}</Text>
                    <TouchableOpacity 
                      style={styles.downloadBtn} 
                      onPress={() => handleDownload(modul.judul)}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="download-outline" size={18} color={colors.primary} />
                      <Text style={styles.downloadText}>Unduh</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  header: {
    backgroundColor: colors.primary,
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
    paddingBottom: 25,
    paddingHorizontal: 25,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: { color: '#FFF', fontSize: 22, fontWeight: 'bold' },
  headerSub: { color: '#D1FAE5', fontSize: 14, marginTop: 4 },
  content: { padding: 20, paddingBottom: 100 },
  groupSection: { marginBottom: 25 },
  groupTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
    paddingLeft: 5,
  },
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  modulTitle: { fontSize: 15, fontWeight: 'bold', color: '#0F172A', marginBottom: 4 },
  modulDesc: { fontSize: 13, color: '#64748B', lineHeight: 18 },
  tipeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 10,
  },
  tipeBadgeText: { fontSize: 11, fontWeight: 'bold' },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 12,
  },
  dateText: { fontSize: 12, color: '#94A3B8' },
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  downloadText: { fontSize: 13, color: colors.primary, fontWeight: 'bold', marginLeft: 6 },
});

export default ModulScreen;

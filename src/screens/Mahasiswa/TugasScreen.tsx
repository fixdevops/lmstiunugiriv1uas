import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { mockTugas, mockJadwal, getMatkulById } from '../../data/mockData';

const TugasScreen = () => {
  const [dikumpulkan, setDikumpulkan] = useState<string[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTugas, setSelectedTugas] = useState<string | null>(null);

  const handleKumpul = (tugasId: string) => {
    setSelectedTugas(tugasId);
    setModalVisible(true);
  };

  const handleKirim = () => {
    if (selectedTugas) {
      setDikumpulkan(prev => [...prev, selectedTugas]);
    }
    setModalVisible(false);
    Alert.alert('Berhasil', 'Tugas berhasil dikumpulkan!');
  };

  const isNearDeadline = (tanggal: string) => {
    const deadline = new Date(tanggal);
    const now = new Date();
    const diff = deadline.getTime() - now.getTime();
    const days = diff / (1000 * 60 * 60 * 24);
    return days <= 7;
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Tugas Kuliah</Text>
        <Text style={styles.headerSub}>{mockTugas.length} tugas tersedia</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {mockTugas.map((tugas) => {
          const jadwal = mockJadwal.find(j => j.id === tugas.jadwal_id);
          const matkul = jadwal ? getMatkulById(jadwal.matkul_id) : null;
          const sudahKumpul = dikumpulkan.includes(tugas.id);

          return (
            <View key={tugas.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.matkulBadge}>
                  <Text style={styles.matkulBadgeText}>{matkul?.nama || '-'}</Text>
                </View>
                {sudahKumpul ? (
                  <View style={styles.statusDone}>
                    <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                    <Text style={styles.statusDoneText}>Dikumpulkan</Text>
                  </View>
                ) : (
                  <View style={[styles.statusPending, isNearDeadline(tugas.tenggat_waktu) && styles.statusUrgent]}>
                    <Text style={[styles.statusPendingText, isNearDeadline(tugas.tenggat_waktu) && styles.statusUrgentText]}>
                      {isNearDeadline(tugas.tenggat_waktu) ? 'Segera!' : 'Belum'}
                    </Text>
                  </View>
                )}
              </View>

              <Text style={styles.tugasTitle}>{tugas.judul}</Text>
              <Text style={styles.tugasDesc}>{tugas.deskripsi}</Text>

              <View style={styles.deadlineRow}>
                <Ionicons name="calendar-outline" size={14} color={isNearDeadline(tugas.tenggat_waktu) ? '#EF4444' : '#64748B'} />
                <Text style={[styles.deadlineText, isNearDeadline(tugas.tenggat_waktu) && { color: '#EF4444', fontWeight: 'bold' }]}>
                  Tenggat: {tugas.tenggat_waktu}
                </Text>
              </View>

              {!sudahKumpul && (
                <TouchableOpacity style={styles.kumpulBtn} onPress={() => handleKumpul(tugas.id)} activeOpacity={0.7}>
                  <Ionicons name="cloud-upload-outline" size={18} color="#FFF" />
                  <Text style={styles.kumpulBtnText}>Kumpulkan Tugas</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </ScrollView>

      {/* Modal Upload */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Kumpulkan Tugas</Text>
            
            <TouchableOpacity style={styles.uploadBox} activeOpacity={0.7}>
              <Ionicons name="cloud-upload-outline" size={40} color={colors.primary} />
              <Text style={styles.uploadText}>Pilih File</Text>
              <Text style={styles.uploadHint}>PDF, DOC, JPG (Maks 10MB)</Text>
            </TouchableOpacity>

            <View style={styles.filePreview}>
              <Ionicons name="document-text-outline" size={20} color="#64748B" />
              <Text style={styles.filePreviewText}>tugas_saya.pdf</Text>
            </View>

            <TextInput
              style={styles.noteInput}
              placeholder="Catatan tambahan (opsional)..."
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />

            <TouchableOpacity style={styles.kirimBtn} onPress={handleKirim} activeOpacity={0.7}>
              <Text style={styles.kirimBtnText}>Kirim Tugas</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.batalBtn} onPress={() => setModalVisible(false)}>
              <Text style={styles.batalBtnText}>Batal</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  card: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 18,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  matkulBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  matkulBadgeText: { fontSize: 11, color: colors.primary, fontWeight: 'bold' },
  statusDone: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusDoneText: { fontSize: 11, color: '#10B981', fontWeight: 'bold', marginLeft: 4 },
  statusPending: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusPendingText: { fontSize: 11, color: '#D97706', fontWeight: 'bold' },
  statusUrgent: { backgroundColor: '#FEE2E2' },
  statusUrgentText: { color: '#EF4444' },
  tugasTitle: { fontSize: 16, fontWeight: 'bold', color: '#0F172A', marginBottom: 6 },
  tugasDesc: { fontSize: 13, color: '#64748B', marginBottom: 10, lineHeight: 20 },
  deadlineRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  deadlineText: { fontSize: 13, color: '#64748B', marginLeft: 6 },
  kumpulBtn: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  kumpulBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 14, marginLeft: 8 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 25,
    paddingBottom: 40,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#0F172A', marginBottom: 20, textAlign: 'center' },
  uploadBox: {
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    marginBottom: 15,
    backgroundColor: '#F9FAFB',
  },
  uploadText: { fontSize: 16, color: colors.primary, fontWeight: 'bold', marginTop: 10 },
  uploadHint: { fontSize: 12, color: '#9CA3AF', marginTop: 5 },
  filePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
  },
  filePreviewText: { fontSize: 14, color: '#334155', marginLeft: 10 },
  noteInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 15,
    fontSize: 14,
    minHeight: 80,
    marginBottom: 20,
  },
  kirimBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  kirimBtnText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
  batalBtn: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  batalBtnText: { color: '#64748B', fontSize: 14, fontWeight: '600' },
});

export default TugasScreen;

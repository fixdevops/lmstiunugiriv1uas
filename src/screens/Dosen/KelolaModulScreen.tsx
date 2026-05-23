import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
  Modal,
  Platform,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { mockModul, mockMatkul, getMatkulById } from '../../data/mockData';
import type { Modul } from '../../data/mockData';

const { width } = Dimensions.get('window');

const tipeBadgeColors: Record<string, { bg: string; text: string; icon: string }> = {
  PDF: { bg: '#FEF2F2', text: '#DC2626', icon: 'file-pdf-box' },
  PPT: { bg: '#FFF7ED', text: '#EA580C', icon: 'file-powerpoint-box' },
  Video: { bg: '#EFF6FF', text: '#2563EB', icon: 'video-box' },
};

const KelolaModulScreen = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const [modules, setModules] = useState<Modul[]>(mockModul);

  // Form state
  const [formJudul, setFormJudul] = useState('');
  const [formMatkul, setFormMatkul] = useState<string | null>(null);
  const [formTipe, setFormTipe] = useState<'PDF' | 'PPT' | 'Video' | null>(null);
  const [formDeskripsi, setFormDeskripsi] = useState('');
  const [isMatkulDropdownOpen, setIsMatkulDropdownOpen] = useState(false);

  const handleHapus = (id: string) => {
    Alert.alert('Konfirmasi', 'Yakin ingin menghapus modul ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => setModules((prev) => prev.filter((m) => m.id !== id)),
      },
    ]);
  };

  const handleEdit = (modul: Modul) => {
    Alert.alert('Edit Modul', `Fitur edit modul "${modul.judul}" akan segera tersedia.`);
  };

  const handleUnggah = () => {
    if (!formJudul.trim() || !formMatkul || !formTipe) {
      Alert.alert('Peringatan', 'Mohon lengkapi semua field yang diperlukan.');
      return;
    }
    const newModul: Modul = {
      id: `mod${Date.now()}`,
      matkul_id: formMatkul,
      judul: formJudul.trim(),
      deskripsi: formDeskripsi.trim(),
      tipe: formTipe,
      tanggal_upload: new Date().toISOString().split('T')[0],
    };
    setModules((prev) => [newModul, ...prev]);
    resetForm();
    setModalVisible(false);
    Alert.alert('Berhasil ✅', 'Modul berhasil diunggah!');
  };

  const resetForm = () => {
    setFormJudul('');
    setFormMatkul(null);
    setFormTipe(null);
    setFormDeskripsi('');
    setIsMatkulDropdownOpen(false);
  };

  const tipeOptions: ('PDF' | 'PPT' | 'Video')[] = ['PDF', 'PPT', 'Video'];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerBackground}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Kelola Modul & Materi</Text>
          <View style={{ width: 40 }} />
        </View>
      </View>

      {/* Module List */}
      <FlatList
        data={modules}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        ListHeaderComponent={
          <View style={styles.listHeaderRow}>
            <Text style={styles.listHeaderText}>Modul Tersedia</Text>
            <Text style={styles.listHeaderCount}>{modules.length} modul</Text>
          </View>
        }
        renderItem={({ item }) => {
          const matkul = getMatkulById(item.matkul_id);
          const badge = tipeBadgeColors[item.tipe] || tipeBadgeColors.PDF;

          return (
            <View style={styles.modulCard}>
              <View style={styles.modulCardTop}>
                <View style={styles.modulIconBox}>
                  <MaterialCommunityIcons
                    name={badge.icon as any}
                    size={28}
                    color={badge.text}
                  />
                </View>
                <View style={styles.modulInfo}>
                  <Text style={styles.modulTitle} numberOfLines={2}>
                    {item.judul}
                  </Text>
                  <Text style={styles.modulMatkul}>{matkul?.nama || '-'}</Text>
                </View>
                <View style={[styles.tipeBadge, { backgroundColor: badge.bg }]}>
                  <Text style={[styles.tipeBadgeText, { color: badge.text }]}>
                    {item.tipe}
                  </Text>
                </View>
              </View>

              <View style={styles.modulMeta}>
                <Ionicons name="calendar-outline" size={14} color="#94A3B8" />
                <Text style={styles.modulDate}>{item.tanggal_upload}</Text>
              </View>

              {item.deskripsi ? (
                <Text style={styles.modulDesc} numberOfLines={2}>
                  {item.deskripsi}
                </Text>
              ) : null}

              <View style={styles.modulActions}>
                <TouchableOpacity
                  style={styles.editBtn}
                  onPress={() => handleEdit(item)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="create-outline" size={16} color={colors.primaryDark} />
                  <Text style={styles.editBtnText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.hapusBtn}
                  onPress={() => handleHapus(item.id)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="trash-outline" size={16} color={colors.error} />
                  <Text style={styles.hapusBtnText}>Hapus</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="book-off-outline" size={50} color={colors.border} />
            <Text style={styles.emptyText}>Belum ada modul</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
      >
        <Ionicons name="cloud-upload" size={24} color="#FFF" />
        <Text style={styles.fabText}>Upload Modul Baru</Text>
      </TouchableOpacity>

      {/* Upload Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Upload Modul Baru</Text>
              <TouchableOpacity
                onPress={() => {
                  resetForm();
                  setModalVisible(false);
                }}
              >
                <Ionicons name="close-circle" size={30} color="#CBD5E1" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Judul Modul */}
              <Text style={styles.fieldLabel}>Judul Modul</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Masukkan judul modul"
                placeholderTextColor="#CBD5E1"
                value={formJudul}
                onChangeText={setFormJudul}
              />

              {/* Pilih Matkul - Dropdown */}
              <Text style={styles.fieldLabel}>Pilih Mata Kuliah</Text>
              <TouchableOpacity
                style={[styles.ddSelector, isMatkulDropdownOpen && styles.ddSelectorActive]}
                onPress={() => setIsMatkulDropdownOpen(prev => !prev)}
                activeOpacity={0.8}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                  <Ionicons name="book-outline" size={18} color="#475569" style={{ marginRight: 10 }} />
                  <Text style={styles.ddSelectorText}>
                    {formMatkul
                      ? mockMatkul.find(m => m.id === formMatkul)?.nama
                      : 'Pilih Mata Kuliah...'}
                  </Text>
                </View>
                <Ionicons
                  name={isMatkulDropdownOpen ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color="#475569"
                />
              </TouchableOpacity>
              {isMatkulDropdownOpen && (
                <View style={styles.ddList}>
                  {mockMatkul.map((mk) => {
                    const isSelected = formMatkul === mk.id;
                    return (
                      <TouchableOpacity
                        key={mk.id}
                        style={[styles.ddItem, isSelected && styles.ddItemActive]}
                        onPress={() => {
                          setFormMatkul(mk.id);
                          setIsMatkulDropdownOpen(false);
                        }}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.ddItemText, isSelected && styles.ddItemTextActive]}>
                          {mk.nama}
                        </Text>
                        {isSelected && <Ionicons name="checkmark" size={18} color="#064E3B" />}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              {/* Tipe */}
              <Text style={styles.fieldLabel}>Tipe Materi</Text>
              <View style={styles.tipeRow}>
                {tipeOptions.map((t) => {
                  const badge = tipeBadgeColors[t];
                  return (
                    <TouchableOpacity
                      key={t}
                      style={[
                        styles.tipePill,
                        formTipe === t && { backgroundColor: badge.bg, borderColor: badge.text },
                      ]}
                      onPress={() => setFormTipe(t)}
                      activeOpacity={0.7}
                    >
                      <MaterialCommunityIcons
                        name={badge.icon as any}
                        size={20}
                        color={formTipe === t ? badge.text : '#94A3B8'}
                      />
                      <Text
                        style={[
                          styles.tipePillText,
                          formTipe === t && { color: badge.text },
                        ]}
                      >
                        {t}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Deskripsi */}
              <Text style={styles.fieldLabel}>Deskripsi</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                placeholder="Deskripsi singkat modul..."
                placeholderTextColor="#CBD5E1"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                value={formDeskripsi}
                onChangeText={setFormDeskripsi}
              />

              {/* Upload Button */}
              <TouchableOpacity
                style={styles.unggahBtn}
                onPress={handleUnggah}
                activeOpacity={0.7}
              >
                <Ionicons name="cloud-upload" size={20} color="#FFF" />
                <Text style={styles.unggahBtnText}>Unggah Modul</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  headerBackground: {
    backgroundColor: colors.primaryDark,
    paddingTop: Platform.OS === 'ios' ? 60 : 45,
    paddingBottom: 25,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 120,
  },
  listHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  listHeaderText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  listHeaderCount: {
    fontSize: 13,
    color: '#94A3B8',
  },
  modulCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  modulCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  modulIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  modulInfo: {
    flex: 1,
  },
  modulTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  modulMatkul: {
    fontSize: 12,
    color: '#64748B',
  },
  tipeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    marginLeft: 8,
  },
  tipeBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  modulMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    marginLeft: 60,
  },
  modulDate: {
    fontSize: 12,
    color: '#94A3B8',
    marginLeft: 5,
  },
  modulDesc: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 8,
    marginLeft: 60,
    lineHeight: 18,
  },
  modulActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 14,
    gap: 10,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  editBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primaryDark,
    marginLeft: 5,
  },
  hapusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  hapusBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.error,
    marginLeft: 5,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 15,
    color: '#94A3B8',
    marginTop: 12,
  },
  fab: {
    position: 'absolute',
    bottom: 90,
    right: 20,
    left: 20,
    backgroundColor: colors.primaryDark,
    borderRadius: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  fabText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    paddingTop: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 8,
    marginTop: 12,
  },
  textInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#1E293B',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  textArea: {
    minHeight: 100,
    paddingTop: 14,
  },
  ddSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    padding: 14,
    marginBottom: 4,
  },
  ddSelectorActive: {
    borderColor: colors.primaryDark,
    backgroundColor: '#FFFFFF',
  },
  ddSelectorText: {
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '500',
  },
  ddList: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    marginBottom: 4,
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 4,
  },
  ddItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  ddItemActive: {
    backgroundColor: '#ECFDF5',
  },
  ddItemText: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '500',
    flex: 1,
  },
  ddItemTextActive: {
    color: '#064E3B',
    fontWeight: '700',
  },
  tipeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  tipePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    gap: 6,
  },
  tipePillText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94A3B8',
  },
  unggahBtn: {
    flexDirection: 'row',
    backgroundColor: colors.primaryDark,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  unggahBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});

export default KelolaModulScreen;

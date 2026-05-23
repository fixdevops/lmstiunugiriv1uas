import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TouchableOpacity, 
  Modal, TextInput, Alert, Platform, StatusBar, KeyboardAvoidingView 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { mockDosen } from '../../data/mockData';
import { User } from '../../types';

// Theme colors - konsisten dengan dashboard
const THEME = {
  primary: '#16A34A',
  primaryDark: '#15803D',
  primaryLight: '#DCFCE7',
  text: '#111827',
  textMuted: '#6B7280',
  border: '#E5E7EB',
  bg: '#FFFFFF',
  bgSubtle: '#F9FAFB',
  danger: '#EF4444',
  dangerLight: '#FEE2E2',
};

const ManajemenDosenScreen = ({ navigation }: any) => {
  const [dosenList, setDosenList] = useState<User[]>(mockDosen);
  const [modalVisible, setModalVisible] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', nim_nip: '', email: '' });

  const handleOpenModal = (dosen?: User) => {
    if (dosen) {
      setIsEdit(true);
      setCurrentId(dosen.id);
      setFormData({ name: dosen.name, nim_nip: dosen.nim_nip || '', email: dosen.email });
    } else {
      setIsEdit(false);
      setCurrentId(null);
      setFormData({ name: '', nim_nip: '', email: '' });
    }
    setModalVisible(true);
  };

  const handleSave = () => {
    if (!formData.name || !formData.nim_nip || !formData.email) {
      Alert.alert('Error', 'Semua field harus diisi!');
      return;
    }

    if (isEdit && currentId) {
      setDosenList(prev =>
        prev.map(d =>
          d.id === currentId
            ? { ...d, name: formData.name, nim_nip: formData.nim_nip, email: formData.email }
            : d
        )
      );
      Alert.alert('Sukses', 'Data dosen berhasil diperbarui!');
    } else {
      const newDosen: User = {
        id: `d${Date.now()}`,
        name: formData.name,
        nim_nip: formData.nim_nip,
        email: formData.email,
        role: 'dosen',
      };
      setDosenList(prev => [...prev, newDosen]);
      Alert.alert('Sukses', 'Dosen baru berhasil ditambahkan!');
    }
    setModalVisible(false);
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Konfirmasi', `Yakin ingin menghapus dosen ${name}?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => {
          setDosenList(prev => prev.filter(d => d.id !== id));
          Alert.alert('Dihapus', 'Data dosen berhasil dihapus.');
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: User }) => (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{item.name}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>NIP:</Text>
            <Text style={styles.metaValue}>{item.nim_nip || '-'}</Text>
          </View>
          <Text style={styles.email}>{item.email}</Text>
        </View>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity 
          style={styles.actionBtn} 
          onPress={() => handleOpenModal(item)}
          activeOpacity={0.7}
        >
          <Text style={styles.actionBtnText}>Edit</Text>
        </TouchableOpacity>
        <View style={styles.actionDivider} />
        <TouchableOpacity 
          style={styles.actionBtnDanger} 
          onPress={() => handleDelete(item.id, item.name)}
          activeOpacity={0.7}
        >
          <Text style={styles.actionBtnTextDanger}>Hapus</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={THEME.primary} />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerSubtitle}>ADMIN PANEL</Text>
          <Text style={styles.headerTitle}>Manajemen Dosen</Text>
        </View>
        <TouchableOpacity style={styles.headerAction}>
          <Ionicons name="search" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Stats Bar */}
      <View style={styles.statsBar}>
        <Text style={styles.statsLabel}>Total Dosen</Text>
        <Text style={styles.statsValue}>{dosenList.length}</Text>
      </View>

      {/* List */}
      <FlatList
        data={dosenList}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color="#9CA3AF" />
            <Text style={styles.emptyText}>Belum ada data dosen</Text>
            <TouchableOpacity 
              style={styles.emptyAction}
              onPress={() => handleOpenModal()}
            >
              <Text style={styles.emptyActionText}>Tambah Dosen</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => handleOpenModal()} 
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={24} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {isEdit ? 'Edit Dosen' : 'Tambah Dosen'}
              </Text>
              <TouchableOpacity 
                style={styles.modalClose}
                onPress={() => setModalVisible(false)}
              >
                <Ionicons name="close" size={24} color={THEME.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>NIP <Text style={styles.required}>*</Text></Text>
                <TextInput
                  style={styles.input}
                  placeholder="Contoh: 198001012005011001"
                  value={formData.nim_nip}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, nim_nip: text }))}
                  keyboardType="numeric"
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nama Lengkap <Text style={styles.required}>*</Text></Text>
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan nama beserta gelar"
                  value={formData.name}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email <Text style={styles.required}>*</Text></Text>
                <TextInput
                  style={styles.input}
                  placeholder="nama@universitas.ac.id"
                  value={formData.email}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, email: text }))}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholderTextColor="#9CA3AF"
                />
              </View>
            </View>

            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.modalBtnSecondary} 
                onPress={() => setModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.modalBtnSecondaryText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalBtnPrimary} 
                onPress={handleSave}
                activeOpacity={0.7}
              >
                <Text style={styles.modalBtnPrimaryText}>Simpan Data</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: THEME.bg 
  },

  // Header
  header: {
    backgroundColor: THEME.primary,
    paddingTop: Platform.OS === 'ios' ? 52 : 42,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flex: 1,
  },
  headerSubtitle: {
    color: '#86EFAC',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 4,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
  },
  headerAction: {
    padding: 8,
  },

  // Stats Bar
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: THEME.bgSubtle,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  statsLabel: {
    fontSize: 13,
    color: THEME.textMuted,
    fontWeight: '500',
  },
  statsValue: {
    fontSize: 20,
    fontWeight: '700',
    color: THEME.text,
  },

  // List
  listContent: {
    padding: 20,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: THEME.bg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: THEME.border,
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardContent: {
    flexDirection: 'row',
    padding: 16,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: THEME.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  avatarText: {
    color: THEME.primaryDark,
    fontSize: 18,
    fontWeight: '700',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: THEME.text,
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  metaLabel: {
    fontSize: 12,
    color: THEME.textMuted,
    marginRight: 4,
  },
  metaValue: {
    fontSize: 12,
    color: THEME.text,
    fontWeight: '500',
  },
  email: {
    fontSize: 12,
    color: THEME.textMuted,
  },
  cardActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: THEME.border,
    backgroundColor: THEME.bgSubtle,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: THEME.border,
  },
  actionBtnDanger: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionDivider: {
    width: 1,
    backgroundColor: THEME.border,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.primary,
  },
  actionBtnTextDanger: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.danger,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 14,
    color: THEME.textMuted,
    marginTop: 16,
    marginBottom: 20,
  },
  emptyAction: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: THEME.primaryLight,
    borderRadius: 8,
  },
  emptyActionText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.primaryDark,
  },

  // FAB
  fab: {
    position: 'absolute',
    bottom: 90,
    right: 20,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: THEME.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: THEME.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: THEME.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.text,
  },
  modalClose: {
    padding: 4,
  },
  form: {
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.text,
    marginBottom: 8,
  },
  required: {
    color: THEME.danger,
  },
  input: {
    backgroundColor: THEME.bgSubtle,
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: 10,
    paddingVertical: 13,
    paddingHorizontal: 14,
    fontSize: 14,
    color: THEME.text,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalBtnSecondary: {
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  modalBtnSecondaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textMuted,
  },
  modalBtnPrimary: {
    backgroundColor: THEME.primary,
    paddingVertical: 13,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  modalBtnPrimaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default ManajemenDosenScreen;
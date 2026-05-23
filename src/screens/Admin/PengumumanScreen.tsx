import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { mockPengumuman, Pengumuman } from '../../data/mockData';

type TargetType = 'Semua' | 'Dosen' | 'Mahasiswa';

const PengumumanScreen = () => {
  const [pengumumanList, setPengumumanList] = useState<Pengumuman[]>([...mockPengumuman]);
  const [modalVisible, setModalVisible] = useState(false);

  // Form state
  const [formJudul, setFormJudul] = useState('');
  const [formIsi, setFormIsi] = useState('');
  const [formTarget, setFormTarget] = useState<TargetType>('Semua');

  const targetOptions: TargetType[] = ['Semua', 'Dosen', 'Mahasiswa'];

  const getTargetBadgeStyle = (target: TargetType) => {
    switch (target) {
      case 'Semua':
        return { bg: '#ECFDF5', text: colors.primaryDark };
      case 'Dosen':
        return { bg: '#EFF6FF', text: '#2563EB' };
      case 'Mahasiswa':
        return { bg: '#FEF9C3', text: '#92400E' };
      default:
        return { bg: '#F3F4F6', text: '#6B7280' };
    }
  };

  const getTargetIcon = (target: TargetType) => {
    switch (target) {
      case 'Semua':
        return 'people';
      case 'Dosen':
        return 'briefcase';
      case 'Mahasiswa':
        return 'school';
      default:
        return 'people';
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' };
    return date.toLocaleDateString('id-ID', options);
  };

  const openCreateModal = () => {
    setFormJudul('');
    setFormIsi('');
    setFormTarget('Semua');
    setModalVisible(true);
  };

  const handleKirim = () => {
    if (!formJudul.trim() || !formIsi.trim()) {
      Alert.alert('Error', 'Judul dan isi pengumuman harus diisi!');
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const newPengumuman: Pengumuman = {
      id: `p${Date.now()}`,
      judul: formJudul,
      isi: formIsi,
      tanggal: today,
      target: formTarget,
    };

    setPengumumanList((prev) => [newPengumuman, ...prev]);
    setModalVisible(false);
    Alert.alert('Berhasil', `Pengumuman berhasil dikirim ke: ${formTarget}`);
  };

  const handleDelete = (item: Pengumuman) => {
    Alert.alert(
      'Konfirmasi Hapus',
      `Hapus pengumuman "${item.judul}"?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => setPengumumanList((prev) => prev.filter((p) => p.id !== item.id)),
        },
      ]
    );
  };

  const renderPengumumanCard = ({ item }: { item: Pengumuman }) => {
    const badge = getTargetBadgeStyle(item.target);
    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <View style={styles.cardIconBox}>
            <Ionicons name="megaphone" size={22} color="#EA580C" />
          </View>
          <View style={styles.cardTopInfo}>
            <Text style={styles.cardTitle} numberOfLines={2}>
              {item.judul}
            </Text>
            <Text style={styles.cardDate}>{formatDate(item.tanggal)}</Text>
          </View>
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={() => handleDelete(item)}
          >
            <Ionicons name="trash-outline" size={18} color="#EF4444" />
          </TouchableOpacity>
        </View>
        <Text style={styles.cardIsi} numberOfLines={3}>
          {item.isi}
        </Text>
        <View style={styles.cardFooter}>
          <View style={[styles.targetBadge, { backgroundColor: badge.bg }]}>
            <Ionicons name={getTargetIcon(item.target) as any} size={14} color={badge.text} />
            <Text style={[styles.targetBadgeText, { color: badge.text }]}>{item.target}</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Pengumuman</Text>
            <Text style={styles.headerSubtitle}>
              {pengumumanList.length} pengumuman terkirim
            </Text>
          </View>
          <View style={styles.headerIconBox}>
            <MaterialCommunityIcons name="bullhorn-outline" size={28} color="#FFF" />
          </View>
        </View>
      </View>

      {/* List */}
      <FlatList
        data={pengumumanList}
        keyExtractor={(item) => item.id}
        renderItem={renderPengumumanCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="bullhorn-variant-outline" size={64} color={colors.border} />
            <Text style={styles.emptyText}>Belum ada pengumuman</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={openCreateModal} activeOpacity={0.8}>
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>

      {/* Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.modalScrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Buat Pengumuman Baru</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Ionicons name="close" size={24} color={colors.text} />
                </TouchableOpacity>
              </View>

              <Text style={styles.inputLabel}>Judul Pengumuman</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan judul pengumuman"
                placeholderTextColor="#9CA3AF"
                value={formJudul}
                onChangeText={setFormJudul}
              />

              <Text style={styles.inputLabel}>Isi Pengumuman</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Tulis isi pengumuman..."
                placeholderTextColor="#9CA3AF"
                value={formIsi}
                onChangeText={setFormIsi}
                multiline
                numberOfLines={5}
                textAlignVertical="top"
              />

              <Text style={styles.inputLabel}>Target Penerima</Text>
              <View style={styles.pillsContainer}>
                {targetOptions.map((option) => {
                  const isSelected = formTarget === option;
                  return (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.pill,
                        isSelected && styles.pillSelected,
                      ]}
                      onPress={() => setFormTarget(option)}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name={getTargetIcon(option) as any}
                        size={16}
                        color={isSelected ? '#FFF' : colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.pillText,
                          isSelected && styles.pillTextSelected,
                        ]}
                      >
                        {option}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TouchableOpacity style={styles.sendBtn} onPress={handleKirim} activeOpacity={0.8}>
                <Ionicons name="send" size={18} color="#FFF" />
                <Text style={styles.sendBtnText}>Kirim Pengumuman</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelFullBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelFullBtnText}>Batal</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    backgroundColor: colors.primaryDark,
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
    paddingBottom: 30,
    paddingHorizontal: 25,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#A7F3D0',
    marginTop: 4,
  },
  headerIconBox: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  cardIconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#FFEDD5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardTopInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 3,
  },
  cardDate: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  deleteBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FEF2F2',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  cardIsi: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
  },
  targetBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 5,
  },
  targetBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    fontSize: 15,
    color: colors.textSecondary,
    marginTop: 12,
  },
  fab: {
    position: 'absolute',
    bottom: 30,
    right: 25,
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
  },
  textArea: {
    minHeight: 120,
    paddingTop: 14,
  },
  pillsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: '#F9FAFB',
  },
  pillSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  pillTextSelected: {
    color: '#FFFFFF',
  },
  sendBtn: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 28,
  },
  sendBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelFullBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  cancelFullBtnText: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '600',
  },
});

export default PengumumanScreen;

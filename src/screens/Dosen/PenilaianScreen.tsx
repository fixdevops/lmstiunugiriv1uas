import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { mockMahasiswa, mockMatkul } from '../../data/mockData';

const PenilaianScreen = () => {
  const [selectedMatkul, setSelectedMatkul] = useState<string | null>(null);
  const [grades, setGrades] = useState<Record<string, string>>({});

  const handleGradeChange = (studentId: string, value: string) => {
    // Only allow numbers 0-100
    const numVal = value.replace(/[^0-9]/g, '');
    if (numVal === '' || (parseInt(numVal, 10) >= 0 && parseInt(numVal, 10) <= 100)) {
      setGrades((prev) => ({ ...prev, [studentId]: numVal }));
    }
  };

  const handleSimpan = () => {
    Alert.alert('Berhasil ✅', 'Nilai berhasil disimpan!', [{ text: 'OK' }]);
  };

  const selectedMatkulData = mockMatkul.find((m) => m.id === selectedMatkul);

  const getGradeLetter = (score: string) => {
    const num = parseInt(score, 10);
    if (isNaN(num)) return '-';
    if (num >= 85) return 'A';
    if (num >= 70) return 'B';
    if (num >= 55) return 'C';
    if (num >= 40) return 'D';
    return 'E';
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={styles.headerBackground}>
        <View style={styles.headerContent}>
          <TouchableOpacity style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Input Nilai Mahasiswa</Text>
          <View style={{ width: 40 }} />
        </View>
      </View>

      <FlatList
        data={selectedMatkul ? mockMahasiswa : []}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        ListHeaderComponent={
          <>
            {/* Matkul Selector Label */}
            <Text style={styles.selectorLabel}>Pilih Mata Kuliah</Text>

            {/* Matkul Pills */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.pillsContainer}
              contentContainerStyle={styles.pillsContent}
            >
              {mockMatkul.map((mk) => (
                <TouchableOpacity
                  key={mk.id}
                  style={[
                    styles.pill,
                    selectedMatkul === mk.id && styles.pillActive,
                  ]}
                  onPress={() => setSelectedMatkul(mk.id)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.pillText,
                      selectedMatkul === mk.id && styles.pillTextActive,
                    ]}
                  >
                    {mk.nama}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Selected Matkul Info */}
            {selectedMatkulData && (
              <View style={styles.matkulInfoCard}>
                <View style={styles.matkulInfoIcon}>
                  <Ionicons name="book" size={22} color={colors.primaryDark} />
                </View>
                <View style={styles.matkulInfoText}>
                  <Text style={styles.matkulInfoName}>{selectedMatkulData.nama}</Text>
                  <Text style={styles.matkulInfoDetail}>
                    {selectedMatkulData.kode} • {selectedMatkulData.sks} SKS
                  </Text>
                </View>
              </View>
            )}

            {/* Student List Header */}
            {selectedMatkul && (
              <View style={styles.listHeader}>
                <Text style={styles.listHeaderText}>Daftar Mahasiswa</Text>
                <Text style={styles.listHeaderCount}>{mockMahasiswa.length} siswa</Text>
              </View>
            )}

            {!selectedMatkul && (
              <View style={styles.emptyState}>
                <Ionicons name="school-outline" size={50} color={colors.border} />
                <Text style={styles.emptyTitle}>Pilih Mata Kuliah</Text>
                <Text style={styles.emptyDesc}>
                  Silakan pilih mata kuliah terlebih dahulu untuk menginput nilai mahasiswa
                </Text>
              </View>
            )}
          </>
        }
        renderItem={({ item, index }) => (
          <View style={styles.studentCard}>
            <View style={styles.studentTop}>
              <View style={styles.studentAvatar}>
                <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
              </View>
              <View style={styles.studentInfo}>
                <Text style={styles.studentName}>{item.name}</Text>
                <Text style={styles.studentNim}>NIM: {item.nim_nip}</Text>
              </View>
              {grades[item.id] && (
                <View
                  style={[
                    styles.gradeBadge,
                    {
                      backgroundColor:
                        parseInt(grades[item.id], 10) >= 55 ? '#ECFDF5' : '#FEF2F2',
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.gradeBadgeText,
                      {
                        color:
                          parseInt(grades[item.id], 10) >= 55
                            ? colors.primaryDark
                            : colors.error,
                      },
                    ]}
                  >
                    {getGradeLetter(grades[item.id])}
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.gradeInputRow}>
              <Text style={styles.gradeLabel}>Nilai (0-100):</Text>
              <TextInput
                style={styles.gradeInput}
                placeholder="0"
                placeholderTextColor="#CBD5E1"
                keyboardType="numeric"
                maxLength={3}
                value={grades[item.id] || ''}
                onChangeText={(val) => handleGradeChange(item.id, val)}
              />
            </View>
          </View>
        )}
        ListFooterComponent={
          selectedMatkul ? (
            <TouchableOpacity
              style={styles.simpanBtn}
              onPress={handleSimpan}
              activeOpacity={0.7}
            >
              <Ionicons name="save" size={20} color="#FFF" />
              <Text style={styles.simpanBtnText}>Simpan Semua Nilai</Text>
            </TouchableOpacity>
          ) : null
        }
      />
    </KeyboardAvoidingView>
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
    paddingBottom: 110,
  },
  selectorLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
  },
  pillsContainer: {
    marginBottom: 16,
  },
  pillsContent: {
    gap: 8,
  },
  pill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    marginRight: 8,
  },
  pillActive: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  pillTextActive: {
    color: '#FFFFFF',
  },
  matkulInfoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderRadius: 16,
    padding: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  matkulInfoIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  matkulInfoText: {
    flex: 1,
  },
  matkulInfoName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#065F46',
  },
  matkulInfoDetail: {
    fontSize: 12,
    color: '#047857',
    marginTop: 2,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  listHeaderText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  listHeaderCount: {
    fontSize: 13,
    color: '#94A3B8',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#64748B',
    marginTop: 12,
  },
  emptyDesc: {
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 30,
  },
  studentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  studentTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  studentAvatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.primaryDark,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
  },
  studentNim: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  gradeBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradeBadgeText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  gradeInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  gradeLabel: {
    fontSize: 13,
    color: '#64748B',
    marginRight: 10,
  },
  gradeInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
    paddingVertical: 10,
    textAlign: 'right',
  },
  simpanBtn: {
    flexDirection: 'row',
    backgroundColor: colors.primaryDark,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    shadowColor: colors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  simpanBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});

export default PenilaianScreen;

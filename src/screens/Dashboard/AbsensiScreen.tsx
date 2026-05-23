import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Platform } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';

const AbsensiScreen = ({ route, navigation }: any) => {
  const [activeTab, setActiveTab] = useState<'absen' | 'izin'>('absen');

  useEffect(() => {
    if (route?.params?.initialTab) {
      setActiveTab(route.params.initialTab);
    }
  }, [route?.params?.initialTab]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Absensi & Izin</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Tab Switcher */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tabBtn, activeTab === 'absen' && styles.tabBtnActive]}
          onPress={() => setActiveTab('absen')}
        >
          <Text style={[styles.tabText, activeTab === 'absen' && styles.tabTextActive]}>Kehadiran</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tabBtn, activeTab === 'izin' && styles.tabBtnActive]}
          onPress={() => setActiveTab('izin')}
        >
          <Text style={[styles.tabText, activeTab === 'izin' && styles.tabTextActive]}>Pengajuan Izin</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {activeTab === 'absen' ? (
          <View style={styles.absenContainer}>
            <View style={styles.scanCircle}>
              <Ionicons name="finger-print" size={80} color={colors.primary} />
            </View>
            <Text style={styles.scanTitle}>Ketuk untuk Absen</Text>
            <Text style={styles.scanDesc}>Jadwal saat ini: Pemrograman Web Lanjut</Text>
            
            <TouchableOpacity style={styles.actionBtn}>
              <Text style={styles.actionBtnText}>Konfirmasi Kehadiran</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.izinContainer}>
            <Text style={styles.label}>Pilih Jenis Izin</Text>
            <View style={styles.row}>
              <TouchableOpacity style={styles.radioBtnActive}>
                <Text style={styles.radioTextActive}>Sakit</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.radioBtn}>
                <Text style={styles.radioText}>Izin Keluar/Acara</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Keterangan (Alasan)</Text>
            <TextInput 
              style={styles.inputArea}
              placeholder="Tuliskan alasan izin di sini..."
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <TouchableOpacity style={styles.uploadBtn}>
              <Ionicons name="cloud-upload-outline" size={24} color={colors.primary} />
              <Text style={styles.uploadText}>Unggah Surat/Bukti (PDF/JPG)</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.submitBtn}>
              <Text style={styles.submitBtnText}>Kirim Pengajuan Izin</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    backgroundColor: colors.primary,
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  tabContainer: {
    flexDirection: 'row',
    margin: 20,
    backgroundColor: '#E5E7EB',
    borderRadius: 12,
    padding: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabBtnActive: {
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    color: '#6B7280',
    fontWeight: '600',
  },
  tabTextActive: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  absenContainer: {
    alignItems: 'center',
    marginTop: 40,
  },
  scanCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#A7F3D0',
    marginBottom: 20,
  },
  scanTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  scanDesc: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 40,
  },
  actionBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 30,
    width: '100%',
    alignItems: 'center',
  },
  actionBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  izinContainer: {
    marginTop: 10,
  },
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 10,
    marginTop: 15,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  radioBtn: {
    flex: 1,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    alignItems: 'center',
  },
  radioBtnActive: {
    flex: 1,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: '#ECFDF5',
    borderRadius: 10,
    alignItems: 'center',
  },
  radioText: {
    color: '#6B7280',
    fontWeight: '600',
  },
  radioTextActive: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  inputArea: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 15,
    fontSize: 15,
    minHeight: 120,
    color: '#1F2937',
  },
  uploadBtn: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  uploadText: {
    marginLeft: 10,
    color: '#4B5563',
    fontWeight: '600',
  },
  submitBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 30,
  },
  submitBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AbsensiScreen;

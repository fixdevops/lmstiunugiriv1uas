import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  ActivityIndicator,
  Platform,
  Linking,
  Image,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSupabase } from '../../context/SupabaseContext';
import { fetchKelas, fetchMatkul, fetchMahasiswaByKelas } from '../../services/lmsApi';
import {
  fetchRekapAbsensiByJadwal,
  createAbsensiRecord,
  updateAbsensiRecord,
  deleteAbsensiRecord,
  resolveJadwalIdForAbsensi,
  fetchDetailIzin,
  getIzinFileSignedUrl,
  type RekapAbsensiHarian,
  type AbsensiStatus,
  type AbsensiRecord,
} from '../../services/absensiApi';
import { exportRekapAbsensiToExcel } from '../../utils/exportUtils';
import { formatTanggalAbsensi, formatTanggalSingkat } from '../../utils/qrAbsensi';
import { showAlert, showConfirm, showSuccess } from '../../utils/alertUtils';
import { outerContainerStyle, innerContainerStyle } from '../../utils/responsive';
import AdminScreenHeader from '../../components/AdminScreenHeader';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import type { Matkul, Kelas, User } from '../../types';

const PRIMARY = '#10B981';
const STATUS_OPTS: { value: AbsensiStatus; label: string; color: string }[] = [
  { value: 'hadir', label: 'Hadir', color: '#10B981' },
  { value: 'izin', label: 'Izin', color: '#3B82F6' },
  { value: 'sakit', label: 'Sakit', color: '#F59E0B' },
  { value: 'alfa', label: 'Alfa', color: '#EF4444' },
];

const RekapAbsensiScreen = ({ navigation }: { navigation: { goBack: () => void } }) => {
  const { user } = useSupabase();
  const [matkulList, setMatkulList] = useState<Matkul[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [mahasiswaList, setMahasiswaList] = useState<User[]>([]);
  const [selectedMatkul, setSelectedMatkul] = useState<Matkul | null>(null);
  const [selectedKelas, setSelectedKelas] = useState<Kelas | null>(null);
  const [rekap, setRekap] = useState<RekapAbsensiHarian[]>([]);
  const [expandedTanggal, setExpandedTanggal] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [jadwalId, setJadwalId] = useState<string | null>(null);

  const [formModal, setFormModal] = useState(false);
  const [editRecord, setEditRecord] = useState<AbsensiRecord | null>(null);
  const [formMhsId, setFormMhsId] = useState<string | null>(null);
  const [formStatus, setFormStatus] = useState<AbsensiStatus>('hadir');
  const [formTanggal, setFormTanggal] = useState('');
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Detail Izin Modal
  const [detailModal, setDetailModal] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailData, setDetailData] = useState<{alasan: string, file_url?: string} | null>(null);
  const [detailTarget, setDetailTarget] = useState<AbsensiRecord | null>(null);
  const [signedImageUrl, setSignedImageUrl] = useState<string | null>(null);

  const openDetailIzin = async (record: AbsensiRecord) => {
    if (!record.sesi_id) {
      showAlert('Info', 'Tidak ada data pengajuan untuk entri manual ini.');
      return;
    }
    setDetailTarget(record);
    setDetailModal(true);
    setDetailLoading(true);
    setDetailData(null);
    try {
      const data = await fetchDetailIzin(record.sesi_id, record.mahasiswa_id);
      setDetailData(data || { alasan: 'Tidak ada lampiran/keterangan (Diinput manual oleh dosen)' });
      // Resolve signed URL jika ada file
      if (data?.file_url) {
        const signed = await getIzinFileSignedUrl(data.file_url);
        setSignedImageUrl(signed);
      } else {
        setSignedImageUrl(null);
      }
    } catch (e) {} finally {
      setDetailLoading(false);
    }
  };

  const mhsMap = useMemo(() => {
    const m = new Map<string, { name: string; nim_nip: string }>();
    mahasiswaList.forEach((x) => m.set(x.id, { name: x.name, nim_nip: x.nim_nip ?? '' }));
    return m;
  }, [mahasiswaList]);

  const loadFilters = useCallback(async () => {
    if (!user?.id) return;
    try {
      const [allMatkul, allKelas] = await Promise.all([fetchMatkul(), fetchKelas()]);
      const myMatkul = user.matkul_ids?.length
        ? allMatkul.filter((m) => user.matkul_ids!.includes(m.id))
        : allMatkul;
      const myKelas = user.kelas_ids?.length
        ? allKelas.filter((k) => user.kelas_ids!.includes(k.id))
        : allKelas;
      setMatkulList(myMatkul);
      setKelasList(myKelas);
      if (!selectedMatkul && myMatkul.length > 0) setSelectedMatkul(myMatkul[0]);
      if (!selectedKelas && myKelas.length > 0) setSelectedKelas(myKelas[0]);
    } catch {
      showAlert('Error', 'Gagal memuat filter.');
    }
  }, [user?.id, user?.matkul_ids, user?.kelas_ids]);

  const loadRekap = useCallback(async () => {
    if (!user?.id || !selectedMatkul || !selectedKelas) {
      setRekap([]);
      return;
    }
    setLoading(true);
    try {
      const jId = await resolveJadwalIdForAbsensi(
        selectedMatkul.id,
        selectedKelas.id,
        user.id
      );
      setJadwalId(jId);
      const mhs = await fetchMahasiswaByKelas(selectedKelas.id);
      setMahasiswaList(mhs);
      const data = await fetchRekapAbsensiByJadwal(
        jId,
        mhs.map((m) => m.id),
        new Map(mhs.map((m) => [m.id, { name: m.name, nim_nip: m.nim_nip ?? '' }]))
      );
      setRekap(data);
      if (data.length > 0) {
        setExpandedTanggal((prev) => prev ?? data[0].tanggal);
      }
    } catch (e: unknown) {
      showAlert('Error', e instanceof Error ? e.message : 'Gagal memuat rekap.');
    } finally {
      setLoading(false);
    }
  }, [user?.id, selectedMatkul, selectedKelas]);

  useFocusEffect(
    useCallback(() => {
      loadFilters();
    }, [loadFilters])
  );

  useFocusEffect(
    useCallback(() => {
      loadRekap();
    }, [loadRekap])
  );

  useRealtimeRefresh(
    ['absensi', 'absensi_sesi'],
    loadRekap,
    !!selectedMatkul && !!selectedKelas
  );

  const openCreate = (tanggal: string, mhsId?: string) => {
    setEditRecord(null);
    setFormMhsId(mhsId ?? mahasiswaList[0]?.id ?? null);
    setFormStatus('hadir');
    setFormTanggal(tanggal);
    setFormModal(true);
  };

  const openEdit = (record: AbsensiRecord) => {
    setEditRecord(record);
    setFormMhsId(record.mahasiswa_id);
    setFormStatus(record.status);
    setFormTanggal(record.tanggal);
    setFormModal(true);
  };

  const handleSave = async () => {
    if (!user?.id || !jadwalId || !formMhsId || !formTanggal) {
      showAlert('Peringatan', 'Lengkapi data mahasiswa dan tanggal.');
      return;
    }
    setSaving(true);
    try {
      if (editRecord) {
        await updateAbsensiRecord(editRecord.id, formStatus);
        showSuccess('Absensi diperbarui.');
      } else {
        await createAbsensiRecord({
          jadwalId,
          dosenId: user.id,
          mahasiswaId: formMhsId,
          tanggal: formTanggal,
          status: formStatus,
        });
        showSuccess('Absensi ditambahkan.');
      }
      setFormModal(false);
      await loadRekap();
    } catch (e: unknown) {
      showAlert('Error', e instanceof Error ? e.message : 'Gagal menyimpan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (record: AbsensiRecord) => {
    showConfirm('Hapus', `Hapus absensi ${record.mahasiswa_name}?`, async () => {
      try {
        await deleteAbsensiRecord(record.id);
        showSuccess('Data dihapus.');
        await loadRekap();
      } catch (e: unknown) {
        showAlert('Error', e instanceof Error ? e.message : 'Gagal menghapus.');
      }
    }, true);
  };

  const handleExportExcel = async () => {
    if (rekap.length === 0 || !selectedMatkul || !selectedKelas) {
      showAlert('Info', 'Tidak ada data untuk diekspor.');
      return;
    }
    setExporting(true);
    const { success, message } = await exportRekapAbsensiToExcel(
      rekap,
      selectedMatkul.nama,
      selectedKelas.nama
    );
    setExporting(false);
    if (!success) {
      showAlert('Error', message);
    } else if (Platform.OS !== 'web') {
      showSuccess(message);
    }
  };

  const renderMhsRow = (record: AbsensiRecord, statusColor: string) => {
    const isIzin = record.status === 'izin' || record.status === 'sakit';
    return (
      <View key={record.id} style={styles.mhsRow}>
        <View style={[styles.mhsAvatar, { backgroundColor: `${statusColor}22` }]}>
          <Text style={[styles.mhsAvatarText, { color: statusColor }]}>
            {(record.mahasiswa_name ?? '?').charAt(0).toUpperCase()}
          </Text>
        </View>
        <TouchableOpacity 
          style={{ flex: 1 }} 
          activeOpacity={isIzin ? 0.6 : 1}
          onPress={() => isIzin && openDetailIzin(record)}
        >
          <Text style={styles.mhsName}>{record.mahasiswa_name}</Text>
          <Text style={styles.mhsNim}>NIM: {record.mahasiswa_nim}</Text>
          {isIzin && <Text style={{ fontSize: 10, color: '#3B82F6', marginTop: 2, fontWeight: '600' }}>Lihat detail izin →</Text>}
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={() => openEdit(record)}>
          <Ionicons name="pencil" size={18} color="#64748B" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={() => handleDelete(record)}>
          <Ionicons name="trash-outline" size={18} color="#EF4444" />
        </TouchableOpacity>
      </View>
    );
  };

  const renderSection = (
    title: string,
    color: string,
    items: AbsensiRecord[] | { id: string; name: string; nim_nip: string }[],
    tanggal: string,
    isBelum = false
  ) => {
    if (items.length === 0) return null;
    return (
      <View style={styles.section}>
        <View style={[styles.sectionBadge, { backgroundColor: `${color}18` }]}>
          <Text style={[styles.sectionTitle, { color }]}>{title} ({items.length})</Text>
        </View>
        {isBelum
          ? (items as { id: string; name: string; nim_nip: string }[]).map((m) => (
              <View key={m.id} style={styles.mhsRow}>
                <View style={[styles.mhsAvatar, { backgroundColor: '#F1F5F9' }]}>
                  <Text style={[styles.mhsAvatarText, { color: '#64748B' }]}>
                    {m.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.mhsName}>{m.name}</Text>
                  <Text style={styles.mhsNim}>NIM: {m.nim_nip}</Text>
                </View>
                <TouchableOpacity
                  style={styles.addSmallBtn}
                  onPress={() => openCreate(tanggal, m.id)}
                >
                  <Text style={styles.addSmallText}>+ Catat</Text>
                </TouchableOpacity>
              </View>
            ))
          : (items as AbsensiRecord[]).map((r) => renderMhsRow(r, color))}
      </View>
    );
  };

  return (
    <View style={outerContainerStyle as object}>
      <View style={[innerContainerStyle as object, styles.container]}>
        <AdminScreenHeader
          title="Rekap Absensi"
          subtitle="Per tanggal · Hadir · Izin · Alfa"
          onBack={() => navigation.goBack()}
          right={
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                style={styles.headerActionBtn}
                onPress={handleExportExcel}
                disabled={exporting}
              >
                {exporting ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Ionicons name="download-outline" size={22} color="#FFF" />
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.headerActionBtn}
                onPress={() => openCreate(new Date().toISOString().slice(0, 10))}
              >
                <Ionicons name="add" size={26} color="#FFF" />
              </TouchableOpacity>
            </View>
          }
        />

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionLabel}>MATA KULIAH</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
            {matkulList.map((m) => (
              <TouchableOpacity
                key={m.id}
                style={[styles.chip, selectedMatkul?.id === m.id && styles.chipOn]}
                onPress={() => {
                  setSelectedMatkul(m);
                  setExpandedTanggal(null);
                }}
              >
                <Text style={[styles.chipText, selectedMatkul?.id === m.id && styles.chipTextOn]}>
                  {m.nama}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.sectionLabel}>KELAS</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            {kelasList.map((k) => (
              <TouchableOpacity
                key={k.id}
                style={[styles.chip, selectedKelas?.id === k.id && styles.chipOn]}
                onPress={() => {
                  setSelectedKelas(k);
                  setExpandedTanggal(null);
                }}
              >
                <Text style={[styles.chipText, selectedKelas?.id === k.id && styles.chipTextOn]}>
                  Kelas {k.nama}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {loading ? (
            <ActivityIndicator color={PRIMARY} style={{ marginTop: 40 }} />
          ) : rekap.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="calendar-outline" size={48} color="#CBD5E1" />
              <Text style={styles.emptyText}>Belum ada data absensi untuk jadwal ini.</Text>
              <Text style={styles.emptyHint}>Buka sesi absensi atau tambah manual dengan tombol +</Text>
            </View>
          ) : (
            rekap.map((day) => {
              const open = expandedTanggal === day.tanggal;
              const total =
                day.hadir.length + day.izin.length + day.alfa.length + day.belum.length;
              return (
                <View key={day.tanggal} style={styles.dayCard}>
                  <TouchableOpacity
                    style={styles.dayHeader}
                    onPress={() => setExpandedTanggal(open ? null : day.tanggal)}
                    activeOpacity={0.85}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.dayDate}>{formatTanggalSingkat(day.tanggal)}</Text>
                      <Text style={styles.dayFull}>{formatTanggalAbsensi(day.tanggal)}</Text>
                    </View>
                    <View style={styles.countRow}>
                      <Text style={[styles.countPill, { color: '#10B981' }]}>H {day.hadir.length}</Text>
                      <Text style={[styles.countPill, { color: '#3B82F6' }]}>I {day.izin.length}</Text>
                      <Text style={[styles.countPill, { color: '#EF4444' }]}>A {day.alfa.length}</Text>
                    </View>
                    <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color="#64748B" />
                  </TouchableOpacity>

                  {open && (
                    <View style={styles.dayBody}>
                      {day.is_open && (
                        <View style={styles.openBadge}>
                          <Text style={styles.openBadgeText}>Sesi masih terbuka</Text>
                        </View>
                      )}
                      {renderSection('Hadir', '#10B981', day.hadir, day.tanggal)}
                      {renderSection('Izin / Sakit', '#3B82F6', day.izin, day.tanggal)}
                      {renderSection('Alfa', '#EF4444', day.alfa, day.tanggal)}
                      {renderSection('Belum tercatat', '#64748B', day.belum, day.tanggal, true)}
                      <TouchableOpacity
                        style={styles.addDayBtn}
                        onPress={() => openCreate(day.tanggal)}
                      >
                        <Ionicons name="add-circle-outline" size={18} color={PRIMARY} />
                        <Text style={styles.addDayText}>Tambah absensi — {formatTanggalSingkat(day.tanggal)}</Text>
                      </TouchableOpacity>
                      <Text style={styles.totalFoot}>
                        Total mahasiswa kelas: {total} / {mahasiswaList.length || '—'}
                      </Text>
                    </View>
                  )}
                </View>
              );
            })
          )}
        </ScrollView>

        <Modal visible={formModal} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalBox}>
              <Text style={styles.modalTitle}>
                {editRecord ? 'Ubah Absensi' : 'Tambah Absensi'}
              </Text>

              {!editRecord && (
                <>
                  <Text style={styles.modalLabel}>Mahasiswa</Text>
                  <ScrollView style={styles.mhsPicker} nestedScrollEnabled>
                    {mahasiswaList.map((m) => (
                      <TouchableOpacity
                        key={m.id}
                        style={[styles.mhsPickRow, formMhsId === m.id && styles.mhsPickOn]}
                        onPress={() => setFormMhsId(m.id)}
                      >
                        <Text style={styles.mhsPickName}>{m.name}</Text>
                        <Text style={styles.mhsPickNim}>{m.nim_nip}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </>
              )}

              {editRecord && (
                <Text style={styles.editName}>
                  {editRecord.mahasiswa_name} · {editRecord.mahasiswa_nim}
                </Text>
              )}

              <Text style={styles.modalLabel}>Tanggal: {formatTanggalSingkat(formTanggal)}</Text>

              <Text style={styles.modalLabel}>Status</Text>
              <View style={styles.statusRow}>
                {STATUS_OPTS.map((o) => (
                  <TouchableOpacity
                    key={o.value}
                    style={[
                      styles.statusChip,
                      formStatus === o.value && { backgroundColor: o.color, borderColor: o.color },
                    ]}
                    onPress={() => setFormStatus(o.value)}
                  >
                    <Text
                      style={[
                        styles.statusChipText,
                        formStatus === o.value && { color: '#FFF' },
                      ]}
                    >
                      {o.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.modalCancel} onPress={() => setFormModal(false)}>
                  <Text style={styles.modalCancelText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalSave} onPress={handleSave} disabled={saving}>
                  {saving ? (
                    <ActivityIndicator color="#FFF" size="small" />
                  ) : (
                    <Text style={styles.modalSaveText}>Simpan</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* Modal Detail Izin */}
        <Modal visible={detailModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={[styles.modalBox, { maxHeight: '85%' }]}>
              <Text style={[styles.modalTitle, { marginBottom: 4 }]}>Detail Izin</Text>
              <Text style={{ fontSize: 13, color: '#64748B', marginBottom: 16 }}>{detailTarget?.mahasiswa_name}</Text>
              
              {detailLoading ? (
                <ActivityIndicator color={PRIMARY} size="large" style={{ marginVertical: 30 }} />
              ) : (
                <ScrollView showsVerticalScrollIndicator={false} style={{ marginBottom: 16 }}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: '#64748B', marginBottom: 6 }}>Keterangan:</Text>
                  <Text style={{ fontSize: 14, color: '#0F172A', lineHeight: 22, marginBottom: 16 }}>
                    {detailData?.alasan || 'Tidak ada keterangan (diinput manual oleh dosen)'}
                  </Text>
                  
                  {signedImageUrl ? (
                    <View>
                      <Text style={{ fontSize: 13, fontWeight: '700', color: '#64748B', marginBottom: 8 }}>Bukti Lampiran:</Text>
                      {Platform.OS === 'web' ? (
                        // @ts-ignore
                        <img
                          src={signedImageUrl}
                          style={{ width: '100%', maxHeight: 280, objectFit: 'contain', borderRadius: 10, backgroundColor: '#F1F5F9' }}
                          alt="Bukti izin"
                        />
                      ) : (
                        <Image
                          source={{ uri: signedImageUrl }}
                          style={{ width: '100%', height: 240, borderRadius: 10, backgroundColor: '#F1F5F9' }}
                          resizeMode="contain"
                        />
                      )}
                    </View>
                  ) : detailData?.file_url ? (
                    <View style={{ backgroundColor: '#FEF9EE', padding: 12, borderRadius: 8 }}>
                      <Text style={{ fontSize: 13, color: '#D97706', textAlign: 'center' }}>Memuat gambar...</Text>
                    </View>
                  ) : (
                    <View style={{ backgroundColor: '#F8FAFC', padding: 12, borderRadius: 8 }}>
                      <Text style={{ fontSize: 13, color: '#94A3B8', textAlign: 'center' }}>Tidak ada lampiran foto</Text>
                    </View>
                  )}
                </ScrollView>
              )}

              <TouchableOpacity style={{ backgroundColor: '#F1F5F9', paddingVertical: 12, borderRadius: 10 }} onPress={() => setDetailModal(false)}>
                <Text style={{ textAlign: 'center', fontWeight: '700', color: '#64748B' }}>Tutup</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  headerActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: { padding: 16, paddingBottom: 100 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  chip: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    maxWidth: 220,
  },
  chipOn: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  chipText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  chipTextOn: { color: '#FFF' },
  emptyBox: { alignItems: 'center', paddingVertical: 48, gap: 8 },
  emptyText: { fontSize: 15, fontWeight: '600', color: '#64748B' },
  emptyHint: { fontSize: 13, color: '#94A3B8', textAlign: 'center', paddingHorizontal: 24 },
  dayCard: {
    backgroundColor: '#FFF',
    borderRadius: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 10,
  },
  dayDate: { fontSize: 15, fontWeight: '800', color: '#0F172A' },
  dayFull: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  countRow: { flexDirection: 'row', gap: 8 },
  countPill: { fontSize: 12, fontWeight: '700' },
  dayBody: { borderTopWidth: 1, borderTopColor: '#F1F5F9', padding: 12 },
  openBadge: {
    backgroundColor: '#ECFDF5',
    padding: 8,
    borderRadius: 8,
    marginBottom: 10,
  },
  openBadgeText: { fontSize: 12, color: '#065F46', fontWeight: '600' },
  section: { marginBottom: 12 },
  sectionBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6, marginBottom: 8 },
  sectionTitle: { fontSize: 12, fontWeight: '700' },
  mhsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
    gap: 8,
  },
  mhsAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mhsAvatarText: { fontSize: 14, fontWeight: '700' },
  mhsName: { fontSize: 14, fontWeight: '600', color: '#0F172A' },
  mhsNim: { fontSize: 11, color: '#94A3B8' },
  iconBtn: { padding: 6 },
  addSmallBtn: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addSmallText: { fontSize: 11, fontWeight: '700', color: PRIMARY },
  addDayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    marginTop: 4,
  },
  addDayText: { fontSize: 13, fontWeight: '600', color: PRIMARY },
  totalFoot: { fontSize: 11, color: '#94A3B8', textAlign: 'center', marginTop: 8 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalBox: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '85%',
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 16 },
  modalLabel: { fontSize: 12, fontWeight: '700', color: '#64748B', marginBottom: 8, marginTop: 8 },
  editName: { fontSize: 15, fontWeight: '600', color: '#0F172A', marginBottom: 8 },
  mhsPicker: { maxHeight: 160, marginBottom: 8 },
  mhsPickRow: {
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 6,
  },
  mhsPickOn: { borderColor: PRIMARY, backgroundColor: '#ECFDF5' },
  mhsPickName: { fontSize: 14, fontWeight: '600' },
  mhsPickNim: { fontSize: 11, color: '#94A3B8' },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statusChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  statusChipText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 20 },
  modalCancel: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  modalCancelText: { fontWeight: '700', color: '#64748B' },
  modalSave: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: PRIMARY,
    alignItems: 'center',
  },
  modalSaveText: { fontWeight: '700', color: '#FFF' },
});

export default RekapAbsensiScreen;

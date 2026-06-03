import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Platform,
  ActivityIndicator, TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSupabase } from '../../context/SupabaseContext';
import { fetchJadwal, fetchKelas, fetchMatkul, fetchProfilesByRole } from '../../services/lmsApi';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import { outerContainerStyle, innerContainerStyle } from '../../utils/responsive';
import type { Jadwal, Matkul, Kelas, User } from '../../types';

const PRIMARY = '#10B981';
const hariUrutan = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];

const JadwalScreen = ({ navigation }: any) => {
  const { user } = useSupabase();
  const [loading, setLoading] = useState(true);
  const [jadwalList, setJadwalList] = useState<Jadwal[]>([]);
  const [matkulList, setMatkulList] = useState<Matkul[]>([]);
  const [dosenList, setDosenList] = useState<User[]>([]);
  const [kelas, setKelas] = useState<Kelas | null>(null);

  const loadData = useCallback(async () => {
    if (!user?.kelas_id) {
      setLoading(false);
      return;
    }
    try {
      const [jadwal, matkul, dosen, kelasAll] = await Promise.all([
        fetchJadwal({ kelas_id: user.kelas_id }),
        fetchMatkul(),
        fetchProfilesByRole('dosen'),
        fetchKelas(),
      ]);
      setJadwalList(jadwal);
      setMatkulList(matkul);
      setDosenList(dosen);
      setKelas(kelasAll.find((k) => k.id === user.kelas_id) ?? null);
    } finally {
      setLoading(false);
    }
  }, [user?.kelas_id]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadData();
    }, [loadData])
  );

  useRealtimeRefresh(['jadwal', 'matkul', 'kelas', 'profiles'], loadData, !!user?.kelas_id);

  const jadwalByHari = hariUrutan
    .map((hari) => ({ hari, items: jadwalList.filter((j) => j.hari === hari) }))
    .filter((g) => g.items.length > 0);

  const headerSub = kelas
    ? `Semester ${kelas.semester} · Kelas ${kelas.nama}`
    : `${jadwalList.length} jadwal kuliah`;

  return (
    <View style={outerContainerStyle as any}>
      <View style={[innerContainerStyle as any, { flex: 1 }]}>

        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation?.goBack?.()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#FFF" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Jadwal Kuliah</Text>
            <Text style={styles.headerSub}>{headerSub}</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} size="large" color={PRIMARY} />
        ) : (
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {jadwalByHari.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="calendar-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyText}>Belum ada jadwal untuk kelas Anda</Text>
              </View>
            ) : (
              jadwalByHari.map((group) => (
                <View key={group.hari} style={styles.daySection}>
                  <Text style={styles.dayTitle}>{group.hari}</Text>
                  {group.items.map((jadwal) => {
                    const matkul = matkulList.find((m) => m.id === jadwal.matkul_id);
                    const dosen = dosenList.find((d) => d.id === jadwal.dosen_id);
                    return (
                      <View key={jadwal.id} style={styles.card}>
                        <View style={styles.cardStripe} />
                        <View style={styles.cardBody}>
                          <Text style={styles.matkulName} numberOfLines={2}>
                            {matkul?.nama || '-'}
                          </Text>
                          <View style={styles.infoRow}>
                            <Ionicons name="person-outline" size={14} color="#64748B" />
                            <Text style={styles.infoText}>{dosen?.name || '-'}</Text>
                          </View>
                          <View style={styles.infoRow}>
                            <Ionicons name="time-outline" size={14} color="#64748B" />
                            <Text style={styles.infoText}>
                              {jadwal.jam_mulai} - {jadwal.jam_selesai}
                            </Text>
                          </View>
                          <View style={styles.infoRow}>
                            <Ionicons name="location-outline" size={14} color="#64748B" />
                            <Text style={styles.infoText}>{jadwal.ruangan}</Text>
                          </View>
                        </View>
                        <View style={styles.sksBadge}>
                          <Text style={styles.sksText}>{matkul?.sks ?? '-'} SKS</Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              ))
            )}
          </ScrollView>
        )}

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: PRIMARY,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  backBtn: { padding: 4 },
  headerTitle: { color: '#FFF', fontSize: 20, fontWeight: '800' },
  headerSub: { color: '#D1FAE5', fontSize: 13, marginTop: 2 },
  content: { padding: 16, paddingBottom: 100 },
  emptyBox: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 15, color: '#94A3B8', marginTop: 12 },
  daySection: { marginBottom: 20 },
  dayTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    marginBottom: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 3,
    elevation: 1,
  },
  cardStripe: { width: 5, alignSelf: 'stretch', backgroundColor: PRIMARY },
  cardBody: { flex: 1, paddingVertical: 14, paddingHorizontal: 12 },
  matkulName: { fontSize: 14, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  infoText: { fontSize: 12, color: '#64748B', marginLeft: 8, flex: 1 },
  sksBadge: {
    backgroundColor: '#ECFDF5',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    marginRight: 12,
  },
  sksText: { fontSize: 11, fontWeight: '700', color: PRIMARY },
});

export default JadwalScreen;

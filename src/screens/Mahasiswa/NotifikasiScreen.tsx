import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Platform, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { fetchPengumumanForMahasiswa, markPengumumanAsRead } from '../../services/pengumumanApi';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import { useSupabase } from '../../context/SupabaseContext';
import { outerContainerStyle, innerContainerStyle } from '../../utils/responsive';
import type { Pengumuman } from '../../types/lms';

const PRIMARY = '#10B981';

const NotifikasiScreen = ({ navigation }: any) => {
  const { user } = useSupabase();
  const [pengumumanList, setPengumumanList] = useState<Pengumuman[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!user?.kelas_id) { setLoading(false); return; }
    try {
      // Fetch hanya pengumuman yang relevan untuk kelas mahasiswa ini
      const list = await fetchPengumumanForMahasiswa(user.kelas_id);
      setPengumumanList(list);

      // Mark semua sebagai sudah dibaca
      if (user?.id && list.length > 0) {
        for (const p of list) {
          try { await markPengumumanAsRead(p.id, user.id); } catch { /* ignore */ }
        }
      }
    } catch {
      setPengumumanList([]);
    } finally {
      setLoading(false);
    }
  }, [user?.id, user?.kelas_id]);

  useFocusEffect(useCallback(() => {
    setLoading(true);
    loadData();
  }, [loadData]));

  useRealtimeRefresh(['pengumuman'], loadData);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const isUnread = (item: Pengumuman) =>
    user?.id ? !(item.dibaca_oleh || []).includes(user.id) : false;

  const renderCard = ({ item }: { item: Pengumuman }) => {
    const unread = isUnread(item);
    return (
      <View style={[styles.card, unread && styles.cardUnread]}>
        {/* Stripe kiri hijau */}
        <View style={[styles.cardStripe, { backgroundColor: unread ? PRIMARY : '#E2E8F0' }]} />

        <View style={styles.cardBody}>
          {/* Judul + dot unread */}
          <View style={styles.titleRow}>
            <Text style={styles.cardJudul} numberOfLines={2}>{item.judul}</Text>
            {unread && <View style={styles.unreadDot} />}
          </View>

          {/* Tanggal */}
          <Text style={styles.cardTanggal}>{formatDate(item.tanggal)}</Text>

          {/* Isi */}
          <Text style={styles.cardIsi}>{item.isi}</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={outerContainerStyle as any}>
      <View style={[innerContainerStyle as any, { flex: 1 }]}>

        {/* Header hijau sesuai referensi */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#FFF" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle}>Notifikasi</Text>
            <Text style={styles.headerSub}>Mahasiswa</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator style={{ marginTop: 40 }} color={PRIMARY} />
        ) : (
          <FlatList
            data={pengumumanList}
            keyExtractor={(item) => item.id}
            renderItem={renderCard}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Ionicons name="notifications-off-outline" size={56} color="#CBD5E1" />
                <Text style={styles.emptyTitle}>Belum ada notifikasi</Text>
                <Text style={styles.emptyDesc}>
                  Pengumuman dari admin akan muncul di sini
                </Text>
              </View>
            }
          />
        )}

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // ── Header hijau ──────────────────────────────────────────────────────────
  header: {
    backgroundColor: PRIMARY,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { color: '#FFF', fontSize: 20, fontWeight: '800' },
  headerSub: { color: '#D1FAE5', fontSize: 13, marginTop: 2 },

  listContent: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 100 },

  // ── Kartu notifikasi — sesuai referensi ───────────────────────────────────
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 10,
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
  cardUnread: {
    backgroundColor: '#F0FDF4',
    borderColor: '#A7F3D0',
  },
  cardStripe: { width: 4, alignSelf: 'stretch' },
  cardBody: { flex: 1, paddingVertical: 14, paddingHorizontal: 14 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  cardJudul: { flex: 1, fontSize: 14, fontWeight: '700', color: '#0F172A' },
  unreadDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  cardTanggal: { fontSize: 11, color: PRIMARY, fontWeight: '600', marginBottom: 6 },
  cardIsi: { fontSize: 13, color: '#475569', lineHeight: 20 },

  // ── Empty ─────────────────────────────────────────────────────────────────
  emptyBox: { alignItems: 'center', paddingVertical: 80 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#64748B', marginTop: 16 },
  emptyDesc: { fontSize: 13, color: '#94A3B8', marginTop: 6, textAlign: 'center', paddingHorizontal: 32 },
});

export default NotifikasiScreen;

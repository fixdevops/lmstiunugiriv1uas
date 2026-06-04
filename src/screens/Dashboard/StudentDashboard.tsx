import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  ActivityIndicator, Image, FlatList, Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSupabase } from '../../context/SupabaseContext';
import { fetchKelas, fetchTugas, fetchMatkul, fetchBannerAktif, fetchPengumpulanByMahasiswa } from '../../services/lmsApi';
import { fetchUnreadPengumumanCount } from '../../services/pengumumanApi';
import { fetchUnviewedTugasCount } from '../../services/tugasApi';
import { useRealtimeRefresh } from '../../hooks/useRealtimeRefresh';
import { MAX_WIDTH, CONTENT_WIDTH, isWideScreen, outerContainerStyle, innerContainerStyle, rs, sp, isTablet } from '../../utils/responsive';
import { formatTenggatWaktu, parseTenggatWaktu } from '../../utils/tenggatWaktu';
import type { Kelas, Tugas, Matkul } from '../../types';
import type { Banner } from '../../services/bannerApi';

const BANNER_WIDTH = CONTENT_WIDTH - 40;

const ICONS = {
  absensi: require('../../../assets/icone/AbsensiIconeHome.png'),
  tugas:   require('../../../assets/icone/TugasIconeHome.png'),
  modul:   require('../../../assets/icone/ModulIconeHome.png'),
  jadwal:  require('../../../assets/icone/JadwalIconeHome.png'),
};

const LOCAL_BANNER = require('../../../assets/images/BanerCrudHome.png');

const StudentDashboard = ({ navigation }: any) => {
  const { user } = useSupabase();
  const [kelas, setKelas] = useState<Kelas | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unviewedTugasCount, setUnviewedTugasCount] = useState(0);
  const [tugasList, setTugasList] = useState<Tugas[]>([]);
  const [matkulList, setMatkulList] = useState<Matkul[]>([]);
  const [bannerList, setBannerList] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);

  // Banner auto-slide
  const [activeBanner, setActiveBanner] = useState(0);
  const bannerRef = useRef<FlatList>(null);
  const slideTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Load Data ──────────────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    try {
      const [kelasList, matkul, banners] = await Promise.all([
        fetchKelas(),
        fetchMatkul(),
        fetchBannerAktif(),
      ]);

      if (user?.kelas_id) {
        setKelas(kelasList.find((k) => k.id === user.kelas_id) ?? null);
        const tugas = await fetchTugas({ kelas_id: user.kelas_id });

        // Ambil tugas yang belum dikumpulkan untuk ditampilkan di home
        let dikumpulkanIds: string[] = [];
        if (user?.id) {
          dikumpulkanIds = await fetchPengumpulanByMahasiswa(user.id);
        }
        const belumKumpul = tugas
          .filter((t) => !dikumpulkanIds.includes(t.id) && parseTenggatWaktu(t.tenggat_waktu).getTime() > new Date().getTime())
          .sort((a, b) => parseTenggatWaktu(a.tenggat_waktu).getTime() - parseTenggatWaktu(b.tenggat_waktu).getTime());
        setTugasList(belumKumpul.slice(0, 3));
      }
      setMatkulList(matkul);
      // Jika tidak ada banner dari DB, pakai banner lokal sebagai fallback
      setBannerList(banners.length > 0 ? banners : [{ id: 'local', judul: null, gambar_url: 'local://BanerCrudHome', urutan: 0, aktif: true, created_at: '' }]);

      if (user?.id) {
        const [notifCount, tugasCount] = await Promise.all([
          fetchUnreadPengumumanCount(user.id, user.kelas_id),
          user.kelas_id ? fetchUnviewedTugasCount(user.id, user.kelas_id) : Promise.resolve(0),
        ]);
        setUnreadCount(notifCount);
        setUnviewedTugasCount(tugasCount);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.kelas_id, user?.id]);

  useFocusEffect(useCallback(() => {
    setLoading(true);
    loadData();
  }, [loadData]));

  // Refresh badge saat kembali ke screen
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      if (user?.id) {
        fetchUnreadPengumumanCount(user.id, user.kelas_id ?? undefined).then(setUnreadCount).catch(() => setUnreadCount(0));
        if (user.kelas_id) {
          fetchUnviewedTugasCount(user.id, user.kelas_id).then(setUnviewedTugasCount).catch(() => setUnviewedTugasCount(0));
        }
      }
    });
    return unsubscribe;
  }, [navigation, user?.id, user?.kelas_id]);

  useRealtimeRefresh(['pengumuman', 'kelas', 'profiles', 'tugas', 'banner'], loadData);

  // ── Auto-slide banner ──────────────────────────────────────────────────────
  useEffect(() => {
    if (bannerList.length <= 1) {
      if (slideTimer.current) clearInterval(slideTimer.current);
      return;
    }
    slideTimer.current = setInterval(() => {
      setActiveBanner((prev) => {
        const next = (prev + 1) % bannerList.length;
        bannerRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 3000);
    return () => { if (slideTimer.current) clearInterval(slideTimer.current); };
  }, [bannerList.length]);

  // ── Helpers ────────────────────────────────────────────────────────────────
  const getMatkulName = (id: string) => matkulList.find((m) => m.id === id)?.nama ?? '-';

  const isNearDeadline = (tanggal: string) => {
    const diff = parseTenggatWaktu(tanggal).getTime() - new Date().getTime();
    return diff / (1000 * 60 * 60 * 24) <= 7 && diff > 0;
  };
  const isOverdue = (tanggal: string) => parseTenggatWaktu(tanggal).getTime() < new Date().getTime();

  const getBannerSource = (url: string) => {
    if (!url || url.startsWith('local://')) return LOCAL_BANNER;
    return { uri: url };
  };

  if (loading) {
    return (
      <View style={styles.outerContainer}>
        <View style={[styles.container, styles.centered]}>
          <ActivityIndicator size="large" color="#10B981" />
        </View>
      </View>
    );
  }

  return (
    // Wrapper luar: background abu di web/tablet, center konten
    <View style={styles.outerContainer}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <View style={styles.header}>
        {/* Avatar */}
        <View style={styles.avatarCircle}>
          {user?.avatar_url ? (
            <Image source={{ uri: user.avatar_url }} style={styles.avatarImg} />
          ) : (
            <Ionicons name="person" size={28} color="#10B981" />
          )}
        </View>

        {/* Nama & Info */}
        <View style={styles.headerInfo}>
          <Text style={styles.halo}>Halo</Text>
          <Text style={styles.namaUser} numberOfLines={1}>{user?.name?.toUpperCase() ?? '-'}</Text>
          <Text style={styles.nimKelas}>
            {user?.nim_nip ?? ''}{kelas ? ` - Kelas ${kelas.nama}` : ''}
          </Text>
        </View>

        {/* Notifikasi */}
        <TouchableOpacity
          style={styles.notifBtn}
          onPress={() => navigation.navigate('NotifikasiMahasiswa')}
        >
          <Ionicons name="notifications-outline" size={26} color="#1E293B" />
          {unreadCount > 0 && (
            <View style={styles.notifBadge}>
              <Text style={styles.notifBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* ── Banner Slider ────────────────────────────────────────────────── */}
      <View style={styles.bannerContainer}>
        <FlatList
          ref={bannerRef}
          data={bannerList}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEnabled={bannerList.length > 1}
          onMomentumScrollEnd={(e) => {
            const idx = Math.round(e.nativeEvent.contentOffset.x / BANNER_WIDTH);
            setActiveBanner(idx);
          }}
          renderItem={({ item }) => (
            <View style={styles.bannerSlide}>
              <Image
                source={getBannerSource(item.gambar_url)}
                style={styles.bannerImage}
                resizeMode="cover"
              />
            </View>
          )}
          getItemLayout={(_, index) => ({
            length: BANNER_WIDTH,
            offset: BANNER_WIDTH * index,
            index,
          })}
        />
        {/* Dot indicator — hanya tampil jika lebih dari 1 banner */}
        {bannerList.length > 1 && (
          <View style={styles.dotRow}>
            {bannerList.map((_, i) => (
              <View
                key={i}
                style={[styles.dot, i === activeBanner && styles.dotActive]}
              />
            ))}
          </View>
        )}
      </View>

      {/* ── Menu Ikon ────────────────────────────────────────────────────── */}
      <View style={styles.menuRow}>
        {/* Absensi/Izin */}
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('AbsensiMahasiswa')}
          activeOpacity={0.8}
        >
          <View style={styles.menuIconBox}>
            <Image source={ICONS.absensi} style={styles.menuIcon} resizeMode="contain" />
          </View>
          <Text style={styles.menuLabel}>Absensi/Izin</Text>
        </TouchableOpacity>

        {/* Tugas */}
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('TugasMahasiswa')}
          activeOpacity={0.8}
        >
          <View style={styles.menuIconBox}>
            <Image source={ICONS.tugas} style={styles.menuIcon} resizeMode="contain" />
            {unviewedTugasCount > 0 && (
              <View style={styles.menuBadge}>
                <Text style={styles.menuBadgeText}>{unviewedTugasCount}</Text>
              </View>
            )}
          </View>
          <Text style={styles.menuLabel}>Tugas</Text>
        </TouchableOpacity>

        {/* Modul */}
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('ModulMahasiswa')}
          activeOpacity={0.8}
        >
          <View style={styles.menuIconBox}>
            <Image source={ICONS.modul} style={styles.menuIcon} resizeMode="contain" />
          </View>
          <Text style={styles.menuLabel}>Modul</Text>
        </TouchableOpacity>

        {/* Jadwal */}
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation.navigate('JadwalMahasiswa')}
          activeOpacity={0.8}
        >
          <View style={styles.menuIconBox}>
            <Image source={ICONS.jadwal} style={styles.menuIcon} resizeMode="contain" />
          </View>
          <Text style={styles.menuLabel}>Jadwal</Text>
        </TouchableOpacity>
      </View>

      {/* ── Tugas Terbaru ────────────────────────────────────────────────── */}
      <View style={styles.sectionRow}>
        <Text style={styles.sectionTitle}>Tugas Terbaru</Text>
        <TouchableOpacity onPress={() => navigation.navigate('TugasMahasiswa')}>
          <Text style={styles.lihatSemua}>Lihat Semua -{'>'}</Text>
        </TouchableOpacity>
      </View>

      {tugasList.length === 0 ? (
        <View style={styles.emptyTugas}>
          <Ionicons name="checkmark-circle-outline" size={28} color="#CBD5E1" />
          <Text style={styles.emptyTugasText}>Tidak ada tugas aktif</Text>
        </View>
      ) : (
        tugasList.map((t) => {
          const overdue = isOverdue(t.tenggat_waktu);
          const urgent = !overdue && isNearDeadline(t.tenggat_waktu);
          const statusLabel = overdue ? 'Terlambat' : urgent ? 'Segera Dikerjakan' : 'Segera Dikerjakan';
          const statusColor = overdue ? '#EF4444' : '#10B981';
          const statusBg = overdue ? '#FEE2E2' : '#ECFDF5';

          return (
            <TouchableOpacity
              key={t.id}
              style={styles.tugasCard}
              onPress={() => navigation.navigate('TugasMahasiswa')}
              activeOpacity={0.8}
            >
              {/* Stripe hijau kiri */}
              <View style={[styles.tugasStripe, { backgroundColor: statusColor }]} />
              <View style={styles.tugasBody}>
                <Text style={styles.tugasJudul} numberOfLines={1}>{t.judul}</Text>
                <Text style={styles.tugasMatkul}>{getMatkulName(t.matkul_id)}</Text>
                {t.deskripsi?.trim() ? (
                  <Text style={styles.tugasDeskripsi} numberOfLines={1}>{t.deskripsi.trim()}</Text>
                ) : null}
                <Text style={[styles.tugasDeadline, { color: statusColor }]}>
                  Deadline : {formatTenggatWaktu(t.tenggat_waktu, false)}
                </Text>
              </View>
              <View style={[styles.tugasStatusBadge, { backgroundColor: statusBg }]}>
                <Text style={[styles.tugasStatusText, { color: statusColor }]}>{statusLabel}</Text>
              </View>
            </TouchableOpacity>
          );
        })
      )}

    </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: outerContainerStyle as any,
  container: {
    ...innerContainerStyle,
    backgroundColor: '#F5F5F5',
  } as any,
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { paddingBottom: 100 },

  // ── Header ──────────────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: sp(20),
    paddingTop: Platform.OS === 'ios' ? sp(50) : sp(50),
    paddingBottom: sp(16),
    backgroundColor: '#FFF',
  },
  avatarCircle: {
    width: sp(52), height: sp(52), borderRadius: sp(26),
    backgroundColor: '#ECFDF5',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#A7F3D0',
    marginRight: sp(12), overflow: 'hidden',
  },
  avatarImg: { width: sp(52), height: sp(52), borderRadius: sp(26) },
  headerInfo: { flex: 1 },
  halo: { fontSize: rs(13), color: '#64748B' },
  namaUser: { fontSize: rs(16), fontWeight: '800', color: '#0F172A', marginTop: 1 },
  nimKelas: { fontSize: rs(12), color: '#64748B', marginTop: 2 },
  notifBtn: { padding: 6, position: 'relative' },
  notifBadge: {
    position: 'absolute', top: 4, right: 4,
    backgroundColor: '#EF4444', borderRadius: 99,
    minWidth: 16, height: 16,
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: 3,
  },
  notifBadgeText: { fontSize: rs(9), fontWeight: '800', color: '#FFF' },

  // ── Banner ───────────────────────────────────────────────────────────────
  bannerContainer: {
    marginHorizontal: sp(20),
    marginTop: sp(16),
    marginBottom: 4,
    overflow: 'hidden',
  },
  bannerSlide: {
    width: BANNER_WIDTH,
    height: BANNER_WIDTH * 0.42,
    overflow: 'hidden',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  dotRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    gap: 5,
  },
  dot: {
    width: 6, height: 6, borderRadius: 3,
    backgroundColor: '#CBD5E1',
  },
  dotActive: {
    width: 18, height: 6, borderRadius: 3,
    backgroundColor: '#10B981',
  },

  // ── Menu Ikon ────────────────────────────────────────────────────────────
  menuRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: sp(10),
    paddingVertical: sp(20),
    backgroundColor: '#FFF',
    marginTop: sp(12),
    marginHorizontal: 0,
  },
  menuItem: { alignItems: 'center', flex: 1 },
  menuIconBox: {
    width: sp(64), height: sp(64),
    borderRadius: sp(32),
    backgroundColor: '#F1F5F9',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: sp(8),
    position: 'relative',
  },
  menuIcon: { width: sp(75), height: sp(75) },
  menuBadge: {
    position: 'absolute', top: 0, right: 0,
    backgroundColor: '#EF4444', borderRadius: 99,
    minWidth: 18, height: 18,
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4,
    borderWidth: 2, borderColor: '#FFF',
  },
  menuBadgeText: { fontSize: rs(9), fontWeight: '800', color: '#FFF' },
  menuLabel: { fontSize: rs(12), fontWeight: '600', color: '#1E293B', textAlign: 'center' },

  // ── Tugas Terbaru ────────────────────────────────────────────────────────
  sectionRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: sp(20), marginTop: sp(8), marginBottom: sp(12),
  },
  sectionTitle: { fontSize: rs(17), fontWeight: '700', color: '#0F172A' },
  lihatSemua: { fontSize: rs(13), fontWeight: '600', color: '#10B981' },

  emptyTugas: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: '#FFF', padding: sp(16),
    marginHorizontal: sp(20), marginBottom: 10,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  emptyTugasText: { fontSize: rs(13), color: '#94A3B8' },

  tugasCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFF',
    marginHorizontal: sp(20), marginBottom: 10,
    overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04, shadowRadius: 4, elevation: 1,
  },
  tugasStripe: { width: 5, alignSelf: 'stretch' },
  tugasBody: { flex: 1, paddingVertical: sp(14), paddingHorizontal: sp(12) },
  tugasJudul: { fontSize: rs(14), fontWeight: '700', color: '#0F172A', marginBottom: 3 },
  tugasMatkul: { fontSize: rs(12), color: '#64748B', marginBottom: 2 },
  tugasDeskripsi: { fontSize: rs(11), color: '#475569', marginBottom: 4 },
  tugasDeadline: { fontSize: rs(11), fontWeight: '600' },
  tugasStatusBadge: {
    marginRight: sp(12), paddingHorizontal: sp(10), paddingVertical: sp(5),
    borderRadius: 8,
  },
  tugasStatusText: { fontSize: rs(10), fontWeight: '700' },
});

export default StudentDashboard;

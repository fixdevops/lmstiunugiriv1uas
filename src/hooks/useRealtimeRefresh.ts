import { useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';

export type RealtimeTable =
  | 'profiles'
  | 'kelas'
  | 'matkul'
  | 'jadwal'
  | 'tugas'
  | 'pengumpulan_tugas'
  | 'modul'
  | 'pengumuman'
  | 'absensi'
  | 'absensi_sesi'
  | 'nilai'
  | 'pengajuan_izin'
  | 'dosen_kelas'
  | 'dosen_matkul'
  | 'banner';

/**
 * Muat ulang data otomatis saat ada perubahan di Supabase (insert/update/delete).
 */
export function useRealtimeRefresh(
  tables: RealtimeTable[],
  onRefresh: () => void,
  enabled = true
) {
  const onRefreshRef = useRef(onRefresh);
  onRefreshRef.current = onRefresh;

  const tablesKey = tables.join(',');

  useEffect(() => {
    if (!enabled || tables.length === 0) return;

    const channel = supabase.channel(`lms-rt-${tablesKey}-${Date.now()}`);

    tables.forEach((table) => {
      channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        () => {
          onRefreshRef.current();
        }
      );
    });

    channel.subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tablesKey, enabled]);
}

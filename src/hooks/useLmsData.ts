import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useRealtimeRefresh, RealtimeTable } from './useRealtimeRefresh';

/**
 * Fetch dari Supabase + refresh otomatis (realtime) saat data berubah.
 */
export function useLmsData<T>(
  loader: () => Promise<T>,
  tables: RealtimeTable[],
  deps: unknown[] = []
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const result = await loader();
      setData(result);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      refresh();
    }, [refresh])
  );

  useRealtimeRefresh(tables, refresh);

  return { data, loading, error, refresh, setData };
}

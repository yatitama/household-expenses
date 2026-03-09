import { useState, useEffect, useCallback } from 'react';
import { loadAllData, saveAllData } from './storage';
import type { AppData } from '../types';

export function useAppData() {
  const [data, setData] = useState<AppData | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    const d = await loadAllData();
    setData(d);
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const update = useCallback(async (updater: (prev: AppData) => AppData) => {
    const current = await loadAllData();
    const next = updater(current);
    await saveAllData(next);
    setData(next);
  }, []);

  return { data, loading, reload, update };
}

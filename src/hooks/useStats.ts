import { useState, useEffect, useCallback } from 'react';
import { getStats, saveStats } from '@/services/storage';
import type { UserStats } from '@/types/types';

export function useStats() {
    const [stats, setStats] = useState<UserStats>(() => getStats());

    const refresh = useCallback(() => {
        setStats(getStats());
    }, []);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const updateStats = useCallback((partial: Partial<UserStats>) => {
        const current = getStats();
        const updated = { ...current, ...partial };
        saveStats(updated);
        setStats(updated);
    }, []);

    return { stats, refresh, updateStats };
}

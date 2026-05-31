import { useState, useEffect, useCallback } from 'react';
import { getSettings, saveSettings } from '@/services/storage';

export function useTheme() {
    const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
        const s = getSettings();
        return s.theme;
    });

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
    }, [theme]);

    const setTheme = useCallback((t: 'light' | 'dark') => {
        setThemeState(t);
        saveSettings({ theme: t });
    }, []);

    const toggleTheme = useCallback(() => {
        setTheme(theme === 'dark' ? 'light' : 'dark');
    }, [theme, setTheme]);

    return { theme, setTheme, toggleTheme };
}

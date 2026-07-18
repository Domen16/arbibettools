/**
 * App settings (API key, sport, selected bookmakers) persisted with AsyncStorage
 * and exposed through a React context. Wrap the app in <SettingsProvider>.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { ENV_API_KEY } from '@/services/odds-api';

const STORAGE_KEY = 'arbibettools.settings.v1';

export type Settings = {
  apiKey: string;
  sport: string;
  /** Bookmakers used for arbitrage comparison and odds fetches. */
  bookmakers: string[];
  /** Surebet alert preference (UI toggle). */
  alerts: boolean;
};

const DEFAULT_SETTINGS: Settings = {
  apiKey: ENV_API_KEY,
  sport: 'football',
  // Free-plan bookmakers enabled server-side on this key. Change the account
  // selection (odds-api.io dashboard / PUT /bookmakers/selected) to use others.
  bookmakers: ['Bet365', 'Betfair Exchange'],
  alerts: true,
};

type SettingsContextValue = {
  settings: Settings;
  /** True until the persisted settings have loaded. */
  loading: boolean;
  update: (patch: Partial<Settings>) => Promise<void>;
  hasApiKey: boolean;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (active && raw) {
          const parsed = JSON.parse(raw) as Partial<Settings>;
          setSettings((prev) => ({
            ...prev,
            ...parsed,
            // Keep env key as fallback if the user never saved one.
            apiKey: parsed.apiKey || prev.apiKey,
            bookmakers:
              parsed.bookmakers && parsed.bookmakers.length ? parsed.bookmakers : prev.bookmakers,
          }));
        }
      } catch {
        // Corrupt storage — fall back to defaults.
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const update = useCallback(async (patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      loading,
      update,
      hasApiKey: settings.apiKey.trim().length > 0,
    }),
    [settings, loading, update]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within a SettingsProvider');
  return ctx;
}

/** Fetches arbitrage/surebet opportunities for the configured bookmakers. */
import { useCallback, useEffect, useState } from 'react';

import { getArbitrageBets, OddsApiError } from '@/services/odds-api';
import type { ArbitrageBet } from '@/services/types';
import { useSettings } from '@/hooks/use-settings';

export function useArbitrage() {
  const { settings, hasApiKey } = useSettings();
  const [data, setData] = useState<ArbitrageBet[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadedAt, setLoadedAt] = useState<number | null>(null);

  const bookmakers = settings.bookmakers.join(',');

  const load = useCallback(
    async (isRefresh = false) => {
      if (!hasApiKey) {
        setError('Add your odds-api.io API key in Settings to load arbitrage bets.');
        setData([]);
        return;
      }
      if (!settings.bookmakers.length) {
        setError('Select at least two bookmakers in Settings.');
        return;
      }
      isRefresh ? setRefreshing(true) : setLoading(true);
      setError(null);
      const controller = new AbortController();
      try {
        const bets = await getArbitrageBets(
          { apiKey: settings.apiKey, bookmakers, includeEventDetails: true, limit: 100 },
          controller.signal
        );
        // Keep API order (treated as "newest"); the screen sorts for "top profit".
        setData(bets);
        setLoadedAt(Date.now());
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setError(err instanceof OddsApiError ? err.message : (err as Error).message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [hasApiKey, settings.apiKey, settings.bookmakers.length, bookmakers]
  );

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, refreshing, error, loadedAt, refetch: () => load(true) };
}

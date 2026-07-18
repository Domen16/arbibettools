/** Fetches matches/fixtures for the configured sport. */
import { useCallback, useEffect, useState } from 'react';

import { getEvents, OddsApiError } from '@/services/odds-api';
import type { MatchEvent } from '@/services/types';
import { useSettings } from '@/hooks/use-settings';

export function useEvents(status = 'pending,live') {
  const { settings, hasApiKey } = useSettings();
  const [data, setData] = useState<MatchEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (isRefresh = false) => {
      if (!hasApiKey) {
        setError('Add your odds-api.io API key in Settings to browse matches.');
        setData([]);
        return;
      }
      isRefresh ? setRefreshing(true) : setLoading(true);
      setError(null);
      const controller = new AbortController();
      try {
        const events = await getEvents(
          { apiKey: settings.apiKey, sport: settings.sport, status, limit: 100 },
          controller.signal
        );
        setData(Array.isArray(events) ? events : []);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setError(err instanceof OddsApiError ? err.message : (err as Error).message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [hasApiKey, settings.apiKey, settings.sport, status]
  );

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, refreshing, error, refetch: () => load(true) };
}

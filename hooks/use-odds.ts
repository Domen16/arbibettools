/** Fetches odds across bookmakers for a single event. */
import { useCallback, useEffect, useState } from 'react';

import { getOdds, OddsApiError } from '@/services/odds-api';
import type { OddsResponse } from '@/services/types';
import { useSettings } from '@/hooks/use-settings';

export function useOdds(eventId: number | string | undefined) {
  const { settings, hasApiKey } = useSettings();
  const [data, setData] = useState<OddsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bookmakers = settings.bookmakers.join(',');

  const load = useCallback(async () => {
    if (eventId === undefined) return;
    if (!hasApiKey) {
      setError('Add your API key in Settings.');
      return;
    }
    setLoading(true);
    setError(null);
    const controller = new AbortController();
    try {
      const odds = await getOdds(
        { apiKey: settings.apiKey, eventId, bookmakers },
        controller.signal
      );
      setData(odds);
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setError(err instanceof OddsApiError ? err.message : (err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [eventId, hasApiKey, settings.apiKey, bookmakers]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, refetch: load };
}

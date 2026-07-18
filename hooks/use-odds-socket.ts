/**
 * Subscribes to the odds-api.io live WebSocket and exposes connection status plus
 * the latest per-bookmaker market updates, keyed by event id.
 */
import { useEffect, useRef, useState } from 'react';

import { buildWebSocketUrl } from '@/services/odds-api';
import { OddsSocket, type SocketStatus } from '@/services/odds-socket';
import type { Market, WsUpdate } from '@/services/types';
import { useSettings } from '@/hooks/use-settings';

export type LiveUpdate = {
  bookie: string;
  markets: Market[];
  seq: number;
  receivedAt: number;
};

/** Map of eventId -> bookmaker -> latest update. */
export type LiveUpdatesByEvent = Record<string, Record<string, LiveUpdate>>;

type Options = {
  enabled?: boolean;
  markets?: string;
  status?: string;
  /** Restrict the stream to specific event ids (comma-separated). */
  eventIds?: string;
};

export function useOddsSocket(options: Options = {}) {
  const { settings, hasApiKey } = useSettings();
  const { enabled = true, markets = 'ML,Spread,Totals', status = 'live', eventIds } = options;

  const [socketStatus, setSocketStatus] = useState<SocketStatus>('idle');
  const [updates, setUpdates] = useState<LiveUpdatesByEvent>({});
  const [lastMessageAt, setLastMessageAt] = useState<number | null>(null);
  const socketRef = useRef<OddsSocket | null>(null);

  useEffect(() => {
    if (!enabled || !hasApiKey) {
      setSocketStatus('idle');
      return;
    }

    const url = buildWebSocketUrl({
      apiKey: settings.apiKey,
      markets,
      status,
      sport: settings.sport,
      eventIds,
    });

    const socket = new OddsSocket(url);
    socketRef.current = socket;

    const offStatus = socket.onStatus(setSocketStatus);
    const offMessage = socket.onMessage((msg) => {
      if (msg.type !== 'updated') return;
      const update = msg as WsUpdate;
      setLastMessageAt(Date.now());
      setUpdates((prev) => ({
        ...prev,
        [update.id]: {
          ...prev[update.id],
          [update.bookie]: {
            bookie: update.bookie,
            markets: update.markets,
            seq: update.seq,
            receivedAt: Date.now(),
          },
        },
      }));
    });

    socket.connect();

    return () => {
      offStatus();
      offMessage();
      socket.close();
      socketRef.current = null;
    };
  }, [enabled, hasApiKey, settings.apiKey, settings.sport, markets, status, eventIds]);

  return { socketStatus, updates, lastMessageAt };
}

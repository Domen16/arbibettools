/**
 * REST client for the odds-api.io v3 API.
 * Docs: https://docs.odds-api.io/
 *
 * The API key is passed as the `apiKey` query parameter on every authenticated
 * request (never a header) per the docs. Pass the key explicitly to each call so
 * the caller controls where it comes from (settings store / env).
 */
import type {
  ArbitrageBet,
  Bookmaker,
  MatchEvent,
  OddsResponse,
  Sport,
} from './types';

export const API_BASE_URL = 'https://api.odds-api.io/v3';

/** Key resolved from the Expo public env at build time (optional fallback). */
export const ENV_API_KEY = process.env.EXPO_PUBLIC_ODDS_API_KEY ?? '';

export class OddsApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'OddsApiError';
    this.status = status;
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

/**
 * Build a query string manually. React Native's Hermes runtime ships an
 * incomplete URL/URLSearchParams implementation, so we avoid it entirely.
 */
function toQueryString(query: Query): string {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue;
    parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  }
  return parts.length ? `?${parts.join('&')}` : '';
}

function buildUrl(path: string, query: Query = {}): string {
  return `${API_BASE_URL}${path}${toQueryString(query)}`;
}

async function request<T>(path: string, query: Query = {}, signal?: AbortSignal): Promise<T> {
  const url = buildUrl(path, query);
  let res: Response;
  try {
    res = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err;
    throw new OddsApiError(0, `Network request failed: ${(err as Error).message}`);
  }

  if (!res.ok) {
    // The API returns { "error": "..." } with a human-readable message.
    let apiMessage = '';
    let detail = res.statusText;
    try {
      const body = await res.text();
      if (body) {
        detail = body.slice(0, 300);
        try {
          const json = JSON.parse(body);
          if (json && typeof json.error === 'string') apiMessage = json.error;
        } catch {
          // body wasn't JSON — keep the raw text as detail
        }
      }
    } catch {
      // ignore body read errors
    }

    if (res.status === 401) {
      throw new OddsApiError(401, 'Invalid or missing API key. Check Settings.');
    }
    // 403 = bookmaker/plan restriction — the API message explains which are allowed.
    if (res.status === 403) {
      throw new OddsApiError(403, apiMessage || 'Access denied for the selected bookmakers.');
    }
    throw new OddsApiError(res.status, apiMessage || `Request failed (${res.status}): ${detail}`);
  }

  return (await res.json()) as T;
}

/** GET /sports — no auth required. */
export function getSports(signal?: AbortSignal): Promise<Sport[]> {
  return request<Sport[]>('/sports', {}, signal);
}

/** GET /bookmakers — no auth required. */
export function getBookmakers(signal?: AbortSignal): Promise<Bookmaker[]> {
  return request<Bookmaker[]>('/bookmakers', {}, signal);
}

/**
 * GET /bookmakers/selected — the bookmakers enabled server-side for this key.
 * On restricted plans only these can be used for /odds and /arbitrage-bets.
 */
export function getSelectedBookmakers(
  apiKey: string,
  signal?: AbortSignal
): Promise<{ bookmakers: string[]; count: number }> {
  return request<{ bookmakers: string[]; count: number }>(
    '/bookmakers/selected',
    { apiKey },
    signal
  );
}

export type EventsParams = {
  apiKey: string;
  sport: string;
  league?: string;
  /** Comma-separated statuses, e.g. "pending,live". */
  status?: string;
  from?: string;
  to?: string;
  limit?: number;
  skip?: number;
  bookmaker?: string;
};

/** GET /events — matches/fixtures for a sport. */
export function getEvents(params: EventsParams, signal?: AbortSignal): Promise<MatchEvent[]> {
  const { apiKey, ...rest } = params;
  return request<MatchEvent[]>('/events', { apiKey, ...rest }, signal);
}

export type OddsParams = {
  apiKey: string;
  eventId: number | string;
  /** Comma-separated bookmaker names (max 30). */
  bookmakers: string;
};

/** GET /odds — odds for a single event across bookmakers. */
export function getOdds(params: OddsParams, signal?: AbortSignal): Promise<OddsResponse> {
  return request<OddsResponse>('/odds', { ...params }, signal);
}

export type ArbitrageParams = {
  apiKey: string;
  /** Comma-separated bookmaker names to compare. */
  bookmakers: string;
  limit?: number;
  includeEventDetails?: boolean;
};

/** GET /arbitrage-bets — surebet opportunities across the given bookmakers. */
export function getArbitrageBets(
  params: ArbitrageParams,
  signal?: AbortSignal
): Promise<ArbitrageBet[]> {
  return request<ArbitrageBet[]>('/arbitrage-bets', { ...params }, signal);
}

/** Build the authenticated WebSocket URL for live odds updates. */
export function buildWebSocketUrl(params: {
  apiKey: string;
  markets?: string;
  channels?: string;
  sport?: string;
  leagues?: string;
  eventIds?: string;
  status?: string;
}): string {
  const base = `${API_BASE_URL.replace(/^http/, 'ws')}/ws`;
  return `${base}${toQueryString(params)}`;
}

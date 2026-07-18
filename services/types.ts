/**
 * Types for the odds-api.io v3 REST + WebSocket API.
 * Docs: https://docs.odds-api.io/
 *
 * The API is loosely typed in places (odds come back as decimal strings, some
 * fields are optional depending on the endpoint), so these types stay permissive
 * where the docs don't guarantee a shape.
 */

export type Sport = {
  name: string;
  slug: string;
};

/** Nested {name, slug} object used for sport/league on events and odds. */
export type NamedSlug = {
  name: string;
  slug: string;
};

export type Bookmaker = {
  name: string;
  active?: boolean;
};

export type EventStatus = 'pending' | 'live' | 'finished' | string;

export type Score = {
  home: number;
  away: number;
  periods?: Record<string, { home: number; away: number }>;
};

export type MatchClock = {
  minute?: number;
  playedSeconds?: number;
  period?: number;
  running?: boolean;
  statusDetail?: string;
};

/** A match/fixture as returned by GET /events. */
export type MatchEvent = {
  id: number;
  home: string;
  away: string;
  homeId?: number;
  awayId?: number;
  /** API returns these as nested {name, slug} objects. */
  league?: NamedSlug;
  sport?: NamedSlug;
  /** ISO kickoff time. */
  date?: string;
  status?: EventStatus;
  scores?: Score | null;
  clock?: MatchClock | null;
};

/** A single odds entry inside a market. Fields present depend on the market. */
export type OddsEntry = {
  home?: string;
  draw?: string;
  away?: string;
  over?: string;
  under?: string;
  hdp?: number;
  max?: number;
  [key: string]: string | number | undefined;
};

export type Market = {
  name: string;
  odds: OddsEntry[];
  updatedAt?: string;
};

/** GET /odds response — bookmakers keyed by name, each a list of markets. */
export type OddsResponse = {
  id: number;
  home: string;
  away: string;
  date?: string;
  status?: EventStatus;
  sport?: NamedSlug;
  league?: NamedSlug;
  /** Direct bet links keyed by bookmaker name. */
  urls?: Record<string, string>;
  bookmakers: Record<string, Market[]>;
};

/** One side of an arbitrage bet. */
export type ArbLeg = {
  side: string;
  bookmaker: string;
  odds: string;
};

/** GET /arbitrage-bets response item. */
export type ArbitrageBet = {
  id: string;
  eventId: number;
  market: {
    name: string;
    hdp?: number | null;
  };
  /** Fractional profit margin, e.g. 0.0215 = 2.15%. */
  profitMargin: number;
  impliedProbability: number;
  legs: ArbLeg[];
  /** Present when includeEventDetails=true. */
  event?: Partial<MatchEvent> & { home?: string; away?: string };
  /** True for local sample data shown in the demo (not from the API). */
  demo?: boolean;
};

/** WebSocket messages. */
export type WsWelcome = {
  type: 'welcome';
  user_id?: string;
  bookmakers?: string[];
  market_filter?: string[];
};

export type WsUpdate = {
  type: 'updated';
  seq: number;
  /** Event id as a string. */
  id: string;
  bookie: string;
  markets: Market[];
};

export type WsMessage = WsWelcome | WsUpdate | { type: string; [key: string]: unknown };

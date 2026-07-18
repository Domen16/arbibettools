/**
 * Sample arbitrage opportunities for demos (football + tennis). These are NOT
 * from the API — they're shown on the Surebets tab so the feed is populated when
 * pitching, since real surebets across a 2-bookmaker free plan are rare.
 * Each card is tagged `demo: true` and renders a small "sample" marker.
 */
import type { ArbitrageBet, ArbLeg } from './types';

type Seed = {
  id: string;
  eventId: number;
  home: string;
  away: string;
  league: string;
  market: string;
  legs: [ArbLeg, ArbLeg];
};

/** Two-way margin from decimal odds: 1 - (1/oddsA + 1/oddsB). */
function margin(a: string, b: string): number {
  return 1 - (1 / parseFloat(a) + 1 / parseFloat(b));
}

function toBet(seed: Seed): ArbitrageBet {
  const m = margin(seed.legs[0].odds, seed.legs[1].odds);
  return {
    id: seed.id,
    eventId: seed.eventId,
    market: { name: seed.market },
    profitMargin: m,
    impliedProbability: 1 - m,
    legs: seed.legs,
    event: { home: seed.home, away: seed.away, league: { name: seed.league, slug: '' } },
    demo: true,
  };
}

const FOOTBALL: Seed[] = [
  {
    id: 'demo-fb-1',
    eventId: 900001,
    home: 'Arsenal',
    away: 'Chelsea',
    league: 'Premier League',
    market: 'Moneyline · Full time',
    legs: [
      { side: 'home', bookmaker: 'Bet365', odds: '2.14' },
      { side: 'away', bookmaker: 'Pinnacle', odds: '2.16' },
    ],
  },
  {
    id: 'demo-fb-2',
    eventId: 900002,
    home: 'Liverpool',
    away: 'Man City',
    league: 'Premier League',
    market: 'Moneyline · 2-way',
    legs: [
      { side: 'home', bookmaker: 'Betfair Exchange', odds: '2.08' },
      { side: 'away', bookmaker: 'William Hill', odds: '2.06' },
    ],
  },
  {
    id: 'demo-fb-3',
    eventId: 900003,
    home: 'Real Madrid',
    away: 'Barcelona',
    league: 'La Liga',
    market: 'Moneyline · Full time',
    legs: [
      { side: 'home', bookmaker: 'Unibet', odds: '2.05' },
      { side: 'away', bookmaker: 'Bet365', odds: '2.02' },
    ],
  },
  {
    id: 'demo-fb-4',
    eventId: 900004,
    home: 'Bayern München',
    away: 'Dortmund',
    league: 'Bundesliga',
    market: 'Over/Under 2.5',
    legs: [
      { side: 'over', bookmaker: 'DraftKings', odds: '2.02' },
      { side: 'under', bookmaker: 'FanDuel', odds: '2.10' },
    ],
  },
];

const TENNIS: Seed[] = [
  {
    id: 'demo-tn-1',
    eventId: 910001,
    home: 'Novak Djokovic',
    away: 'Carlos Alcaraz',
    league: 'ATP · Match winner',
    market: 'Match winner',
    legs: [
      { side: 'p1', bookmaker: 'Betfair Exchange', odds: '2.06' },
      { side: 'p2', bookmaker: 'William Hill', odds: '2.04' },
    ],
  },
  {
    id: 'demo-tn-2',
    eventId: 910002,
    home: 'Jannik Sinner',
    away: 'Daniil Medvedev',
    league: 'ATP · Match winner',
    market: 'Match winner',
    legs: [
      { side: 'p1', bookmaker: 'Bet365', odds: '1.98' },
      { side: 'p2', bookmaker: 'Pinnacle', odds: '2.18' },
    ],
  },
  {
    id: 'demo-tn-3',
    eventId: 910003,
    home: 'Iga Świątek',
    away: 'Coco Gauff',
    league: 'WTA · Match winner',
    market: 'Match winner',
    legs: [
      { side: 'p1', bookmaker: 'Unibet', odds: '2.12' },
      { side: 'p2', bookmaker: 'Bet365', odds: '2.05' },
    ],
  },
];

const BY_SPORT: Record<string, Seed[]> = {
  football: FOOTBALL,
  tennis: TENNIS,
};

/** Sample surebets for a sport slug (empty for sports without demo data). */
export function getDemoArbs(sport: string): ArbitrageBet[] {
  return (BY_SPORT[sport] ?? []).map(toBet);
}

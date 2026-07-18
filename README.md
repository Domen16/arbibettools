# ArbiBet Tools

**Spot guaranteed-profit betting arbitrage and browse live match odds across 260+ bookmakers — in real time.**

ArbiBet Tools is an Expo (React Native) app built on the [odds-api.io](https://odds-api.io) data
feed. It surfaces **surebets** (arbitrage opportunities where you profit no matter the result),
lets you **browse fixtures** with live scores and clocks, and shows a **side-by-side odds table**
per match that updates live over a WebSocket.

## Features

- **Arbitrage feed** — pulls `/arbitrage-bets` across your selected bookmakers, ranks by profit
  margin, and previews the stake split and guaranteed return for a $100 bankroll.
- **Match browser** — upcoming and live fixtures with league, status, live minute, and scores.
- **Live odds table** — 1X2 moneyline across bookmakers with the best price highlighted, merged
  live from the odds-api.io WebSocket. Direct "place a bet" deep links per bookmaker.
- **Settings** — paste your API key, pick a sport, and choose bookmakers (with a banner showing
  which ones your plan actually allows).
- Light/dark themes, pull-to-refresh, and a crimson brand identity.

## Getting started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Add your odds-api.io API key. Create `.env.local` (git-ignored):
   ```
   EXPO_PUBLIC_ODDS_API_KEY=your_key_here
   ```
   You can also paste the key in-app on the **Settings** tab.
3. Start the app:
   ```bash
   npx expo start        # then press i / a / w for iOS / Android / web
   ```

## How it's wired

| Layer | Files |
| --- | --- |
| Typed REST client (`/sports`, `/events`, `/odds`, `/arbitrage-bets`, `/bookmakers`) | `services/odds-api.ts`, `services/types.ts` |
| Reconnecting WebSocket client (`wss://api.odds-api.io/v3/ws`) | `services/odds-socket.ts` |
| Data hooks | `hooks/use-arbitrage.ts`, `hooks/use-events.ts`, `hooks/use-odds.ts`, `hooks/use-odds-socket.ts` |
| Settings + API key (persisted via AsyncStorage) | `hooks/use-settings.tsx` |
| Screens (file-based routing) | `app/(tabs)/index.tsx` (Arbitrage), `app/(tabs)/matches.tsx`, `app/(tabs)/settings.tsx`, `app/match/[id].tsx` |
| Brand + icons | `components/brand-logo.tsx`, `scripts/gen-icons.mjs` |

The API key is always passed as the `apiKey` query parameter (never a header), per the
odds-api.io docs.

## Notes

- On restricted plans the bookmaker selection is pinned **server-side** to your account (e.g. the
  free plan allows two). Requesting odds for a non-allowed bookmaker returns HTTP 403; the app
  surfaces the API's message and offers a one-tap "use my plan's bookmakers".
- Arbitrage across only two bookmakers is rare — add more bookmakers (or upgrade the plan) to see
  more opportunities.

## Regenerating the app icons

The full icon set (app icon, splash, favicon, Android adaptive layers) is generated from one master
SVG:

```bash
node scripts/gen-icons.mjs
```

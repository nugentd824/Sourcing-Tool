# Commodity Intelligence Dashboard

A market-intelligence web app for **food-industry sourcing consultants**. Filter
by commodity and growing region, then read, at a glance:

1. **Market Conditions** — spot/futures price, 12-month trend chart, supply/demand
   signals (stocks-to-use, export pace, ending stocks) and a plain-language summary.
2. **Harvest & Yield** — crop stage, planted/harvested area, yield vs. prior year
   and 5-year average, crop-condition ratings and notable weather risks.
3. **Price Projection** — a forward **low / base / high range** over a 1/3/6/12-month
   horizon with the key drivers, explicit assumptions, a confidence indicator and
   an "as of" date. **Decision-support only — not financial advice.**
4. **Publications Feed** — a reverse-chronological, filter-aware list of recent
   reports and articles with source, date, summary and link.

> **This first build runs entirely on clearly-labeled SAMPLE DATA.** Every panel
> shows a "Sample data" badge until you wire a live source. No numbers here are
> real market data. Showcase combinations: **Corn × South America** (primary),
> **Soybeans × Brazil**, **Wheat × Black Sea**. Any other commodity × region
> renders plausible generated values so nothing is ever empty.

## Tech stack

- **Next.js 14 (App Router) + TypeScript** — one deployable unit for the UI and a
  lightweight backend/proxy (API routes) that holds keys and selects providers.
- **Tailwind CSS** — clean, information-dense analyst layout.
- **Recharts** — the 12-month price trend chart.

## Quick start

```bash
npm install
cp .env.example .env.local   # optional; app runs on sample data with no keys
npm run dev                  # http://localhost:3000
```

Other scripts: `npm run build`, `npm run start`, `npm run typecheck`, `npm run lint`.

## Architecture: UI ⇄ adapter interface ⇄ pluggable providers

The data layer is the heart of the app and is **swappable without touching the UI**.

```
 React panels (presentational)
      │  fetch /api/*
      ▼
 API routes  src/app/api/*          ← backend proxy: validates input, holds keys
      │  call resolver
      ▼
 Registry  src/lib/adapters/registry.ts   ← provider priority, caching, fallback
      │  picks first supporting provider; falls back down the chain
      ▼
 Providers (implement one interface each)
   ├─ real/   USDA WASDE, USDA NASS, World Bank Pink Sheet, RSS …   (stubs)
   └─ sample/ always-on, clearly-labeled sample data                (default)
```

### Typed interfaces (one per data type)

Defined in `src/lib/types.ts`, implemented via `src/lib/adapters/interfaces.ts`:

| Data type           | Interface             | Resolver                 | API route            |
| ------------------- | --------------------- | ------------------------ | -------------------- |
| `PriceSeries`       | `PriceProvider`       | `resolvePriceSeries`     | `/api/prices`        |
| `CropYieldEstimate` | `YieldProvider`       | `resolveYieldEstimate`   | `/api/yield`         |
| `PriceProjection`   | `ProjectionProvider`  | `resolveProjection`      | `/api/projection`    |
| `Publication[]`     | `PublicationProvider` | `resolvePublications`    | `/api/publications`  |

Each route accepts `?commodity=&region=&horizon=&q=` and returns a uniform
`DataResult<T>` envelope: `{ data, isSample, notice?, error?, generatedAt }`.

### Provider selection, caching & graceful degradation

`registry.ts` holds an ordered chain per data type (real sources first, the
**sample provider always last**). For each request it tries the first provider
whose `supports(query)` is true; if a real source throws, it falls through to the
next and flags the result with a "live source unavailable" notice. Responses are
cached with a short TTL (`src/lib/adapters/cache.ts`), and a stale cached value is
served if a live producer later fails — so a panel never goes blank.

## Wiring a real source (suggested order)

The real-source files under `src/lib/adapters/real/` are **stubs**: they declare
`supports()`/`info` and throw from their getter until implemented, so the registry
keeps using sample data. To go live:

1. Implement the provider's getter (e.g. fetch + parse the source).
2. Make `supports()` return `true` for the queries it can serve.
3. Ensure it sits **above** the sample provider in the relevant chain in
   `registry.ts` (the stubs already are).

Suggested first integrations (per the build plan):

- **World Bank Pink Sheet** (`worldBankPinkSheet.ts`) — free monthly price workbook;
  parse the commodity column → `PriceSeries`. Set `WORLD_BANK_PINK_SHEET_URL`.
- **USDA WASDE** (`usdaWasde.ts`) — global balance sheets + season-average price
  ranges → `PriceProjection`/market signals.
- **USDA NASS Quick Stats** (`usdaWasde.ts`) — free JSON API (key required) for US
  production & weekly crop condition → `CropYieldEstimate` (North America).
- **Publications RSS** (`publicationsRss.ts`) — aggregate RSS + report schedules,
  keyword-tag by commodity/region, sort reverse-chronologically.

Then layer in regional bodies (CONAB, Rosario/BCR, IGC, EU MARS), exchanges
(CME/ICE), weather (NOAA), and FAO (AMIS/GIEWS/FAOSTAT).

### Optional commercial providers

S&P Global (Platts), Mintec/Expana, Fastmarkets, DTN, LSEG/Refinitiv, Bloomberg,
AgriCensus, Maxar, etc. are configured **via environment variables only** — never
hardcode keys. See `.env.example`. Keys are read server-side in the adapter layer
and never reach the browser.

## Data sourcing & licensing — please read

- **Verify each source's current API availability and terms of use** before
  enabling it. Endpoints and licensing change.
- **Respect redistribution terms.** Some sources permit display but not bulk
  redistribution; cache and attribute accordingly.
- Every data point in the UI shows its **source** and an **"as of" timestamp**.

## Guardrails

Price projections are **scenario-based decision-support estimates, not financial,
investment, or trading advice, and not a guarantee of future prices.** The UI
always shows the range, the assumptions, a confidence indicator, the "as of" date
and a disclaimer. Verify against licensed sources before any commercial decision.

## UX notes

- Filters are **persistent** (synced to the URL for shareable links + mirrored to
  localStorage) and fixed at the top; every panel reacts to them.
- Distinct **loading / error / empty** states per panel.
- **Export** the current view to **CSV** or **PDF** (browser print) for clients.

## Project layout

```
src/
├─ app/
│  ├─ layout.tsx, page.tsx, globals.css
│  └─ api/{prices,yield,projection,publications,providers}/route.ts
├─ components/
│  ├─ FilterBar.tsx, Panel.tsx, Badges.tsx
│  ├─ charts/{PriceTrendChart,ProjectionChart}.tsx
│  └─ panels/{MarketConditions,HarvestYield,PriceProjection,Publications}Panel.tsx
├─ hooks/{useFilters,useResource}.ts
└─ lib/
   ├─ types.ts, domain.ts, format.ts, request.ts, exportCsv.ts
   └─ adapters/
      ├─ interfaces.ts, registry.ts, cache.ts
      ├─ sample/{seed,sampleData,sampleProviders}.ts
      └─ real/{worldBankPinkSheet,usdaWasde,publicationsRss}.ts
```

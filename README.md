# BidSense — UK Public Sector Tender Intelligence & Pricing Platform

A client-side-first, zero-capital pricing engine and operational simulator for UK public sector bidding.

## Features

- **28-Service Catalogue** with exact pricing driven by T&M displacement formulas
- **Build-Your-Own-Bundle (BYOB)** with subcontractor-floor-protected discount tiers
- **Guardrails Engine** with AI warnings & recommendations (W-01 to W-03, R-01, R-02, R-05)
- **Operational Profit Simulator** with Conservative/Base/Upside presets and Harare baseline multiplier
- **Decentralized Multi-Agent Pipeline** via `/api/intel` (6 agents: Competitor Monitor, Market Rate Watcher, Pricing Audit, Bundle Optimizer, Regulatory Radar, Enterprise Monitor)
- **Client-Side Encryption** (IndexedDB + Web Crypto AES-GCM 256, PBKDF2 key derivation)
- **Zero-Capital Architecture** — runs on Vercel free tier, Cloudflare free tier, £0/month hosting

## Quick Start

```bash
# Install dependencies
cd bidsense-app
npm install

# Run development server
npm run dev

# Build for production
npm run build
npm start
```

Open http://localhost:3000

## Architecture

### Three Pricing Formulas (from BAR-VIS-011)

1. **Formula 1 — T&M Displacement**: `Price = (Manual Cost) × (1 - Displacement) + AI Cost`
2. **Formula 2 — Value-Anchored**: `Price = CompetitorPrice × (1 - ClientSideDiscount + WinThemePremium)`
3. **Formula 3 — Subcontractor-Floor-Protected Bundle**: `Final = Floor + AI_Cost + (MarginPool × (1 - DiscountRate))`

### Subcontractor Floor Invariant (Non-Negotiable)

> **Professionals must receive full market rate for actual hours worked.**
> - `Floor = ActualHours × FullHourlyRate` — NEVER discounted
> - Bundle discounts apply ONLY to BidSense margin pool
> - Enforced in CI/CD via `invariantCheck()`

### Service Categories (28 Services)

| Category | Count | Examples |
|----------|-------|----------|
| Advisory & Assessment | 5 | Compliance Baseline, Evidence Mapping, ISO Readiness |
| Transactional AI & Bid | 9 | AI Bid Draft, Win-Theme, CRP Generator, AI Review |
| High-Stakes Human & Legal | 8 | Red Team, DQ Defence, PQQ Surgery, Framework T1-T3, Enterprise Transformation |
| SaaS & Partner | 6 | Compliance Diary, Evidence Vault, PSL Seats, C2/C3 Tiers |

### Bundle Discount Tiers

| Services | Discount on Margin Pool |
|----------|------------------------|
| 1 | 0% |
| 2-3 | 10% |
| 4-5 | 15% |
| 6-7 | 20% |
| 8+ | 25% |

### PSL Tier Multipliers (applied to BidSense margin only)

| Tier | Multiplier |
|------|------------|
| A (Pilot) | 1.00 |
| B (C1 Starter) | 0.92 |
| C1 (Pro) | 0.85 |
| C2 (Enterprise Partner) | 0.78 |
| C3 (White-Label Reseller) | 0.70 |

## Four Revenue Rings

| Ring | Trigger | Target |
|------|---------|--------|
| 1. Disqualification Defence | Rejection notice | £125k/yr |
| 2. Capacity Multiplier | Win without delivery capacity | £90k/yr |
| 3. Compliance & Insurance | PI/Cyber/D&O needs | £180k/yr |
| 4. Enterprise Transformation | £10M+ frameworks | £585k/yr |

**Total Year 1 Conservative: £979k**

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (custom Slate-900/Amber theme)
- **Icons**: Lucide React
- **State**: React Context + useState
- **Storage**: IndexedDB + Web Crypto API (AES-GCM 256)
- **API**: Next.js Serverless Routes (`/api/intel`)
- **Deployment**: Vercel (free tier) / Cloudflare Pages (free tier)

## Project Structure

```
bidsense-app/
├── src/
│   ├── app/
│   │   ├── api/intel/route.ts      # Multi-agent pipeline mock
│   │   ├── layout.tsx              # Root layout with providers
│   │   ├── page.tsx                # Main dashboard (4 zones)
│   │   └── globals.css             # Tailwind + custom styles
│   ├── components/
│   │   ├── AppState.tsx            # React Context state management
│   │   ├── ServiceCatalog.tsx      # Zone 1: 28-service catalogue
│   │   ├── BundleCart.tsx          # Zone 2: BYOB cart with Formula 3
│   │   ├── GuardrailsEngine.tsx    # Zone 3: Warnings/Recommendations
│   │   └── ProfitSimulator.tsx     # Zone 4: EBITDA simulator
│   └── lib/
│       ├── services-catalog.ts     # 28-service database
│       ├── pricing-engine.ts       # All 3 formulas + simulator
│       └── crypto-storage.ts       # IndexedDB + Web Crypto AES-GCM
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
└── next.config.js
```

## Deployment

### Vercel (Recommended)
```bash
npm i -g vercel
vercel --prod
```

### Cloudflare Pages
```bash
# Connect GitHub repo to Cloudflare Pages
# Build command: npm run build
# Output directory: .next
```

## Environment Variables

No required environment variables for core functionality.
Optional for production:
- `NEXT_PUBLIC_ANALYTICS_ID` — Analytics tracking
- `INTEL_WEBHOOK_SECRET` — Multi-agent pipeline webhook auth

## Compliance & Legal

- **GDPR Art. 28(2)** — Disclosed subcontracting framework
- **ICO SI 2018/480** — £40/year micro-tier registration
- **UCTA 1977** — Liability capped at 100% of 12-month fees
- **PA23 s.51** — Standstill interception triggers automatic suspension
- **Zero-Capital** — No server-side storage of client documents

## License

Proprietary — BidSense Pricing Architecture v7.3
Founder: Nyasha Lionel Ramhewa (Harare, Zimbabwe)
Architecture: Hermes Agent (Nous Research)

---

**Built for UK Public Sector SMEs & PSLs**  
**Client-Side Sovereignty | Subcontractor Floors Protected | AI-Displaced Hours**
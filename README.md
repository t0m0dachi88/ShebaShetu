# ShebaSetu (সেবাসেতু) — Interactive Frontend Prototype

> **One Bridge. Connected Healthcare.** (`এক সেতুতে, সব স্বাস্থ্যসেবা`)

Public-facing marketing website and connected, client-side interactive prototype for **ShebaSetu**, built for hackathon initial screening.

## Scope & Modules

1. **ShebaSetu Pharma (Core Flagship Commercial Demo)**
   - **Customer Experience (`/demo/customer`):** Medicine search by brand/generic/strength, misspelling suggestions, simulated prescription/package candidate finder, Type A digital stock vs. Type B manual shelf confirmation, SmartRequest, multi-pharmacy split reservation approval, and in-person collection tracking.
   - **Pharmacy Operations Portal (`/demo/pharmacy/*`):** Overview KPIs, digital inventory (`Available | Reserved | Physical`), photograph-based stock-register digitisation simulation with human-in-the-loop safeguards, reservation confirmation/rejection/collection/release queue, barcode & ShebaSetu QR-assisted offline counter sales, sales-based subscription tiers (BDT 500–1,000/month cap), and simulated Premium AI restocking recommendations.
2. **ShebaSetu Blood (`/demo/blood` — Free Community Service Preview)**
   - Dual-source consenting voluntary donor + participating blood-bank discovery, hospital request verification, 9-stage request tracking, ShebaSetu Private Connect chat with mutual-consent phone reveal, and facility-reported donation history with a proposed 3-month platform cooldown safeguard.
3. **ShebaSetu Rescue (`/demo/rescue` — Planned Next Module)**
   - Interactive walkthrough of the planned ambulance capability discovery and provider confirmation workflow (monetization intentionally open).
4. **ShebaSetu Care (Postponed — Future Expansion Only)**
   - ICU/CCU/NICU/PICU/HDU hospital bed tracking is explicitly isolated to future roadmap phases.
5. **Platform Admin Overview (`/demo/admin`)**
   - Judge-facing ecosystem metrics across provider verification, 2-month digitisation progress, reservations, subscriptions, and honest UN SDG 3.8 / 17.17 pilot indicators.

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + Centralized CSS Variable Design Tokens (`#087F78`, `#123B45`, `#E9F5F2`, `#F0FAF7`)
- **Icons & Charts:** Lucide React + Recharts
- **State:** Deterministic client-side React Context (`DemoProvider`) with optional `localStorage` session persistence and one-click **Reset Demo**
- **Tests:** Vitest unit suite verifying inventory & reservation synchronization invariants

## Running Locally

```bash
cd frontend
npm install
npm test
npm run dev
```

Open `http://localhost:3000`.

## Production Build & Static/Vercel Deployment

```bash
cd frontend
npm run build
npm run start
```

Deploy directly to **Vercel** or **Netlify** by setting the project **Root Directory** to `frontend` — zero environment variables, external databases, or paid APIs required.

## Prototype Disclaimer

All pharmacies, stock levels, prices, reservations, donor profiles, transactions, and AI outputs shown in this application are illustrative demo data. No real medicine order, online payment, delivery, medical advice, or clinical verification is processed.

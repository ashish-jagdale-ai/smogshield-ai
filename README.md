# SmogShield AI — Urban Air Quality & Mitigation Assistant

> **Challenge 6: Urban Air Quality Assistant**  
> *A GenAI-driven atmospheric health and mitigation platform for families and vulnerable communities navigating winter smog inversions.*

[![Live Deployed URL](https://img.shields.io/badge/Deployed%20App-Vercel-black?style=for-the-badge&logo=vercel)](https://smogshield-ai-brown.vercel.app/)
[![Demo Video](https://img.shields.io/badge/Demo%20Video-Google%20Drive-blue?style=for-the-badge&logo=googledrive)](https://drive.google.com/file/d/18EPa7-Nxev-LWIgAHIAjKcEUjF_Kwl_2/view?usp=sharing)
[![Tests Passing](https://img.shields.io/badge/Tests-32%20Passed-99D977?style=for-the-badge&logo=vitest&logoColor=0B0D0C)](https://github.com/ashish-jagdale-ai/smogshield-ai)
[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/ashish-jagdale-ai/smogshield-ai)
[![WCAG AAA Contrast](https://img.shields.io/badge/Accessibility-WCAG%202.1%20AAA-7A3E9D?style=for-the-badge&logo=w3c)](https://www.w3.org/WAI/standards-guidelines/wcag/)

---

## 1. Chosen Vertical & Target Persona

### The Crisis
During winter months across South Asia, Northern China, and global urban basins, **meteorological thermal inversions** trap fine particulate matter ($\text{PM}_{2.5}$, $\text{PM}_{10}$) and toxic combustion gases ($\text{NO}_2$, $\text{CO}$) close to the ground. In cities like New Delhi, Lahore, and Beijing, Air Quality Index (AQI) readings routinely surge into hazardous territory ($> 300\text{--}500$), causing severe acute respiratory distress, cardiovascular stress, and long-term pulmonary damage.

### Target Personas
1. **Urban Families with Young Children:** Parents needing to schedule school commutes and outdoor exposure around predictable diurnal inversion troughs.
2. **Caregivers of High-Risk Individuals:** Households caring for elderly family members, asthmatics, or individuals with cardiovascular sensitivity needing indoor aerosol containment protocols.
3. **Community & Apartment Leads:** Neighborhood organizers seeking coordinated, low-friction emission reductions (e.g., zero-idling zones, halting biomass/waste burning, carpooling corridors).

---

## 2. Approach & Hybrid Decision Logic

SmogShield AI replaces generic weather widgets with an **evidence-based hybrid decision pipeline** uniting deterministic atmospheric data with large-scale generative reasoning:

```
[User Profile Input]
  - City / Location
  - Household Structure
  - Commute Mode
  - Health Sensitivity
  - Building Envelope
           │
           ▼
[Open-Meteo Geocoding & Air Telemetry API]
  - Real-time PM2.5, PM10, US AQI, NO2
  - 24-hour hourly aerosol forecast
  - 10-minute in-memory TTL caching + in-flight deduplication
           │
           ▼
[Deterministic Inversion Analysis (Pure TypeScript)]
  - Sliding 3-hour convolution window:
      * Safest Outdoor Window (lowest predicted PM2.5)
      * Peak Inversion Window (nocturnal aerosol ceiling)
           │
           ▼
[Server-Side GenAI Plan Synthesizer (`api/plan.ts`)]
  - Google Gemini 3.8 Flash (Primary)
  - Automatic fallback to Gemini 3.5 Flash-Lite (on 503/429/UNAVAILABLE)
  - Strict JSON Schema output validated with Zod
  - Exact clinical and emissions rationale for every step
           │
           ▼
[Interactive Nixtio Bento Dashboard UI]
  - Signature Sage-Mist 24h Comparison Curve (Outdoor vs. Protected Exposure)
  - Direct Impact Simulator: Diminishing-returns multiplicative exposure formula
  - GenAI Inspector for prompt and runtime auditability
```

---

## 3. How the Solution Works

### A. Resilient Server-Side Architecture
- **Serverless API Route (`api/plan.ts`):** Client browser NEVER touches Gemini API keys. The endpoint runs server-side, validates incoming payloads via `PlanApiRequestSchema`, and enforces sliding-window IP rate limiting (maximum 20 requests per 10 minutes per IP).
- **Zero-Latency Resilience:** Automatically retries transient upstream unavailability (`503`, `429`, `UNAVAILABLE`) after a 700ms backoff by switching to `gemini-3.5-flash-lite`, returning the active `modelUsed` tag.
- **Strict Parameter Hygiene:** Requests strictly comply with Gemini 3.x standards, omitting legacy or unsupported tuning flags (`temperature`, `topP`, `topK`, `thinkingBudget`).

### B. Scientific Particulate Diminishing-Returns Model
Rather than inaccurately adding percentage reductions ($30\% + 25\% + 20\% \neq 75\%$), SmogShield AI computes compound aerosol exposure using a scientifically bounded multiplicative model:

$$\text{Total Exposure Reduction} = 1 - \prod_{i=1}^{n} (1 - r_i)$$

Where $r_i$ represents the fractional reduction of each chosen action. The result is strictly capped at **85%** to account for real-world ambient boundary infiltration and envelope leakage:

```ts
const rawCombinedReduction = (1 - remainingExposureMultiplier) * 100;
const cappedReductionPct = Math.min(85, rawCombinedReduction);
```

### C. Nixtio "Nafas" Bento Dashboard UI
Inspired by Bogdan Nikitin's **Nixtio "Nafas"** clean bento architecture:
- **Dark Obsidian Canvas (Default):** `#0B0D0C` canvas, `#1A1D1B` graphite cards with `#2A2E2B` borders, `#99D977` high-visibility lime-green accents, and `#7A3E9D` deep-purple peak-smog pills.
- **Light Editorial Mode:** Clean `#F3F5F4` canvas with `#FFFFFF` cards, `#DDE3E0` dividers, and `#121614` text, toggled from the top bar and persisted in `localStorage`.
- **Sage-Mist 24h Curve (`SmogForecastChart.tsx`):** Renders outdoor ambient $\text{PM}_{2.5}$ against simulated personal protected exposure in real time with interactive hover pills.
- **Radial-Ring Intervention Cards:** Displays concentric progress gauges for personal inhalation reduction (%) and municipal carbon mitigation ($\text{kg CO}_2\text{/day}$).

---

## 4. Key Assumptions Made

1. **Meteorological Model Granularity:** Open-Meteo European and global aerosol forecast grids operate at $0.1^\circ$ to $0.25^\circ$ resolution. While micro-hotspots (e.g., immediate street intersections) may spike higher, regional inversion trends remain highly consistent.
2. **CO₂ Absorption Equivalencies:** Urban tree carbon equivalence assumes standard EPA/Arbor Day metrics ($\approx 21.77\text{ kg CO}_2\text{ absorbed per mature urban tree per year}$).
3. **Non-Medical Boundary:** SmogShield AI delivers clinical environmental health guidance based on WHO Air Quality Guidelines (2021) and EPA US AQI breakpoints, but explicitly acts as an exposure mitigation assistant rather than a diagnostic medical device.
4. **Serverless Rate Limiting:** Sliding-window IP tracking is held in server memory for low latency. In high-scale multi-region clusters, this can easily attach to Redis or Upstash.

---

## 5. Built with Google Antigravity

This project was built from scratch using **Google Antigravity**:
- Autonomous agentic scaffolding with zero runtime `any` types.
- Background task orchestration for parallel dependency installation, build pipelines, and Vitest runs.
- Subagent specialization for accessibility audits, Zod runtime schema generation, and Gemini 3.8 Flash structured output verification.

---

## 6. Local Setup & Verification

### Prerequisites
- Node.js $\ge 22.0.0$
- npm $\ge 10.0.0$

### Installation
```bash
# Clone the repository
git clone https://github.com/ashish-jagdale-ai/smogshield-ai.git
cd smogshield-ai

# Install dependencies
npm install

# Configure local environment variables
cp .env.example .env.local
# Add your Gemini API key in .env.local:
# GEMINI_API_KEY=AIzaSy...
```

### Running Locally
```bash
# Start Vite development server with local Gemini API bridge
npm run dev

# Open in browser
# http://localhost:5173
```

### Automated Quality & Verification Suite
```bash
# 1. Strict TypeScript typecheck (zero any, strict locals & parameters)
npx tsc --noEmit

# 2. Production build verification
npm run build

# 3. Code linting
npm run lint

# 4. Vitest + React Testing Library + vitest-axe Accessibility Suite (32 tests)
npm test -- --run
```

---

## 7. Project Structure & Repository Hygiene

```
SMOGSHIELD_AI/
├── api/
│   └── plan.ts                # Vercel serverless function (Gemini 3.8 Flash + 3.5 Flash-Lite fallback)
├── public/
│   └── shield.svg             # Application favicon
├── src/
│   ├── __tests__/
│   │   └── App.a11y.test.tsx  # End-to-end axe accessibility and user journey tests
│   ├── components/
│   │   ├── ActionPlanTabs.tsx # WAI-ARIA tablist & 2-column radial-ring action cards
│   │   ├── ErrorBoundary.tsx  # Graceful runtime error recovery component
│   │   ├── GenAiInspector.tsx # Transparent prompt preview & live JSON accordion
│   │   ├── KpiBentoRow.tsx    # 3 Nixtio bento KPI cards (Telemetry, Split Pill, Simulator)
│   │   ├── ProfileForm.tsx    # Empty-by-default profiler with helper chips & validation
│   │   ├── Sidebar.tsx        # Responsive navigation & assessment status badge
│   │   ├── SmogForecastChart.tsx # Signature Sage-Mist 24h outdoor vs protected curve
│   │   └── TopBar.tsx         # Breadcrumbs, light/dark switch, and live status
│   ├── services/
│   │   ├── aqiService.ts      # Open-Meteo geocoding & air quality service (with 10m TTL cache)
│   │   ├── aqiService.test.ts # Mocked telemetry and cache tests
│   │   └── planService.ts     # Client service communicating with /api/plan
│   ├── types/
│   │   └── smog.ts            # Strict Zod schemas & TypeScript type definitions
│   ├── utils/
│   │   ├── aqiMath.ts         # Pure AQI math, sanitization & sliding-window convolution
│   │   ├── aqiMath.test.ts    # Edge-case math tests
│   │   ├── impactCalculator.ts # Diminishing-returns multiplicative impact model
│   │   └── impactCalculator.test.ts # Exposure cap and tree absorption tests
│   ├── App.tsx                # Clean orchestrator (< 200 lines)
│   ├── index.css              # Nixtio design tokens & WCAG AAA focus rules
│   └── main.tsx               # React 19 root entrypoint
├── tests/
│   └── api/
│       └── plan.test.ts       # Rate limiting, validation, and Gemini fallback tests
├── .env.example               # Safe environment template
├── .gitignore                 # Enforces security exclusions (.env, coverage, media)
├── .vercelignore              # Prevents test files from being deployed as serverless routes
├── package.json               # Dependencies and scripts
├── tsconfig.json              # TypeScript project reference configuration
├── vercel.json                # Security headers & CSP configuration
└── vite.config.ts             # Vite bundler, local API dev bridge, and Vitest setup
```

---

## 8. License

Distributed under the Apache 2.0 License. See `LICENSE` for more information.

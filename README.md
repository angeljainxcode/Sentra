# SENTRA — Vehicle Emergency Intelligence Platform

> **SEE BEYOND THE CRASH.**  
> *Team **HACKLABS** · Road Safety Hackathon 2027 — IIT Madras*

[![Live Demo](https://img.shields.io/badge/Live%20Demo-sentra--eosin.vercel.app-06B6D4?style=flat-square)](https://sentra-eosin.vercel.app)
[![Repository](https://img.shields.io/badge/GitHub-angeljainxcode%2FSentra-111827?style=flat-square)](https://github.com/angeljainxcode/Sentra)
[![Stack](https://img.shields.io/badge/Stack-React%2019%20%7C%20TypeScript%20%7C%20Three.js%20%7C%20IndexedDB-3B82F6?style=flat-square)](https://github.com/angeljainxcode/Sentra)

---

## 1. Theme and Problem

**Hackathon Theme:** *Emergency Care that Saves Crash Victims*

After a road crash, first responders arrive under extreme time pressure with incomplete information. Standard model-level rescue sheets describe how a car left the factory — **not** the individual vehicle in front of them:

- **Unreported Configuration Changes:** Aftermarket LPG/CNG conversions, auxiliary 12V wiring, or modified seating do not appear on factory model sheets.
- **Occupant Uncertainty:** When 3 occupants are believed to be in a vehicle and only 2 are found, standard tools fail to flag the missing person cleanly — risking dangerous assumptions that they were absent or safe.
- **Connectivity Drops:** Highway and rural crash scenes frequently lose mobile coverage right when responders need vehicle rescue data.
- **Blurred Trust Levels:** Existing tools mix verified OEM facts, owner declarations, and unknown values without provenance labels.

---

## 2. Solution Overview

**SENTRA** is a software-only, vehicle-first **Emergency Intelligence Platform** built as a modern horizontal **in-vehicle tablet OS** paired with a dedicated **Responder View**.

### What It Does
Every registered vehicle receives a digital **Vehicle Emergency Passport** combining:
1. **Configuration Delta Engine** — compares manufacturer baseline against owner-declared modifications, flags safety-relevant changes as unverified, and preserves `Unknown` values instead of defaulting.
2. **Occupant Uncertainty Engine** — dynamic cabin seating blueprint (2–8 seats) tracking declared vs. located vs. unaccounted-for occupants, preserving who reported each observation and when.
3. **Zero-PII Emergency QR & Offline Rescue Capsule** — encodes only an opaque token (`stk_...`) with zero personal occupant data; caches opened profiles in **IndexedDB** with append-only offline sync (`client_event_id` deduplication).
4. **Post-Crash Takeover Mode (`/crash-mode`)** — high-contrast window-readable emergency screen with simulated 112 Auto-SOS countdown and optional Web Speech API voice check-in.
5. **First Aid AI Emergency Companion (`/assist`)** — always-visible **Call 112 (India)** action, GPS location share, English & Hindi vetted first-aid protocols with **visual SVG step doodles**, **110 BPM CPR visual pacer**, voice input, Crash Scene Checklist, Victim Status Tracker, and **Smart Responder Handover** export.
6. **Rescue Trace / Audit Log (`/audit`)** — immutable append-only event log covering creation, modifications, verification updates, incidents, QR access, and offline sync.

### Who Uses It
- **Vehicle Owners** — register vehicles, declare modifications, configure occupant context, manage emergency contacts & privacy settings, and generate printable zero-PII QR rescue cards.
- **First Responders** — access the prioritised Responder View, inspect Emergency Data Quality Score, read verified vs. unverified hazards, work offline from cached capsules, and record timestamped occupant observations.
- **Verification Administrators** — review owner-declared configuration deltas and update verification statuses with full audit trail.

**Central Principle:** *SENTRA must not pretend to know what it cannot verify. It makes the difference between verified facts, reported information, and unknown information immediately visible.*

---

## 3. How It Works

### System Architecture

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                       SENTRA Web Client (PWA / Head Unit)               │
│          React 19 · TypeScript · Vite · Tailwind CSS v4 · Three.js      │
├─────────────────────────────────────────────────────────────────────────┤
│  Drive Cockpit (/)   │ Map (/map · Google Maps) │ Config Delta (/config)│
│  Occupant Map (/occ) │ First Aid AI (/assist)   │ Rescue View (/resp.)  │
│  Crash Takeover      │ Emergency QR (/qr)       │ Rescue Trace (/audit) │
│  Vehicle Passport    │ Driver Profile (/profile)│ Spotify & Phone       │
└───────────────┬─────────────────────────────────────────┬───────────────┘
                │                                         │
                ▼                                         ▼
┌───────────────────────────────┐         ┌───────────────────────────────┐
│   SENTRA State Store          │         │   Offline Rescue Capsule      │
│   React Context +             │◄───────►│   IndexedDB (`capsules`,      │
│   localStorage persistence    │  sync   │   `pending_sync` queue)       │
│   (append-only event model)   │ (dedup) │   + Service Worker app shell  │
└───────────────────────────────┘         └───────────────────────────────┘
```

### Core Modules & Key Innovations

| Module / Innovation | Route | Role |
| --- | --- | --- |
| **Vehicle Identity & Passport** | `/register`, `/passport/:id` | Registration, VIN, variant, propulsion, 5-section Emergency Passport |
| **Configuration Delta Engine** | `/configuration` | Baseline vs. owner-declared comparison strips & Admin verification |
| **Occupant Uncertainty Engine** | `/occupants` | Sculpted cabin blueprint, 3D seat hologram, append-only observations |
| **Crash Envelope & Simulation** | `/simulate`, `/crash-mode` | Manual simulated crash trigger, frozen snapshot, JSON export |
| **Responder View & Data Quality** | `/responder` | Priority UI, field-by-field trust breakdown, Three.js 3D halo stage |
| **First Aid AI Companion** | `/assist` | `112` action, EN/HI doodle guides, 110 BPM CPR pacer, voice handover |
| **Zero-PII QR & Offline Capsule** | `/qr`, `/scan/:token` | Opaque token QR generation (`qrcode`) + scanner (`html5-qrcode`) |
| **Rescue Trace (Audit Log)** | `/audit` | Searchable, filterable immutable event timeline + JSON export |
| **Map, Media & Driver Profile** | `/map`, `/media`, `/profile` | Embedded Google Maps, Spotify player, keypad dialer, emergency contacts |

### Key Design Decisions
- **Local-First Persistence (Honest Prototype):** Structured state uses `localStorage`, and offline capsules/queues use **IndexedDB** (`sentra_offline_capsule_v1`). The prototype does **not** fake backend API calls. Production roadmap places a **Python FastAPI + PostgreSQL/PostGIS** backend behind OIDC/mTLS responder auth and signed ISO-17840 OEM rescue-sheet ingestion.
- **Zero-PII QR Design:** QR codes encode only an opaque token (`stk_...`), never personal occupant names, phone numbers, or medical notes.

---

## 4. Setup and Run

### Prerequisites
- Node.js `>= 18` (verified on `v24.19.0`)
- npm `>= 9`

### Commands

```bash
# 1. Clone the repository
git clone https://github.com/angeljainxcode/Sentra.git
cd Sentra

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev

# 4. Type-check and build for production
npm run build

# 5. Preview production build locally (enables Service Worker shell caching)
npm run preview
```

Open `http://localhost:5173` in your browser. Use **Reset Demo Data** (top-right reset icon) at any time to restore the default seeded vehicles and offline capsule.

---

## 5. Data or Components

This is a **software-only PoC** (no custom hardware required).

### Seeded Sample Dataset (`src/data/seedData.ts`)
Two clearly labelled **fictional demo vehicles** are included so reviewers can explore every workflow immediately without manual setup:

1. **`KA-05-EV-9042` — ApexVolt (Demo OEM) S4 Electric SUV** (2025, 5 seats, Electric)
   - Pre-cached in IndexedDB for instant offline testing.
   - 3 declared occupants (`FL`, `FR`, `RL` rear-facing child seat).
   - Active simulated incident **`INC-DEMO-2041`**: 2 located (`FL`, `FR`), **1 unaccounted for (`RL`)**.
   - Owner-reported delta: auxiliary 12V cargo feed (`Owner Reported`, unverified).
   - Opaque QR token: `stk_SentraEV9042DemoX7`
2. **`MH-12-DP-4418` — MetroLine (Demo OEM) CivicLine 1.5** (2021, 5 seats, Petrol baseline)
   - Demonstrates the **Configuration Delta Engine**: `Petrol` baseline → **`LPG conversion`** (`Owner Reported`, unverified) + trunk cylinder note + `Unknown` HV battery.
   - Active simulated incident **`INC-DEMO-1894`**: 4 declared occupants, 2 located, 2 unaccounted for.
   - Opaque QR token: `stk_SentraLPG4418DemoK3`

### External Packages & Cost
| Component | Library / Service | Cost |
| --- | --- | --- |
| UI & Build | React 19, TypeScript 5, Vite 6, Tailwind CSS v4, Lucide | Open source ($0) |
| 3D Stage | Three.js WebGL | Open source ($0) |
| QR Engine | `qrcode` + `html5-qrcode` | Open source ($0) |
| Maps & Media | Google Maps embed + Spotify embed | Free tier / no API key ($0) |
| Hosting | Vercel Hobby | $0 |

---

## 6. Results

### Build & Verification Results
- **TypeScript + Production Bundle (`tsc -b && vite build`):** Passed cleanly with **0 errors** (`1,749` modules transformed).
- **Production Deployment:** Deployed cleanly on Vercel (`READY`, ~20s build duration, `iad1`).
- **Offline Capsule Test Conditions:** Verified IndexedDB cache write/read structure (`capsules` and `pending_sync` object stores) and `client_event_id` deduplication for append-only sync when toggling simulated offline/online modes.
- **Zero-PII QR Check:** Payload inspector confirms only the opaque URL/token is encoded in the QR matrix.
- **Brand Consistency Check:** Verified zero leftover prototype names across `src/`, `index.html`, and `README.md`.

### Known Limitations (Where It Fails / Not Yet Production-Ready)
| Area | Limitation in Current PoC |
| --- | --- |
| **Crash Detection** | Manual trigger via `/simulate` only; no accelerometer/CAN-bus crash sensor integration. |
| **OEM Rescue Data** | Vehicle schematic coordinates use clearly labelled **illustrative placeholders** — real ISO-17840 OEM sheets are not yet integrated. |
| **Authentication & RBAC** | Local browser demo role switching (`Owner` / `Responder` / `Admin`), not production OIDC/mTLS verification. |
| **First Aid AI** | Offline local rule-based companion with Web Speech API — **not** a live cloud LLM or medical diagnosis tool. |
| **File Attachments** | Stores document metadata (filename, size, timestamp) locally only; bytes are not uploaded to cloud storage. |
| **Maps & Streaming Offline** | Google Maps embed and Spotify player require internet connectivity (graceful offline fallback shown). |

---

## 7. Demo and Pitch Links

- **Live Deployed App:** https://sentra-eosin.vercel.app
- **Team Alias:** https://sentra-angeljainxcode.vercel.app
- **Source Repository:** https://github.com/angeljainxcode/Sentra
- **Demo Video (≤ 120s):** [demo/SENTRA_DEMO.mp4](demo/SENTRA_DEMO.mp4) (`1920×1080`, H.264, `7.43 MB`, voiceover + subtitles)
- **Supporting Demo Docs:** [Voiceover Script](demo/VOICEOVER_SCRIPT.md) · [Scene Breakdown](demo/SCENE_BREAKDOWN.md) · [Subtitles (SRT)](demo/SENTRA_DEMO.srt)
- **Pitch Deck:** *To be linked on the official hackathon submission form.*

---

## 8. Team

**Team Name:** **HACKLABS** — *Road Safety Hackathon 2027, IIT Madras*

| Member | Role | Contributions |
| --- | --- | --- |
| **Angel Jain** | Project Lead & Full-Stack Development | Overall project development and implementation; backend/frontend and application architecture; Vehicle Emergency Passport; Configuration Delta Engine; Occupant Uncertainty Engine; First Aid AI and emergency workflows; integration and product execution. |
| **Aparajita Singh** | Technical Documentation | Project documentation; problem statement and proposed solution documentation; technical specifications and architecture documentation; submission document preparation. |
| **Anushka Shukla** | Quality Assurance & Testing | Application testing; feature and workflow validation; identifying bugs and inconsistencies; usability and functionality checks; demo testing and verification. |

---

## Safety Disclaimer

SENTRA is an information-support tool developed for **Road Safety Hackathon 2027 — IIT Madras**. It does not replace responder training, physical assessment, manufacturer emergency response guidance, emergency dispatchers (**112**), or official emergency procedures.

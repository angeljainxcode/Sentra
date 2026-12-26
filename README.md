# Sentra — Vehicle Emergency Intelligence Platform

> **Your vehicle has a story. Rescuers need to know it.**

Sentra is a software-only road-safety hackathon prototype under the theme **Emergency Care that Saves Crash Victims**. Rather than acting as a generic SOS button or ambulance tracker, Sentra gives every registered vehicle a digital **Vehicle Emergency Passport** that highlights configuration differences, occupant uncertainty, and data provenance for authorised first responders.

**Central principle:** *Sentra must not pretend to know what it cannot verify. It makes the difference between verified facts, reported information, and unknown information immediately visible.*

---

## Core Innovations

1. **Configuration Delta Engine (`/configuration`)**
   Compares manufacturer baseline configuration against owner-declared records and verified entries. Flags safety-relevant differences (e.g., `Petrol` baseline → `LPG conversion` declared by owner) as unverified and preserves `Unknown` values rather than assuming factory defaults. Does not claim to physically detect hardware modifications.

2. **Occupant Uncertainty Engine (`/occupants` & `/responder`)**
   Dynamic top-down cabin seating layout scaled to vehicle seating capacity (2–8 seats). Tracks declared occupants, incident-reported believed presence, and responder observations. If 3 occupants are declared and only 2 are located, Sentra explicitly displays:
   > *"1 occupant unaccounted for — reported by incident source; status not independently confirmed."*
   It never assumes an unlocated occupant is absent or safe, and never infers injury severity or medical diagnoses.

3. **Zero-PII Emergency QR & Offline Rescue Capsule (`/qr` & IndexedDB)**
   Generates real scannable QR codes containing **only** an opaque non-guessable token (e.g., `stk_SentraEV9042DemoX7`). Personal occupant details are never encoded inside the QR matrix. Opened profiles can be cached locally in **IndexedDB** so responders can inspect cached capsules without internet connectivity, queue new observations offline, and synchronise append-only when connectivity returns.

---

## Architecture Diagram

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                          Sentra Web Client (PWA)                        │
│                 React 19 · TypeScript · Vite · Tailwind CSS             │
├─────────────────────────────────────────────────────────────────────────┤
│  Landing │ Auth (Demo Roles) │ Dashboard │ Registration │ Passport      │
│  Config Delta Engine │ Occupant Map │ Incident Simulation               │
│  Responder View (Priority UI) │ QR Capsule (qrcode + html5-qrcode)      │
│  Rescue Trace (Append-Only Audit Log)                                   │
└───────────────┬─────────────────────────────────────────┬───────────────┘
                │                                         │
                ▼                                         ▼
┌───────────────────────────────┐         ┌───────────────────────────────┐
│   Sentra State Store          │         │   Offline Rescue Capsule      │
│   React Context +             │◄───────►│   IndexedDB (`capsules`,      │
│   localStorage persistence    │  sync   │   `pending_sync` queue)       │
│   (append-only event model)   │  (dedup)│   + Service Worker app shell  │
└───────────────────────────────┘         └───────────────────────────────┘
```

### Persistence Strategy & Why Local-First Was Chosen
This prototype runs entirely in the browser using `localStorage` for structured domain state and **IndexedDB** for cached offline rescue capsules and the pending responder observation sync queue. It does **not** fake backend API calls. The local runtime checked during development had Python 3.15 alpha (where FastAPI/AnyIO currently hits an upstream `sentinel` import incompatibility), so a clean, self-contained React/TS + IndexedDB prototype guarantees reliable single-command setup, real offline caching, and zero setup friction for hackathon judges.

A production deployment would place a **Python FastAPI** REST API + **PostgreSQL** database behind OIDC/mTLS responder authentication, signed OEM rescue-sheet ingestion (ISO 17840), encrypted field-level storage for voluntary occupant context, and server-side token revocation.

---

## Implemented vs. Simulated Features

| Capability | Status in Prototype |
| --- | --- |
| Vehicle registration wizard with validation | **Implemented** (persisted locally) |
| Vehicle Emergency Passport (5 sections) | **Implemented** (persisted locally) |
| Configuration Delta Engine & safety warnings | **Implemented** (role-gated Admin verification) |
| Supporting document attachment | **Metadata only** (filename, size, timestamp; no file bytes uploaded) |
| Occupant Uncertainty Engine & dynamic seat map | **Implemented** (append-only observations) |
| Emergency QR code generation (opaque zero-PII token) | **Implemented** (`qrcode` library) |
| QR camera scanning + manual/demo token lookup | **Implemented** (`html5-qrcode` + graceful fallback) |
| Offline Rescue Capsule caching & sync queue | **Implemented** (real IndexedDB + `client_event_id` deduplication) |
| Service Worker app shell caching | **Implemented** (`public/sw.js`, registered in production builds) |
| Append-only Rescue Trace / Audit Log + JSON export | **Implemented** |
| Crash detection & emergency dispatch | **Simulated** (manual trigger inside `/simulate`) |
| Authentication & RBAC (Owner / Responder / Admin) | **Simulated demo sessions** (not production identity verification) |
| Network outage toggle | **Simulated toggle** (also listens to real browser `online`/`offline` events) |
| OEM rescue sheet technical coordinates | **Illustrative placeholders** (clearly labelled; unavailable fields stay `"Not available in current verified source"`) |

---

## Setup & Run Locally

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check and build for production
npm run build

# Preview production build (enables Service Worker shell caching)
npm run preview
```

Open `http://localhost:5173` in your browser.

---

## Seeded Demo Data & Hackathon Walkthrough

Two clearly labelled fictional vehicles are seeded automatically (use **Reset Demo Data** in the sidebar at any time to restore them):

1. **`KA-05-EV-9042` — ApexVolt (Demo OEM) S4 Electric SUV**
   - Pre-cached in IndexedDB for immediate offline testing.
   - 3 declared occupants (`FL`, `FR`, `RL` rear-facing child seat).
   - Active simulated incident **`INC-DEMO-2041`**: 2 located (`FL`, `FR`), **1 unaccounted for (`RL`)**.
   - Auxiliary 12V wiring delta flagged `Owner Reported`.
   - Opaque QR token: `stk_SentraEV9042DemoX7`

2. **`MH-12-DP-4418` — MetroLine (Demo OEM) CivicLine 1.5**
   - Showcases the Configuration Delta Engine: manufacturer baseline **`Petrol`** vs. owner declaration **`LPG conversion`** (`Owner Reported`, unverified) plus trunk-mounted cylinder note and `Unknown` HV battery value.
   - Active simulated incident **`INC-DEMO-1894`**: 4 declared occupants, 2 located, 2 unaccounted for.
   - Opaque QR token: `stk_SentraLPG4418DemoK3`

### Recommended 90-Second Demo Flow
1. Open **Responder View** (`/responder`) — see **`KA-05-EV-9042`** with the prominent red alert: *"1 occupant unaccounted for — reported by incident source; status not independently confirmed."*
2. Click **Test Offline** in the Responder View header (or top bar).
3. Select seat **`RL`**, add a note (e.g., *"Checked rear door — awaiting confirmation"*), and click **Located** or **Unaccounted**. The event queues locally in IndexedDB.
4. Click **Go Online** → **Synchronise Now**. The queued observation appends safely without overwriting the original incident report.
5. Open **Configuration Intel** (`/configuration`), pick **`MH-12-DP-4418`**, inspect the **Petrol → LPG conversion** warning, switch to **Admin (Demo)**, and update verification status.
6. Open **Rescue Trace** (`/audit`) to inspect every immutable event created during the walkthrough.

---

## Disclaimer

Sentra is an information-support tool. It does not replace responder training, physical assessment, manufacturer emergency response guidance, or official emergency procedures.

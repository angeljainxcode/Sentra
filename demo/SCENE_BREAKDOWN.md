# SENTRA — 120s Demo Video Scene Breakdown

| Scene | Time | Visual Source | On-Screen Callout | Core Message |
| --- | --- | --- | --- | --- |
| **1. The Problem** | `0:00–0:12` | Cinematic highway still + responder arrival still + dark question card | *"After a crash, what do responders actually know about the vehicle?"* | Responders face unknown vehicle configs, hazards, and occupant uncertainty. |
| **2. Introducing SENTRA** | `0:12–0:28` | Brand reveal → real `/` Cockpit → `/passport/veh_demo_ev_01` | `SENTRA — Vehicle Emergency Intelligence` | Every vehicle gets a digital Vehicle Emergency Passport. |
| **3. Configuration Delta Engine** | `0:28–0:48` | Real `/configuration?vehicle=veh_demo_ice_02` (`MH-12-DP-4418` Petrol → LPG) + detail modal | `VERIFIED ≠ REPORTED ≠ UNKNOWN` | Highlights owner-reported modifications against manufacturer baseline without faking verification. |
| **4. Occupant Uncertainty Engine** | `0:48–1:05` | Real `/occupants?vehicle=veh_demo_ev_01` (3 declared, 2 located, 1 unaccounted `RL`) | `1 OCCUPANT UNACCOUNTED FOR` | Never assumes unlocated occupants were absent or safe. |
| **5. Simulated Incident Activation** | `1:05–1:25` | Real `/simulate` form submission (EV highway crash, offline mode, location) | `INCIDENT CREATED · SIMULATION` | Generates unique incident ID and links frozen passport snapshot. |
| **6. Responder View** | `1:25–1:45` | Real `/responder/veh_demo_ev_01` (Three.js stage, Data Quality Score, warnings, unknown fields) | `SOURCE-BACKED RESPONDER VIEW` | High-clarity view separating verified, reported, and unknown data. |
| **7. Offline Access & Sync** | `1:45–1:55` | Real IndexedDB offline toggle → record observation → restore online → sync queue | `OFFLINE CAPSULE · APPEND-ONLY SYNC` | Cached capsule works offline; queued updates append without overwriting original reports. |
| **8. Final Brand Reveal** | `1:55–2:00` | Dark navy end card with subtle cyan glow | `SENTRA` · `SEE BEYOND THE CRASH.` · `BUILT BY TEAM HACKLABS` | Memorable close for Road Safety Hackathon 2027 — IIT Madras. |

## Honesty & Safety Notes
- All crash events, registrations (`KA-05-EV-9042`, `MH-12-DP-4418`), and emergency contacts in the video are **fictional demo / simulation data**.
- OEM rescue technical zones are clearly labelled illustrative placeholders where verified source documents are unavailable.
- Offline capability applies to profiles previously opened and cached locally in IndexedDB.

import { useState } from 'react';
import { AlertTriangle, BatteryCharging, Fuel, Info, ShieldAlert, ShieldCheck } from 'lucide-react';
import type {
  IncidentOccupant,
  OccupantSeat,
  PropulsionType,
  RescueComponent,
  VehicleModification,
} from '../../types/sentra';
import { VerificationBadge } from '../ui/Primitives';

interface CarHeroVisualProps {
  propulsion: PropulsionType;
  category?: string;
  components: RescueComponent[];
  modifications: VehicleModification[];
  seats: OccupantSeat[];
  latestStatuses: Map<string, IncidentOccupant>;
}

type HotspotKey = 'hv_fuel' | 'lpg_delta' | 'airbags' | 'cutoff' | 'occupants';

export function CarHeroVisual({
  propulsion,
  components,
  modifications,
  seats,
  latestStatuses,
}: CarHeroVisualProps) {
  const isEv = propulsion === 'Electric' || propulsion === 'Hybrid';
  const hasLpgDelta = modifications.some(
    (m) =>
      m.declared_value.toLowerCase().includes('lpg') ||
      m.declared_value.toLowerCase().includes('cng')
  );

  const hasUnaccounted = seats.some((s) => latestStatuses.get(s.seat_position)?.status === 'unaccounted');

  const [active, setActive] = useState<HotspotKey>(
    hasUnaccounted ? 'occupants' : hasLpgDelta ? 'lpg_delta' : 'hv_fuel'
  );

  const hvComp = components.find((c) => c.zone_key === 'floor_battery');
  const fuelComp = components.find((c) => c.zone_key === 'rear_fuel');
  const airbagComp = components.find((c) => c.zone_key.startsWith('airbags'));
  const cutoffComp = components.find((c) => c.zone_key === 'front_cutoff');
  const lpgMod = modifications.find(
    (m) =>
      m.declared_value.toLowerCase().includes('lpg') ||
      m.declared_value.toLowerCase().includes('cng')
  );

  const infoPanel = (() => {
    if (active === 'occupants') {
      const loc = Array.from(latestStatuses.values()).filter((e) => e.status === 'located').length;
      const unaccSeats = seats
        .filter((s) => latestStatuses.get(s.seat_position)?.status === 'unaccounted')
        .map((s) => s.seat_position);
      return {
        title: unaccSeats.length > 0 ? `Occupant Alert — Seat ${unaccSeats.join(', ')} Unaccounted For` : 'Cabin Occupants',
        body:
          unaccSeats.length > 0
            ? `${loc} reported located. Seat ${unaccSeats.join(', ')} is not yet confirmed located — never assume absent.`
            : `${loc} reported located from incident data. Confirm physically on scene.`,
        source: 'Incident Reporter (Demo) · Status not independently confirmed',
        status: unaccSeats.length > 0 ? ('incident_reported' as const) : ('responder_confirmed' as const),
        tone: unaccSeats.length > 0 ? 'red' : 'blue',
      };
    }
    if (active === 'lpg_delta' && lpgMod) {
      return {
        title: `Delta Warning: ${lpgMod.modification_type}`,
        body: `Baseline: ${lpgMod.baseline_value} → Owner declaration: ${lpgMod.declared_value}. ${lpgMod.safety_note}`,
        source: lpgMod.source,
        status: lpgMod.verification_status,
        tone: 'amber',
      };
    }
    if (active === 'airbags') {
      return {
        title: airbagComp?.label ?? 'Airbag Zones',
        body: airbagComp?.location_description ?? 'Not available in current verified source.',
        source: airbagComp?.source_document ?? 'Not available in current verified source',
        status: airbagComp?.verification_status ?? ('unknown' as const),
        tone: 'blue',
      };
    }
    if (active === 'cutoff') {
      return {
        title: cutoffComp?.label ?? 'HV Service Disconnect Loop',
        body: cutoffComp?.location_description ?? 'Not available in current verified source.',
        source: cutoffComp?.source_document ?? 'Not available in current verified source',
        status: cutoffComp?.verification_status ?? ('unknown' as const),
        tone: 'amber',
      };
    }
    const target = isEv ? hvComp : fuelComp;
    return {
      title: target?.label ?? (isEv ? 'High-Voltage Battery Pack' : 'Primary Fuel Tank'),
      body: target?.location_description ?? 'Not available in current verified source.',
      source: target?.source_document ?? 'Verified OEM source document not yet added',
      status: target?.verification_status ?? ('unknown' as const),
      tone: 'orange',
    };
  })();

  return (
    <div className="flex flex-col gap-3 h-full justify-between">
      {/* Horizontal Vehicle Cutaway Stage */}
      <div className="relative rounded-2xl border border-slate-700/70 bg-[radial-gradient(ellipse_at_50%_70%,rgba(6,182,212,0.12),rgba(8,14,27,0.98)_70%)] px-3 sm:px-5 pt-4 pb-3 overflow-hidden">
        {/* Subtle Corner Telemetry */}
        <div className="flex items-center justify-between text-[10.5px] font-mono-data mb-1">
          <span className="text-cyan-400/90 uppercase tracking-widest">
            SIDE CUTAWAY · ILLUSTRATIVE SCHEMATIC
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border font-bold ${
              isEv
                ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
            }`}
          >
            {isEv ? <BatteryCharging className="w-3 h-3" /> : <Fuel className="w-3 h-3" />}
            {propulsion.toUpperCase()}
          </span>
        </div>

        {/* Crisp Horizontal Side-Profile SVG */}
        <svg
          viewBox="0 0 720 265"
          className="w-full h-auto max-h-[260px]"
          role="img"
          aria-label="Interactive horizontal vehicle emergency cutaway schematic"
        >
          <defs>
            <linearGradient id="chassisGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E2F4D" />
              <stop offset="65%" stopColor="#101B30" />
              <stop offset="100%" stopColor="#09101E" />
            </linearGradient>
            <linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.7" />
            </linearGradient>
            <linearGradient id="groundGlow" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#06B6D4" stopOpacity="0" />
              <stop offset="50%" stopColor="#06B6D4" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#06B6D4" stopOpacity="0" />
            </linearGradient>
            <filter id="softGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Horizon / Perspective Road Grid */}
          <line x1="20" y1="226" x2="700" y2="226" stroke="url(#groundGlow)" strokeWidth="2" />
          <ellipse cx="360" cy="226" rx="295" ry="11" fill="#06B6D4" opacity="0.1" />
          <line x1="120" y1="242" x2="600" y2="242" stroke="#1E3A5F" strokeWidth="1" strokeDasharray="8 8" opacity="0.5" />

          {/* Vehicle Silhouette (EV SUV vs Sedan) */}
          {isEv ? (
            <>
              {/* SUV Body */}
              <path
                d="M72 178 C66 156, 72 134, 98 122 L192 108 L266 56 C296 42, 430 40, 520 50 C570 56, 616 74, 636 106 L652 146 C656 164, 646 184, 624 188 L596 188 C594 148, 530 148, 528 188 L224 188 C222 148, 158 148, 156 188 L98 188 C82 188, 76 184, 72 178 Z"
                fill="url(#chassisGrad)"
                stroke="#38BDF8"
                strokeWidth="2.2"
              />
              {/* SUV Cabin Windows */}
              <path
                d="M214 108 L274 64 C306 54, 424 52, 502 60 C544 64, 578 78, 594 108 Z"
                fill="url(#glassGrad)"
                stroke="#38BDF8"
                strokeWidth="1.2"
                strokeOpacity="0.65"
              />
            </>
          ) : (
            <>
              {/* Sedan Body */}
              <path
                d="M66 178 C62 156, 72 134, 102 124 L208 114 L290 62 C330 48, 444 48, 498 62 L572 114 L636 122 C652 128, 656 154, 650 176 C644 186, 632 188, 620 188 L592 188 C590 148, 526 148, 524 188 L222 188 C220 148, 156 148, 154 188 L96 188 C80 188, 70 184, 66 178 Z"
                fill="url(#chassisGrad)"
                stroke="#60A5FA"
                strokeWidth="2.2"
              />
              {/* Sedan Cabin Windows */}
              <path
                d="M226 112 L298 68 C334 58, 438 58, 488 68 L552 112 Z"
                fill="url(#glassGrad)"
                stroke="#60A5FA"
                strokeWidth="1.2"
                strokeOpacity="0.65"
              />
            </>
          )}

          {/* Subtle Door Pillar & Seam Lines */}
          <line x1="382" y1="54" x2="386" y2="184" stroke="#334155" strokeWidth="2" />
          <line x1="214" y1="112" x2="220" y2="152" stroke="#334155" strokeWidth="1.4" />
          <line x1="518" y1="110" x2="514" y2="182" stroke="#334155" strokeWidth="1.4" />

          {/* Headlight & Taillight Accents */}
          <path d="M74 138 L108 134 L104 146 L72 148 Z" fill="#38BDF8" filter="url(#softGlow)" />
          <path d="M626 124 L650 132 L648 144 L622 138 Z" fill="#EF4444" filter="url(#softGlow)" />

          {/* Wheels */}
          {[190, 560].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="192" r="34" fill="#060A13" stroke="#334155" strokeWidth="3" />
              <circle cx={cx} cy="192" r="20" fill="#111C30" stroke="#475569" strokeWidth="1.8" />
              <circle cx={cx} cy="192" r="6" fill="#38BDF8" opacity="0.7" />
              <line x1={cx - 16} y1="192" x2={cx + 16} y2="192" stroke="#334155" strokeWidth="1.5" />
              <line x1={cx} y1="176" x2={cx} y2="208" stroke="#334155" strokeWidth="1.5" />
            </g>
          ))}

          {/* ── HOTSPOT 1: Underfloor HV Battery (EV) or Fuel Tank (ICE) ── */}
          {isEv ? (
            <g className="cursor-pointer" onClick={() => setActive('hv_fuel')}>
              <rect
                x="236"
                y="156"
                width="274"
                height="26"
                rx="6"
                fill="#F97316"
                fillOpacity={active === 'hv_fuel' ? 0.45 : 0.25}
                stroke={active === 'hv_fuel' ? '#FDBA74' : '#EA580C'}
                strokeWidth={active === 'hv_fuel' ? 2.6 : 1.8}
                strokeDasharray="8 4"
              />
              {/* Battery cell bars */}
              {[256, 290, 324, 358, 392, 426, 460].map((x) => (
                <rect key={x} x={x} y="162" width="22" height="14" rx="2" fill="#FB923C" opacity="0.55" />
              ))}
              <text x="373" y="148" textAnchor="middle" fill="#FED7AA" className="text-[10px] font-bold tracking-wider">
                HV BATTERY PACK (ILLUSTRATIVE)
              </text>
            </g>
          ) : (
            <g className="cursor-pointer" onClick={() => setActive('hv_fuel')}>
              <rect
                x="410"
                y="154"
                width="98"
                height="28"
                rx="6"
                fill="#EF4444"
                fillOpacity={active === 'hv_fuel' ? 0.45 : 0.25}
                stroke={active === 'hv_fuel' ? '#FCA5A5' : '#DC2626'}
                strokeWidth="2"
              />
              <text x="459" y="172" textAnchor="middle" fill="#FECACA" className="text-[9.5px] font-bold">
                PETROL TANK
              </text>
            </g>
          )}

          {/* ── HOTSPOT 2: Owner-Reported LPG / CNG Cylinder in Trunk ── */}
          {hasLpgDelta && (
            <g className="cursor-pointer" onClick={() => setActive('lpg_delta')}>
              <rect
                x="538"
                y="112"
                width="74"
                height="34"
                rx="16"
                fill="#F59E0B"
                fillOpacity={active === 'lpg_delta' ? 0.55 : 0.3}
                stroke={active === 'lpg_delta' ? '#FDE68A' : '#D97706'}
                strokeWidth="2.4"
                strokeDasharray="6 3"
              />
              <text x="575" y="128" textAnchor="middle" fill="#FEF3C7" className="text-[9px] font-extrabold">
                LPG/CNG?
              </text>
              <text x="575" y="139" textAnchor="middle" fill="#FDE68A" className="text-[7px] font-semibold">
                UNVERIFIED
              </text>
              <circle cx="575" cy="96" r="10" fill="#F59E0B" opacity="0.25">
                <animate attributeName="r" values="8;14;8" dur="2s" repeatCount="indefinite" />
              </circle>
              <text x="575" y="100" textAnchor="middle" fill="#FCD34D" className="text-[11px] font-bold">
                !
              </text>
            </g>
          )}

          {/* ── HOTSPOT 3: Front HV Cutoff Loop (EV) ── */}
          {isEv && (
            <g className="cursor-pointer" onClick={() => setActive('cutoff')}>
              <rect
                x="118"
                y="124"
                width="54"
                height="22"
                rx="5"
                fill="#F59E0B"
                fillOpacity={active === 'cutoff' ? 0.5 : 0.25}
                stroke={active === 'cutoff' ? '#FDE68A' : '#D97706'}
                strokeWidth="1.8"
              />
              <text x="145" y="138" textAnchor="middle" fill="#FEF3C7" className="text-[8px] font-bold">
                CUT-OFF?
              </text>
            </g>
          )}

          {/* ── HOTSPOT 4: Airbag Zones ── */}
          <g className="cursor-pointer" onClick={() => setActive('airbags')}>
            <circle
              cx="260"
              cy="98"
              r={active === 'airbags' ? 14 : 11}
              fill="#3B82F6"
              fillOpacity="0.4"
              stroke="#93C5FD"
              strokeWidth="2"
            />
            <text x="260" y="101" textAnchor="middle" fill="#DBEAFE" className="text-[8px] font-bold">
              AB
            </text>
            {/* Curtain Airbag strip */}
            <rect
              x="298"
              y="62"
              width="170"
              height="9"
              rx="4.5"
              fill="#3B82F6"
              fillOpacity={active === 'airbags' ? 0.65 : 0.3}
              stroke="#60A5FA"
              strokeWidth="1"
            />
          </g>

          {/* ── HOTSPOT 5: Occupants inside Cabin ── */}
          <g className="cursor-pointer" onClick={() => setActive('occupants')}>
            {/* Front row figure */}
            <circle cx="322" cy="96" r="10" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.8" />
            <text x="322" y="100" textAnchor="middle" fill="#FFFFFF" className="text-[8px] font-bold">
              F
            </text>
            {/* Rear row figure — pulsing red if unaccounted! */}
            {hasUnaccounted ? (
              <g>
                <circle cx="446" cy="96" r="16" fill="#EF4444" opacity="0.28">
                  <animate attributeName="r" values="12;21;12" dur="1.8s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.45;0.1;0.45" dur="1.8s" repeatCount="indefinite" />
                </circle>
                <circle cx="446" cy="96" r="12" fill="#DC2626" stroke="#FCA5A5" strokeWidth="2.2" />
                <text x="446" y="100" textAnchor="middle" fill="#FFFFFF" className="text-[9px] font-extrabold">
                  R!
                </text>
              </g>
            ) : (
              <g>
                <circle cx="446" cy="96" r="10" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.8" />
                <text x="446" y="100" textAnchor="middle" fill="#FFFFFF" className="text-[8px] font-bold">
                  R
                </text>
              </g>
            )}
          </g>

          {/* Front indicator arrow */}
          <text x="68" y="114" fill="#64748B" className="text-[8.5px] font-mono-data">
            ◀ FRONT
          </text>
        </svg>

        {/* Interactive Hotspot Selector Pills */}
        <div className="flex flex-wrap gap-1.5 justify-center pt-1">
          <button
            type="button"
            onClick={() => setActive('occupants')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
              active === 'occupants'
                ? hasUnaccounted
                  ? 'bg-red-600 text-white border-red-400'
                  : 'bg-blue-600 text-white border-blue-400'
                : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:border-slate-500'
            }`}
          >
            <ShieldAlert className="w-3 h-3" /> Occupants
          </button>

          <button
            type="button"
            onClick={() => setActive('hv_fuel')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
              active === 'hv_fuel'
                ? 'bg-orange-600 text-white border-orange-400'
                : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:border-slate-500'
            }`}
          >
            {isEv ? <BatteryCharging className="w-3 h-3" /> : <Fuel className="w-3 h-3" />}
            {isEv ? 'HV Battery' : 'Fuel Tank'}
          </button>

          {hasLpgDelta && (
            <button
              type="button"
              onClick={() => setActive('lpg_delta')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                active === 'lpg_delta'
                  ? 'bg-amber-500 text-slate-950 border-amber-300'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/40 hover:bg-amber-500/25'
              }`}
            >
              <AlertTriangle className="w-3 h-3" /> LPG Delta
            </button>
          )}

          {isEv && (
            <button
              type="button"
              onClick={() => setActive('cutoff')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                active === 'cutoff'
                  ? 'bg-amber-500 text-slate-950 border-amber-300'
                  : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              <Info className="w-3 h-3" /> HV Cut-Off
            </button>
          )}

          <button
            type="button"
            onClick={() => setActive('airbags')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
              active === 'airbags'
                ? 'bg-blue-600 text-white border-blue-400'
                : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:border-slate-500'
            }`}
          >
            <ShieldCheck className="w-3 h-3" /> Airbags
          </button>
        </div>
      </div>

      {/* Selected Zone Provenance Readout */}
      <div
        className={`rounded-2xl border px-4 py-3 text-xs flex flex-col gap-1.5 ${
          infoPanel.tone === 'red'
            ? 'bg-red-950/45 border-red-500/50 text-red-100'
            : infoPanel.tone === 'amber'
              ? 'bg-amber-950/35 border-amber-500/45 text-amber-100'
              : 'bg-slate-900/80 border-slate-700/80 text-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-white">{infoPanel.title}</span>
          <VerificationBadge status={infoPanel.status} dark short />
        </div>
        <p className="text-[11.5px] leading-relaxed opacity-90">{infoPanel.body}</p>
        <p className="text-[10.5px] text-slate-400">
          <strong className="text-slate-300">Source:</strong> {infoPanel.source}
        </p>
      </div>
    </div>
  );
}

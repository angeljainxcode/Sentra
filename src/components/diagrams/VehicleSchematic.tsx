import { useState } from 'react';
import type { PropulsionType, RescueComponent, VehicleModification } from '../../types/sentra';
import { VerificationBadge } from '../ui/Primitives';
import { AlertTriangle, Info } from 'lucide-react';

interface VehicleSchematicProps {
  propulsion: PropulsionType;
  components: RescueComponent[];
  modifications?: VehicleModification[];
  dark?: boolean;
  compact?: boolean;
}

export function VehicleSchematic({
  propulsion,
  components,
  modifications = [],
  dark = false,
  compact = false,
}: VehicleSchematicProps) {
  const [selectedId, setSelectedId] = useState<string | null>(components[0]?.id ?? null);

  const isEv = propulsion === 'Electric' || propulsion === 'Hybrid';
  const hasLpgDelta = modifications.some(
    (m) =>
      m.declared_value.toLowerCase().includes('lpg') ||
      m.declared_value.toLowerCase().includes('cng')
  );

  const selected = components.find((c) => c.id === selectedId) ?? components[0] ?? null;

  const hasComponent = (zoneKey: string) => components.find((c) => c.zone_key === zoneKey);

  const hvComp = hasComponent('floor_battery');
  const fuelComp = hasComponent('rear_fuel');
  const airbagComp = hasComponent('airbags_front_side') ?? hasComponent('airbags_front');
  const cutoffComp = hasComponent('front_cutoff');
  const pretensionerComp = hasComponent('pretensioners');
  const pillarComp = hasComponent('pillars');

  const bodyFill = dark ? '#0F1B33' : '#F1F5F9';
  const bodyStroke = dark ? '#38BDF8' : '#334155';
  const cabinFill = dark ? '#162442' : '#E2E8F0';

  const pickColor = (comp: RescueComponent | undefined, base: string) => {
    if (!comp) return '#94A3B8';
    if (comp.id === selected?.id) return '#06B6D4';
    return base;
  };

  return (
    <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'}`}>
      <div
        className={`${compact ? '' : 'lg:col-span-7'} rounded-lg border p-4 flex flex-col items-center justify-center relative ${
          dark
            ? 'bg-[#091122] border-slate-700/80 grid-bg-dark'
            : 'bg-slate-50 border-slate-200 grid-bg-light'
        }`}
      >
        <div className="w-full flex items-center justify-between mb-2">
          <span
            className={`text-[10px] font-mono-data uppercase tracking-wider ${
              dark ? 'text-cyan-400/90' : 'text-slate-500'
            }`}
          >
            TOP-DOWN TECHNICAL SCHEMATIC · ILLUSTRATIVE
          </span>
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
              isEv
                ? dark
                  ? 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300'
                  : 'border-cyan-300 bg-cyan-50 text-cyan-800'
                : dark
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                  : 'border-slate-300 bg-white text-slate-700'
            }`}
          >
            {propulsion.toUpperCase()}
          </span>
        </div>

        <svg
          viewBox="0 0 280 420"
          className={`w-full ${compact ? 'max-w-[230px]' : 'max-w-[260px]'} h-auto`}
          role="img"
          aria-label="Interactive top-down vehicle safety zone schematic"
        >
          {/* Wheels */}
          <rect x="42" y="72" width="18" height="58" rx="6" fill={dark ? '#020617' : '#334155'} />
          <rect x="220" y="72" width="18" height="58" rx="6" fill={dark ? '#020617' : '#334155'} />
          <rect x="42" y="290" width="18" height="58" rx="6" fill={dark ? '#020617' : '#334155'} />
          <rect x="220" y="290" width="18" height="58" rx="6" fill={dark ? '#020617' : '#334155'} />

          {/* Vehicle Chassis */}
          <path
            d="M84 30 C110 18, 170 18, 196 30 C216 40, 224 64, 224 94 L224 336 C224 370, 210 392, 188 398 C164 404, 116 404, 92 398 C70 392, 56 370, 56 336 L56 94 C56 64, 64 40, 84 30 Z"
            fill={bodyFill}
            stroke={bodyStroke}
            strokeWidth="2"
          />

          {/* Windshield / Cabin */}
          <path
            d="M80 128 C108 112, 172 112, 200 128 L206 286 C184 300, 96 300, 74 286 Z"
            fill={cabinFill}
            stroke={dark ? '#263659' : '#94A3B8'}
            strokeWidth="1.5"
          />

          {/* Front glass */}
          <path
            d="M86 132 C112 118, 168 118, 194 132 L188 158 C160 148, 120 148, 92 158 Z"
            fill={dark ? '#0B162C' : '#CBD5E1'}
          />
          {/* Rear glass */}
          <path
            d="M90 278 L190 278 L184 304 C156 312, 124 312, 96 304 Z"
            fill={dark ? '#0B162C' : '#CBD5E1'}
          />

          {/* Underfloor HV Battery Zone (EV/Hybrid) */}
          {isEv && hvComp && (
            <g
              className="cursor-pointer transition-opacity hover:opacity-90"
              onClick={() => setSelectedId(hvComp.id)}
            >
              <rect
                x="84"
                y="168"
                width="112"
                height="112"
                rx="8"
                fill={pickColor(hvComp, '#F97316')}
                fillOpacity={selected?.id === hvComp.id ? 0.35 : 0.22}
                stroke={pickColor(hvComp, '#EA580C')}
                strokeWidth="2"
                strokeDasharray="6 3"
              />
              <text
                x="140"
                y="220"
                textAnchor="middle"
                className="text-[10px] font-bold"
                fill={dark ? '#FED7AA' : '#9A3412'}
              >
                HV BATTERY
              </text>
              <text
                x="140"
                y="234"
                textAnchor="middle"
                className="text-[8px] font-mono-data"
                fill={dark ? '#FED7AA' : '#9A3412'}
              >
                (ILLUSTRATIVE)
              </text>
            </g>
          )}

          {/* Rear Fuel Tank Zone (ICE) */}
          {!isEv && fuelComp && (
            <g
              className="cursor-pointer transition-opacity hover:opacity-90"
              onClick={() => setSelectedId(fuelComp.id)}
            >
              <rect
                x="92"
                y="260"
                width="96"
                height="36"
                rx="6"
                fill={pickColor(fuelComp, '#EF4444')}
                fillOpacity={selected?.id === fuelComp.id ? 0.35 : 0.2}
                stroke={pickColor(fuelComp, '#DC2626')}
                strokeWidth="2"
              />
              <text
                x="140"
                y="282"
                textAnchor="middle"
                className="text-[9px] font-bold"
                fill={dark ? '#FECACA' : '#991B1B'}
              >
                FUEL TANK (REF)
              </text>
            </g>
          )}

          {/* Owner-reported LPG / CNG Trunk Cylinder Warning */}
          {hasLpgDelta && (
            <g>
              <rect
                x="92"
                y="324"
                width="96"
                height="44"
                rx="18"
                fill="#F59E0B"
                fillOpacity="0.28"
                stroke="#D97706"
                strokeWidth="2"
                strokeDasharray="5 3"
              />
              <text
                x="140"
                y="344"
                textAnchor="middle"
                className="text-[9px] font-bold"
                fill={dark ? '#FDE68A' : '#78350F'}
              >
                DECLARED LPG/CNG
              </text>
              <text
                x="140"
                y="356"
                textAnchor="middle"
                className="text-[7.5px] font-semibold"
                fill={dark ? '#FDE68A' : '#92400E'}
              >
                UNVERIFIED DELTA
              </text>
            </g>
          )}

          {/* Front HV Service Disconnect Loop */}
          {cutoffComp && (
            <g
              className="cursor-pointer"
              onClick={() => setSelectedId(cutoffComp.id)}
            >
              <rect
                x="108"
                y="56"
                width="64"
                height="26"
                rx="5"
                fill={pickColor(cutoffComp, '#F59E0B')}
                fillOpacity="0.3"
                stroke={pickColor(cutoffComp, '#D97706')}
                strokeWidth="1.75"
              />
              <text
                x="140"
                y="72"
                textAnchor="middle"
                className="text-[8px] font-bold"
                fill={dark ? '#FEF3C7' : '#78350F'}
              >
                HV CUT-OFF?
              </text>
            </g>
          )}

          {/* Airbag zones */}
          {airbagComp && (
            <g
              className="cursor-pointer"
              onClick={() => setSelectedId(airbagComp.id)}
            >
              <circle
                cx="108"
                cy="148"
                r="11"
                fill={pickColor(airbagComp, '#3B82F6')}
                fillOpacity="0.3"
                stroke={pickColor(airbagComp, '#2563EB')}
                strokeWidth="1.75"
              />
              <text x="108" y="151" textAnchor="middle" className="text-[7px] font-bold" fill={dark ? '#DBEAFE' : '#1E3A8A'}>
                AB
              </text>
              <circle
                cx="172"
                cy="148"
                r="11"
                fill={pickColor(airbagComp, '#3B82F6')}
                fillOpacity="0.3"
                stroke={pickColor(airbagComp, '#2563EB')}
                strokeWidth="1.75"
              />
              <text x="172" y="151" textAnchor="middle" className="text-[7px] font-bold" fill={dark ? '#DBEAFE' : '#1E3A8A'}>
                AB
              </text>
              {/* Side curtain bars */}
              <rect
                x="63"
                y="156"
                width="8"
                height="112"
                rx="4"
                fill={pickColor(airbagComp, '#3B82F6')}
                fillOpacity="0.35"
                stroke={pickColor(airbagComp, '#2563EB')}
                strokeWidth="1.2"
              />
              <rect
                x="209"
                y="156"
                width="8"
                height="112"
                rx="4"
                fill={pickColor(airbagComp, '#3B82F6')}
                fillOpacity="0.35"
                stroke={pickColor(airbagComp, '#2563EB')}
                strokeWidth="1.2"
              />
            </g>
          )}

          {/* Pretensioners */}
          {pretensionerComp && (
            <g className="cursor-pointer" onClick={() => setSelectedId(pretensionerComp.id)}>
              <rect
                x="66"
                y="206"
                width="14"
                height="18"
                rx="3"
                fill={pickColor(pretensionerComp, '#64748B')}
                fillOpacity="0.45"
                stroke={pickColor(pretensionerComp, '#475569')}
                strokeWidth="1.4"
              />
              <rect
                x="200"
                y="206"
                width="14"
                height="18"
                rx="3"
                fill={pickColor(pretensionerComp, '#64748B')}
                fillOpacity="0.45"
                stroke={pickColor(pretensionerComp, '#475569')}
                strokeWidth="1.4"
              />
              <text x="73" y="218" textAnchor="middle" className="text-[6.5px] font-bold" fill="#FFFFFF">
                PT
              </text>
              <text x="207" y="218" textAnchor="middle" className="text-[6.5px] font-bold" fill="#FFFFFF">
                PT
              </text>
            </g>
          )}

          {/* Pillar reinforcement */}
          {pillarComp && (
            <g className="cursor-pointer" onClick={() => setSelectedId(pillarComp.id)}>
              <line
                x1="74"
                y1="128"
                x2="66"
                y2="160"
                stroke={pickColor(pillarComp, '#64748B')}
                strokeWidth="5"
                strokeLinecap="round"
              />
              <line
                x1="206"
                y1="128"
                x2="214"
                y2="160"
                stroke={pickColor(pillarComp, '#64748B')}
                strokeWidth="5"
                strokeLinecap="round"
              />
            </g>
          )}

          <text
            x="140"
            y="14"
            textAnchor="middle"
            className="text-[8px] font-mono-data uppercase"
            fill={dark ? '#94A3B8' : '#64748B'}
          >
            ▲ FRONT
          </text>
        </svg>

        <div className="flex flex-wrap justify-center gap-3 mt-2 text-[10px]">
          <span className={`inline-flex items-center gap-1 ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-500/70" /> Airbags (AB)
          </span>
          <span className={`inline-flex items-center gap-1 ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
            <span className="w-2.5 h-2.5 rounded-sm bg-orange-500/70" /> HV / Fuel Ref
          </span>
          <span className={`inline-flex items-center gap-1 ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-500/70" /> Pretensioner / Pillar
          </span>
          {hasLpgDelta && (
            <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" /> Unverified LPG/CNG
            </span>
          )}
        </div>
      </div>

      <div className={`${compact ? '' : 'lg:col-span-5'} flex flex-col gap-2`}>
        <p className={`text-[11px] font-semibold uppercase tracking-wider ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
          Select component zone to inspect source
        </p>

        {components.map((comp) => {
          const active = selected?.id === comp.id;
          return (
            <button
              key={comp.id}
              type="button"
              onClick={() => setSelectedId(comp.id)}
              className={`w-full text-left p-3 rounded-lg border transition ${
                dark
                  ? active
                    ? 'bg-cyan-950/50 border-cyan-500/70 text-white'
                    : 'bg-slate-900/60 border-slate-700/80 text-slate-200 hover:border-slate-500'
                  : active
                    ? 'bg-blue-50/60 border-blue-400 text-slate-900'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-bold leading-tight">{comp.label}</span>
                <VerificationBadge status={comp.verification_status} dark={dark} short />
              </div>
              {active && (
                <div className={`mt-2 pt-2 border-t text-[11px] space-y-1.5 ${dark ? 'border-slate-700/80 text-slate-300' : 'border-slate-200 text-slate-600'}`}>
                  <p className="leading-relaxed">{comp.location_description}</p>
                  <p className="flex items-start gap-1.5 text-[10.5px]">
                    {comp.is_illustrative ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                    ) : (
                      <Info className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                    )}
                    <span>
                      <strong>Source:</strong> {comp.source_document}
                    </span>
                  </p>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

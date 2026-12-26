import type { EmergencyTypeId } from '../../data/firstAidProtocols';

interface StepDoodleProps {
  protocolId: EmergencyTypeId;
  stepIndex: number;
}

/**
 * Clean, friendly, high-contrast SVG line-art doodles for fast visual comprehension under stress.
 * Matches Sentra's dark automotive aesthetic with theme-aware cyan/red/amber strokes.
 */
export function FirstAidStepDoodle({ protocolId, stepIndex }: StepDoodleProps) {
  const stroke = '#E2E8F0';
  const accent = '#22D3EE';
  const danger = '#F87171';
  const warn = '#FBBF24';
  const ok = '#34D399';

  const pick = () => {
    const key = `${protocolId}_${stepIndex}`;
    switch (key) {
      // ── BLEEDING ──
      case 'bleeding_0':
      case 'unconscious_1':
      case 'cpr_0':
      case 'head_neck_0':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <rect x="26" y="6" width="28" height="44" rx="5" stroke={stroke} strokeWidth="2.2" />
            <text x="40" y="29" textAnchor="middle" fill={danger} fontSize="11" fontWeight="900" fontFamily="monospace">
              112
            </text>
            <circle cx="40" cy="43" r="2.2" fill={stroke} />
            <path d="M18 18 C13 24, 13 32, 18 38" stroke={danger} strokeWidth="2" strokeLinecap="round" />
            <path d="M62 18 C67 24, 67 32, 62 38" stroke={danger} strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case 'bleeding_1':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <path d="M26 44 V24 C26 20 30 20 30 24 V30 M30 22 V16 C30 12 35 12 35 16 V28 M35 15 V12 C35 8 40 8 40 12 V28 M40 15 V14 C40 10 45 10 45 14 V30 M45 24 V20 C45 17 50 17 50 20 V36 C50 44 45 48 38 48 H32 C28 48 26 46 26 44 Z" stroke={accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="57" cy="18" r="8" stroke={ok} strokeWidth="2" />
            <path d="M53.5 18 L56 20.5 L61 15.5" stroke={ok} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      case 'bleeding_2':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <path d="M12 42 H68" stroke={stroke} strokeWidth="4" strokeLinecap="round" opacity="0.4" />
            <rect x="24" y="32" width="32" height="10" rx="3" fill={danger} fillOpacity="0.35" stroke={danger} strokeWidth="2" />
            <path d="M40 8 V26 M33 20 L40 27 L47 20" stroke={accent} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      case 'bleeding_3':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <circle cx="38" cy="28" r="18" stroke={stroke} strokeWidth="2.2" />
            <path d="M38 16 V28 L46 33" stroke={warn} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <text x="64" y="31" textAnchor="middle" fill={warn} fontSize="8" fontWeight="800">15m</text>
          </svg>
        );
      case 'bleeding_4':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <rect x="22" y="34" width="36" height="10" rx="3" fill={danger} fillOpacity="0.45" stroke={danger} strokeWidth="2" />
            <rect x="22" y="21" width="36" height="10" rx="3" fill={ok} fillOpacity="0.25" stroke={ok} strokeWidth="2" />
            <path d="M40 6 V17 M35 13 L40 18 L45 13" stroke={ok} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      case 'bleeding_5':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <rect x="14" y="22" width="52" height="14" rx="7" stroke={stroke} strokeWidth="2.2" />
            <path d="M30 22 L38 36 M40 22 L48 36 M50 22 L56 32" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="23" cy="29" r="3" fill={ok} />
          </svg>
        );

      // ── UNCONSCIOUS ──
      case 'unconscious_0':
      case 'ev_fire_0':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <path d="M40 9 L66 47 H14 Z" stroke={warn} strokeWidth="2.2" strokeLinejoin="round" fill={warn} fillOpacity="0.15" />
            <line x1="40" y1="22" x2="40" y2="34" stroke={warn} strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="40" cy="40" r="2" fill={warn} />
          </svg>
        );
      case 'unconscious_2':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <circle cx="34" cy="20" r="8" stroke={stroke} strokeWidth="2.2" />
            <path d="M22 46 C22 34 46 34 46 46" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M50 18 L58 14 M51 24 L61 24 M50 30 L58 34" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          </svg>
        );
      case 'unconscious_3':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <path d="M12 36 Q26 16 40 36 T68 36" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="40" cy="20" r="5" stroke={stroke} strokeWidth="2" />
            <text x="40" y="50" textAnchor="middle" fill={stroke} fontSize="8" fontWeight="700">10 sec</text>
          </svg>
        );
      case 'unconscious_4':
      case 'fracture_0':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <circle cx="40" cy="18" r="7" stroke={ok} strokeWidth="2.2" />
            <path d="M26 44 C26 32 54 32 54 44" stroke={ok} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="40" cy="28" r="22" stroke={ok} strokeWidth="1.5" strokeDasharray="4 4" opacity="0.6" />
          </svg>
        );
      case 'unconscious_5':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <path d="M14 30 H28 L34 14 L42 44 L49 22 L54 30 H66" stroke={danger} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );

      // ── CPR ──
      case 'cpr_1':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <line x1="10" y1="42" x2="70" y2="42" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="20" cy="31" r="6" stroke={accent} strokeWidth="2" />
            <rect x="28" y="29" width="24" height="8" rx="4" stroke={accent} strokeWidth="2" />
            <line x1="52" y1="33" x2="66" y2="33" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        );
      case 'cpr_2':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <ellipse cx="40" cy="38" rx="22" ry="10" stroke={stroke} strokeWidth="2" opacity="0.5" />
            <circle cx="40" cy="38" r="6" fill={danger} fillOpacity="0.4" stroke={danger} strokeWidth="2" />
            <path d="M32 14 H48 V26 C48 30 32 30 32 26 Z" stroke={accent} strokeWidth="2" fill={accent} fillOpacity="0.2" />
          </svg>
        );
      case 'cpr_3':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <path d="M40 6 V32 M32 24 L40 33 L48 24" stroke={danger} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="18" y1="40" x2="62" y2="40" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
            <text x="40" y="52" textAnchor="middle" fill={warn} fontSize="8.5" fontWeight="900">110/MIN</text>
          </svg>
        );
      case 'cpr_4':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <path d="M28 42 V16 M21 23 L28 15 L35 23" stroke={ok} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M52 14 V40 M45 33 L52 41 L59 33" stroke={danger} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      case 'cpr_5':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <rect x="20" y="10" width="40" height="36" rx="6" stroke={warn} strokeWidth="2.2" fill={warn} fillOpacity="0.12" />
            <path d="M43 16 L31 30 H40 L37 40 L49 26 H40 Z" fill={warn} />
          </svg>
        );

      // ── FRACTURE ──
      case 'fracture_1':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <path d="M18 32 L40 24 L62 34" stroke={warn} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M36 16 L40 24 L45 17" stroke={danger} strokeWidth="2" strokeLinecap="round" />
            <circle cx="40" cy="24" r="14" stroke={warn} strokeWidth="1.5" strokeDasharray="3 3" />
          </svg>
        );
      case 'fracture_2':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <rect x="18" y="34" width="44" height="12" rx="6" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="2" />
            <path d="M22 28 H58" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
          </svg>
        );
      case 'fracture_3':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <rect x="22" y="18" width="36" height="20" rx="5" stroke={ok} strokeWidth="2" strokeDasharray="5 3" />
            <circle cx="40" cy="28" r="5" stroke={danger} strokeWidth="2" />
          </svg>
        );

      // ── BURNS ──
      case 'burns_0':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <path d="M28 40 C20 30 24 18 32 12 C31 20 36 22 36 28 C39 24 41 20 40 16 C48 24 48 34 40 42 Z" stroke={danger} strokeWidth="2" fill={danger} fillOpacity="0.2" />
            <path d="M50 28 H68 M62 22 L68 28 L62 34" stroke={ok} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
      case 'burns_1':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <path d="M40 8 C34 18 30 24 30 29 C30 35 34.5 39 40 39 C45.5 39 50 35 50 29 C50 24 46 18 40 8 Z" fill={accent} fillOpacity="0.3" stroke={accent} strokeWidth="2.2" />
            <text x="40" y="51" textAnchor="middle" fill={accent} fontSize="8" fontWeight="800">20 MIN</text>
          </svg>
        );
      case 'burns_2':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <circle cx="40" cy="28" r="14" stroke={stroke} strokeWidth="2" strokeDasharray="4 4" />
            <line x1="28" y1="40" x2="52" y2="16" stroke={warn} strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        );
      case 'burns_3':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <rect x="20" y="18" width="40" height="20" rx="8" fill={ok} fillOpacity="0.2" stroke={ok} strokeWidth="2.2" />
            <path d="M32 28 H48" stroke={ok} strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        );

      // ── HEAD / NECK / VEHICLE HAZARD ──
      case 'head_neck_1':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <circle cx="40" cy="20" r="9" stroke={stroke} strokeWidth="2.2" />
            <rect x="31" y="30" width="18" height="7" rx="3" stroke={warn} strokeWidth="2" fill={warn} fillOpacity="0.25" />
            <line x1="24" y1="12" x2="24" y2="42" stroke={accent} strokeWidth="2" strokeDasharray="3 3" />
            <line x1="56" y1="12" x2="56" y2="42" stroke={accent} strokeWidth="2" strokeDasharray="3 3" />
          </svg>
        );
      case 'head_neck_2':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <path d="M16 24 H48 M42 18 L49 24 L42 30" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M22 36 H58 M52 30 L59 36 L52 42" stroke={ok} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="64" cy="14" r="6" fill={danger} fillOpacity="0.4" stroke={danger} strokeWidth="1.5" />
          </svg>
        );
      case 'head_neck_3':
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <path d="M16 30 H64" stroke={warn} strokeWidth="4" strokeLinecap="round" />
            <circle cx="40" cy="28" r="18" stroke={danger} strokeWidth="2.6" />
            <line x1="27" y1="41" x2="53" y2="15" stroke={danger} strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        );
      case 'head_neck_4':
      default:
        return (
          <svg viewBox="0 0 80 56" className="w-full h-14" fill="none">
            <path d="M40 8 L58 16 V28 C58 39 50 46 40 50 C30 46 22 39 22 28 V16 Z" stroke={accent} strokeWidth="2.2" fill={accent} fillOpacity="0.16" />
            <path d="M32 28 L38 34 L49 22" stroke={ok} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        );
    }
  };

  return (
    <div className="w-full flex items-center justify-center rounded-lg bg-[#050C1C]/90 border border-slate-700/70 py-1.5">
      {pick()}
    </div>
  );
}

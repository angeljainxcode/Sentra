import type { IncidentOccupant, OccupantSeat } from '../../types/sentra';
import { getOccupantStatusMeta } from '../../utils/sentraUtils';
import { Baby, CheckCircle2, HelpCircle, ShieldAlert, Accessibility } from 'lucide-react';

interface OccupantSeatMapProps {
  seats: OccupantSeat[];
  selectedSeatPosition?: string | null;
  onSelectSeat?: (seatPosition: string) => void;
  latestStatuses?: Map<string, IncidentOccupant>;
  hidePersonalLabels?: boolean;
  mode?: 'owner' | 'responder';
  dark?: boolean;
}

export function OccupantSeatMap({
  seats,
  selectedSeatPosition,
  onSelectSeat,
  latestStatuses,
  hidePersonalLabels = false,
  mode = 'owner',
  dark = false,
}: OccupantSeatMapProps) {
  const rows = Array.from(new Set(seats.map((s) => s.row))).sort((a, b) => a - b);

  return (
    <div
      className={`relative rounded-2xl border p-4 sm:p-5 overflow-hidden ${
        dark
          ? 'bg-[#060E20] border-blue-500/40 shadow-[0_0_32px_rgba(56,189,248,0.12)]'
          : 'bg-slate-50 border-slate-200'
      }`}
    >
      {/* Subtle radial glow behind cabin */}
      {dark && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,color-mix(in_srgb,var(--sentra-accent)_16%,transparent),transparent_70%)]"
        />
      )}

      <div className="relative z-10 flex items-center justify-between mb-3">
        <span
          className={`text-[11px] font-mono-data uppercase tracking-widest font-semibold ${
            dark ? 'text-cyan-300' : 'text-slate-500'
          }`}
        >
          ▲ Front · {seats.length}-Seat Cabin Blueprint
        </span>
        <span className={`text-[11px] font-medium ${dark ? 'text-slate-200' : 'text-slate-500'}`}>
          {mode === 'responder' ? 'Tap seat to update' : 'Tap seat to edit'}
        </span>
      </div>

      {/* Sleek Sculpted Vehicle Chassis Outline */}
      <div className="relative z-10 mx-auto max-w-lg">
        {/* Headlight glow bar */}
        {dark && (
          <div className="flex justify-between px-12 -mb-1">
            <span className="h-1.5 w-16 rounded-full bg-cyan-300 shadow-[0_0_14px_rgba(56,189,248,0.9)]" />
            <span className="h-1.5 w-16 rounded-full bg-cyan-300 shadow-[0_0_14px_rgba(56,189,248,0.9)]" />
          </div>
        )}

        <div
          className={`rounded-[2.6rem] border-2 px-5 sm:px-7 py-5 space-y-4 transition ${
            dark
              ? 'border-cyan-400/50 bg-[linear-gradient(180deg,rgba(14,32,66,0.88),rgba(6,14,32,0.96))] shadow-[inset_0_0_40px_rgba(56,189,248,0.1)]'
              : 'border-slate-300 bg-white'
          }`}
        >
          {/* Curved Windshield Arc */}
          <div
            className={`h-3.5 rounded-b-3xl rounded-t-md mx-6 border ${
              dark
                ? 'bg-cyan-400/15 border-cyan-400/40'
                : 'bg-slate-200 border-slate-300'
            }`}
            aria-hidden="true"
          />

          {rows.map((rowNum) => {
            const rowSeats = seats.filter((s) => s.row === rowNum).sort((a, b) => a.col - b.col);
            const colCount = Math.max(2, rowSeats.length);
            return (
              <div key={rowNum} className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className={`text-[10px] font-mono-data uppercase tracking-wider font-semibold ${dark ? 'text-slate-300' : 'text-slate-400'}`}>
                    Row {rowNum} {rowNum === 1 ? '· Front Cabin' : '· Rear Cabin'}
                  </p>
                  <div className={`flex-1 ml-3 h-px ${dark ? 'bg-slate-700/80' : 'bg-slate-200'}`} />
                </div>

                <div className={`grid gap-3 ${colCount === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                  {rowSeats.map((seat) => {
                    const obs = latestStatuses?.get(seat.seat_position);
                    const isSelected = selectedSeatPosition === seat.seat_position;
                    const meta = getOccupantStatusMeta(obs?.status);
                    const isUnacc = mode === 'responder' && obs?.status === 'unaccounted';
                    const isLoc = mode === 'responder' && obs?.status === 'located';

                    let seatFill = '#334155';
                    let seatStroke = '#64748B';
                    let cardClasses = dark
                      ? 'bg-slate-900/80 border-slate-700 text-slate-200'
                      : 'bg-slate-100 border-slate-200 text-slate-600';

                    if (mode === 'responder') {
                      if (isLoc) {
                        seatFill = '#1D4ED8';
                        seatStroke = '#60A5FA';
                        cardClasses = dark
                          ? 'bg-blue-950/65 border-blue-400/80 text-white shadow-[0_0_18px_rgba(59,130,246,0.28)]'
                          : 'bg-blue-50 border-blue-400 text-blue-950';
                      } else if (isUnacc) {
                        seatFill = '#DC2626';
                        seatStroke = '#FCA5A5';
                        cardClasses = dark
                          ? 'bg-red-950/80 border-red-400 text-white shadow-[0_0_26px_rgba(239,68,68,0.5)]'
                          : 'bg-red-50 border-red-400 text-red-950';
                      } else if (seat.has_declared_occupant) {
                        seatFill = '#B45309';
                        seatStroke = '#FCD34D';
                        cardClasses = dark
                          ? 'bg-amber-950/50 border-amber-400/70 text-amber-100'
                          : 'bg-amber-50 border-amber-300 text-amber-950';
                      }
                    } else if (seat.has_declared_occupant) {
                      seatFill = '#0284C7';
                      seatStroke = '#38BDF8';
                      cardClasses = dark
                        ? 'bg-cyan-950/50 border-cyan-400/70 text-white'
                        : 'bg-blue-50 border-blue-300 text-slate-900';
                    }

                    const StatusIcon =
                      isLoc ? CheckCircle2 : isUnacc ? ShieldAlert : HelpCircle;

                    const displayLabel = hidePersonalLabels
                      ? seat.has_declared_occupant
                        ? 'Declared'
                        : 'Empty'
                      : seat.optional_label || (seat.has_declared_occupant ? 'Declared' : 'Empty');

                    return (
                      <button
                        key={seat.seat_position}
                        type="button"
                        onClick={() => onSelectSeat?.(seat.seat_position)}
                        className={`relative rounded-2xl border-2 p-2.5 text-left transition-all duration-200 flex flex-col items-center gap-1.5 hover:-translate-y-0.5 ${cardClasses} ${
                          isSelected ? 'ring-2 ring-white scale-[1.03]' : ''
                        }`}
                      >
                        {isUnacc && (
                          <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full bg-red-500 animate-ping" />
                        )}

                        {/* Top label row */}
                        <div className="w-full flex items-center justify-between">
                          <span className="font-mono-data text-xs font-black tracking-wide">
                            {seat.seat_position}
                          </span>
                          <div className="flex items-center gap-1">
                            {seat.child_seat_status !== 'none' && (
                              <Baby className="w-3.5 h-3.5 text-amber-300" />
                            )}
                            {seat.assistance_note && !hidePersonalLabels && (
                              <Accessibility className="w-3.5 h-3.5 text-cyan-300" />
                            )}
                            <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                          </div>
                        </div>

                        {/* Sculpted Seat Cushion SVG Graphic */}
                        <svg viewBox="0 0 64 56" className="w-12 h-11" fill="none" aria-hidden="true">
                          {/* Headrest */}
                          <rect x="20" y="3" width="24" height="10" rx="5" fill={seatFill} fillOpacity="0.65" stroke={seatStroke} strokeWidth="1.8" />
                          {/* Seat Backrest */}
                          <rect x="12" y="15" width="40" height="22" rx="7" fill={seatFill} fillOpacity="0.45" stroke={seatStroke} strokeWidth="2" />
                          {/* Seat Base */}
                          <rect x="10" y="38" width="44" height="14" rx="6" fill={seatFill} fillOpacity="0.7" stroke={seatStroke} strokeWidth="2" />
                          {/* Steering wheel marker for Driver FL */}
                          {seat.seat_position === 'FL' && (
                            <circle cx="32" cy="14" r="5" stroke="#E2E8F0" strokeWidth="1.6" fill="none" opacity="0.7" />
                          )}
                        </svg>

                        <div className="text-center w-full">
                          <p className="text-[11px] font-bold leading-tight truncate">{displayLabel}</p>
                          <p
                            className={`text-[9.5px] font-mono-data uppercase font-bold mt-0.5 ${
                              isUnacc
                                ? 'text-red-300'
                                : isLoc
                                  ? 'text-blue-200'
                                  : dark
                                    ? 'text-slate-300'
                                    : 'text-slate-500'
                            }`}
                          >
                            {mode === 'responder'
                              ? obs
                                ? meta.label
                                : seat.has_declared_occupant
                                  ? 'Unconfirmed'
                                  : 'Unknown'
                              : seat.seat_label}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Rear glass curve */}
          <div
            className={`h-2.5 rounded-t-3xl rounded-b-md mx-10 border ${
              dark ? 'bg-slate-700/40 border-slate-600/60' : 'bg-slate-200 border-slate-300'
            }`}
            aria-hidden="true"
          />
        </div>

        {/* Taillight glow bar */}
        {dark && (
          <div className="flex justify-between px-12 -mt-1">
            <span className="h-1.5 w-16 rounded-full bg-red-500 shadow-[0_0_14px_rgba(239,68,68,0.85)]" />
            <span className="h-1.5 w-16 rounded-full bg-red-500 shadow-[0_0_14px_rgba(239,68,68,0.85)]" />
          </div>
        )}
      </div>

      {/* Crisp Legend */}
      <div className="relative z-10 flex flex-wrap justify-center gap-4 mt-4 text-xs font-semibold">
        <span className={`inline-flex items-center gap-1.5 ${dark ? 'text-blue-200' : 'text-blue-800'}`}>
          <span className="w-3 h-3 rounded bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.7)]" /> Located
        </span>
        <span className={`inline-flex items-center gap-1.5 ${dark ? 'text-red-300' : 'text-red-700'}`}>
          <span className="w-3 h-3 rounded bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]" /> Unaccounted For
        </span>
        <span className={`inline-flex items-center gap-1.5 ${dark ? 'text-amber-200' : 'text-amber-800'}`}>
          <span className="w-3 h-3 rounded bg-amber-500" /> Unconfirmed
        </span>
        <span className={`inline-flex items-center gap-1.5 ${dark ? 'text-slate-300' : 'text-slate-600'}`}>
          <span className="w-3 h-3 rounded bg-slate-600" /> Unknown / Empty
        </span>
      </div>
    </div>
  );
}

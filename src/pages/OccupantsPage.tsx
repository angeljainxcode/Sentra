import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Baby, CheckCircle2, HelpCircle, ShieldAlert, Clock } from 'lucide-react';
import { useSentra } from '../context/SentraContext';
import type { OccupantStatus } from '../types/sentra';
import { computeOccupantSummary, formatTimestamp } from '../utils/sentraUtils';
import { OccupantSeatMap } from '../components/diagrams/OccupantSeatMap';
import { Tilt3DCard } from '../components/ui/Tilt3DCard';

export function OccupantsPage() {
  const [searchParams] = useSearchParams();
  const { db, recordOccupantObservation } = useSentra();

  const vehicle =
    db.vehicles.find((v) => v.id === searchParams.get('vehicle')) ?? db.vehicles[0];
  const seats = db.occupant_seats.filter((s) => s.vehicle_id === vehicle?.id);
  const latestIncident = db.incidents
    .filter((i) => i.vehicle_id === vehicle?.id)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

  const events = latestIncident
    ? db.incident_occupants.filter((io) => io.incident_id === latestIncident.id)
    : [];

  const summary = computeOccupantSummary(
    seats,
    latestIncident?.estimated_occupants ?? seats.filter((s) => s.has_declared_occupant).length,
    events
  );

  const [selectedPos, setSelectedPos] = useState<string>('RL');
  const [note, setNote] = useState('');
  const selectedSeat = seats.find((s) => s.seat_position === selectedPos) ?? seats[0];
  const selectedObs = selectedSeat ? summary.latestMap.get(selectedSeat.seat_position) : undefined;

  const isSelectedUnacc = selectedObs?.status === 'unaccounted';
  const isSelectedLoc = selectedObs?.status === 'located';

  const seatGlowFilter = isSelectedUnacc
    ? 'drop-shadow(0 0 22px rgba(239,68,68,0.85))'
    : isSelectedLoc
      ? 'hue-rotate(190deg) saturate(1.4) drop-shadow(0 0 18px rgba(59,130,246,0.8))'
      : 'hue-rotate(25deg) saturate(0.8) drop-shadow(0 0 14px rgba(251,191,36,0.55))';

  const handleMark = async (status: OccupantStatus) => {
    if (!vehicle || !latestIncident || !selectedSeat) return;
    await recordOccupantObservation({
      incident_id: latestIncident.id,
      vehicle_id: vehicle.id,
      seat_position: selectedSeat.seat_position,
      occupant_label: selectedSeat.optional_label || selectedSeat.seat_label,
      status,
      note,
      is_correction: summary.latestMap.has(selectedSeat.seat_position),
    });
    setNote('');
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-3.5">
      {/* High-Contrast Summary Bar */}
      <div
        className={`shrink-0 rounded-2xl border px-5 py-3 flex flex-wrap items-center justify-between gap-3 ${
          summary.unaccountedFor > 0
            ? 'border-red-500/80 bg-gradient-to-r from-red-950/90 to-[#180D1B] text-white shadow-[0_0_26px_rgba(239,68,68,0.25)]'
            : 'sentra-glass border text-white'
        }`}
      >
        <div className="flex items-center gap-3">
          <ShieldAlert
            className={`w-6 h-6 shrink-0 ${
              summary.unaccountedFor > 0 ? 'text-red-400 animate-pulse' : 'text-cyan-400'
            }`}
          />
          <div>
            <h1 className="text-lg font-extrabold leading-tight">
              {summary.unaccountedFor > 0
                ? `${summary.unaccountedFor} Occupant Unaccounted For`
                : 'All Reported Occupants Located'}
            </h1>
            <p className="text-xs text-slate-200">{summary.headline}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 font-mono-data text-xs font-bold">
          <span className="px-2.5 py-1 rounded-full bg-slate-900/80 border border-slate-700 text-slate-100">
            Declared: {summary.declaredCount}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-blue-950/80 border border-blue-400/50 text-blue-200">
            Located: {summary.located}
          </span>
          <span
            className={`px-2.5 py-1 rounded-full border ${
              summary.unaccountedFor > 0
                ? 'bg-red-600/30 border-red-400 text-red-100'
                : 'bg-slate-900/80 border-slate-700 text-slate-300'
            }`}
          >
            Unacc: {summary.unaccountedFor}
          </span>
        </div>
      </div>

      {/* Main 2-Column Visual Stage */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Sculpted Glowing Cabin Blueprint */}
        <div className="lg:col-span-7 flex flex-col justify-center">
          <OccupantSeatMap
            seats={seats}
            selectedSeatPosition={selectedSeat?.seat_position}
            onSelectSeat={setSelectedPos}
            latestStatuses={summary.latestMap}
            mode="responder"
            dark
          />
        </div>

        {/* Right: 3D Holographic Seat Inspector */}
        <Tilt3DCard
          maxTilt={5}
          className="lg:col-span-5 rounded-2xl border sentra-glass p-5 flex flex-col justify-between gap-4 text-white overflow-hidden"
        >
          {/* Top Seat Identity + Holographic Seat Render */}
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <span
                className="text-[11px] font-mono-data uppercase tracking-widest font-bold"
                style={{ color: 'var(--sentra-accent)' }}
              >
                Selected Seat
              </span>
              <h2 className="text-2xl sm:text-3xl font-black leading-none">
                {selectedSeat?.seat_position}
              </h2>
              <p className="text-sm font-semibold text-slate-200">{selectedSeat?.seat_label}</p>
              {selectedSeat?.optional_label && (
                <p className="text-xs text-slate-300 truncate">{selectedSeat.optional_label}</p>
              )}
              {selectedSeat?.child_seat_status !== 'none' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/60 text-amber-200 text-[11px] font-bold">
                  <Baby className="w-3.5 h-3.5" />
                  Child seat ({selectedSeat?.child_seat_status.replace('_', ' ')})
                </span>
              )}
            </div>

            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <img
                src="/images/rescue-seat.jpg"
                alt="3D holographic car seat"
                style={{ filter: seatGlowFilter }}
                className="w-full h-full object-contain rounded-xl mix-blend-lighten transition-all duration-300 animate-holo-float"
              />
            </div>
          </div>

          {/* Note Input + 3 Crisp Status Actions */}
          <div className="space-y-2.5">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add short observation note (optional)..."
              className="w-full rounded-xl border border-slate-600 bg-slate-900/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
            />

            <div className="grid grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() => void handleMark('located')}
                className="sentra-3d-btn sentra-btn-primary h-12 rounded-xl text-white font-extrabold text-sm inline-flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-5 h-5" /> Mark Located
              </button>
              <button
                type="button"
                onClick={() => void handleMark('unaccounted')}
                className="sentra-3d-btn sentra-btn-danger h-12 rounded-xl text-white font-extrabold text-sm inline-flex items-center justify-center gap-2"
              >
                <ShieldAlert className="w-5 h-5" /> Mark Unaccounted For
              </button>
              <button
                type="button"
                onClick={() => void handleMark('unknown')}
                className="sentra-3d-btn sentra-btn-glass h-11 rounded-xl text-slate-100 font-bold text-sm inline-flex items-center justify-center gap-2"
              >
                <HelpCircle className="w-4 h-4" /> Status Unknown
              </button>
            </div>
          </div>

          {/* Slim Recent Activity Footer */}
          <div className="pt-2.5 border-t border-white/10 text-xs text-slate-200 flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            {events.length > 0 ? (
              <span className="truncate">
                Last update:{' '}
                <strong>
                  {events[events.length - 1].seat_position} → {events[events.length - 1].status}
                </strong>{' '}
                · {formatTimestamp(events[events.length - 1].observed_at)}
              </span>
            ) : (
              <span>No incident updates recorded yet.</span>
            )}
          </div>
        </Tilt3DCard>
      </div>
    </div>
  );
}

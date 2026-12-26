import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Car,
  CheckCircle2,
  Clock,
  Fuel,
  HeartPulse,
  MapPin,
  Mic,
  PhoneCall,
  ShieldCheck,
  Siren,
  Users,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import { useSentra } from '../context/SentraContext';
import { computeConfigurationDelta, computeOccupantSummary, formatTimestamp } from '../utils/sentraUtils';
import { Tilt3DCard } from '../components/ui/Tilt3DCard';
import { Sentra3DBadge } from '../components/ui/Sentra3DBadge';

export function CrashTakeoverView() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { db, offlineCapsules, pushToast } = useSentra();

  const vehicleId = searchParams.get('vehicle') || db.vehicles[0]?.id;
  const vehicle = db.vehicles.find((v) => v.id === vehicleId) ?? db.vehicles[0];
  const mods = db.modifications.filter((m) => m.vehicle_id === vehicle?.id);
  const seats = db.occupant_seats.filter((s) => s.vehicle_id === vehicle?.id);
  const isCached = offlineCapsules.some((c) => c.vehicle_id === vehicle?.id);
  const latestIncident = db.incidents
    .filter((i) => i.vehicle_id === vehicle?.id)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
  const incEvents = latestIncident
    ? db.incident_occupants.filter((io) => io.incident_id === latestIncident.id)
    : [];

  const occSummary = computeOccupantSummary(
    seats,
    latestIncident?.estimated_occupants ?? seats.filter((s) => s.has_declared_occupant).length,
    incEvents
  );

  const isEv = vehicle?.propulsion_type === 'Electric' || vehicle?.propulsion_type === 'Hybrid';
  const hasLpgDelta = mods.some(
    (m) => m.declared_value.toLowerCase().includes('lpg') || m.declared_value.toLowerCase().includes('cng')
  );
  const warningMods = mods.filter((m) => computeConfigurationDelta(m).requiresResponderWarning);
  const unaccSeats = seats
    .filter((s) => occSummary.latestMap.get(s.seat_position)?.status === 'unaccounted')
    .map((s) => s.seat_position);

  const [now, setNow] = useState(() => new Date());
  const [countdown, setCountdown] = useState(15);
  const [sosCancelled, setSosCancelled] = useState(false);
  const [sosSimulated, setSosSimulated] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (sosCancelled || sosSimulated) return;
    if (countdown <= 0) {
      setSosSimulated(true);
      pushToast({
        tone: 'warning',
        title: 'Simulated Emergency Contact & SOS Packet Ready',
        description: 'No real phone call placed (hackathon simulation).',
      });
      return;
    }
    const id = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(id);
  }, [countdown, sosCancelled, sosSimulated, pushToast]);

  const speakCheckIn = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const msg = `Sentra simulated post-crash alert. Are occupants okay? ${
        unaccSeats.length > 0
          ? `${occSummary.unaccountedFor} occupant unaccounted for in seat ${unaccSeats.join(', ')}.`
          : ''
      } Emergency rescue details are displayed on screen.`;
      const utter = new SpeechSynthesisUtterance(msg);
      utter.rate = 0.98;
      window.speechSynthesis.speak(utter);
    } catch {
      // Speech API optional
    }
  };

  useEffect(() => {
    if (voiceEnabled) speakCheckIn();
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceEnabled]);

  if (!vehicle) return null;

  const timeString = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <div className="min-h-screen bg-[#040B1A] bg-[radial-gradient(ellipse_at_50%_30%,rgba(29,78,216,0.2),rgba(4,11,26,1)_70%)] text-white p-3.5 sm:p-5 flex flex-col gap-4 select-none">
      {/* ─── TOP HEADER (Matches Reference 2!) ──────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-900/60 pb-3">
        <div className="flex items-center gap-2.5">
          <Sentra3DBadge size={44} />
          <span className="font-display text-2xl sm:text-3xl font-black italic tracking-wider text-white">
            SENTRA
          </span>
          <span className="hidden md:inline text-slate-600">|</span>
          <span className="hidden md:inline text-xs text-slate-300 font-medium">
            Emergency Intelligence at Your Fingertips
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-500/70 bg-red-950/70 text-red-100 font-bold">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            Simulated Impact Alert
          </span>
          <span className="font-mono-data font-bold text-slate-200">{timeString}</span>
          <Wifi className="w-4 h-4 text-cyan-400" />
          <button
            type="button"
            onClick={() => setVoiceEnabled((v) => !v)}
            className="p-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800"
            title={voiceEnabled ? 'Mute voice prompt' : 'Enable voice prompt'}
            aria-label="Toggle voice prompt"
          >
            {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => navigate(`/?vehicle=${vehicle.id}`)}
            className="h-9 px-3 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-bold inline-flex items-center gap-1"
          >
            <X className="w-4 h-4" /> Exit
          </button>
        </div>
      </div>

      {/* ─── CENTER 3-COLUMN TAKEOVER STAGE (Matches Reference 2!) ──────── */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* LEFT COLUMN (3.5 -> 4): Accident Detected + Occupant Status */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="rounded-2xl border-2 border-red-500/80 bg-gradient-to-br from-red-950/85 to-[#160B18] p-5 shadow-[0_0_32px_rgba(239,68,68,0.28)] space-y-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-12 h-12 text-red-400 shrink-0" />
              <div>
                <h1 className="text-2xl font-black text-white leading-tight">
                  Incident Active (Sim)
                </h1>
                <p className="text-sm text-red-100 font-semibold mt-0.5">
                  {latestIncident?.location ?? 'NH-44 Express Flyover'}
                </p>
              </div>
            </div>
            <p className="text-xs text-red-200/90 font-mono-data flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {latestIncident ? formatTimestamp(latestIncident.timestamp) : 'Live Simulation'}
            </p>
          </div>

          <div className="flex-1 rounded-2xl border border-blue-500/45 bg-[#08152E]/95 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <h2 className="inline-flex items-center gap-2 text-base font-bold text-white">
                <Users className="w-5 h-5 text-cyan-400" />
                Occupant Status
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <span className="text-slate-200 font-semibold">Reported Located</span>
                  <span className="inline-flex items-center gap-1.5 text-emerald-400 font-bold">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    {occSummary.located} Occupant(s)
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <span className="text-slate-200 font-semibold">
                    Unaccounted {unaccSeats.length > 0 ? `(Seat ${unaccSeats.join(', ')})` : ''}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 font-bold ${
                      occSummary.unaccountedFor > 0 ? 'text-red-400' : 'text-slate-400'
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        occSummary.unaccountedFor > 0 ? 'bg-red-500 animate-pulse' : 'bg-slate-600'
                      }`}
                    />
                    {occSummary.unaccountedFor > 0
                      ? `${occSummary.unaccountedFor} Unconfirmed`
                      : '0 Reported'}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Unlocated occupants are never assumed absent or safe. Based on simulated incident reports only.
              </p>
            </div>

            <button
              type="button"
              onClick={speakCheckIn}
              className="w-full h-11 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold inline-flex items-center justify-center gap-2"
            >
              <Mic className="w-4 h-4 text-cyan-400" /> Replay Voice Check-In
            </button>
          </div>
        </div>

        {/* CENTER COLUMN (5/12): 3D TOP-DOWN X-RAY CRASH CAR */}
        <Tilt3DCard maxTilt={6} className="lg:col-span-5 rounded-2xl border sentra-glass p-4 flex flex-col items-center justify-center overflow-hidden min-h-[260px]">
          <span className="mb-2 px-3.5 py-1 rounded-full border border-red-500/70 bg-red-950/75 text-red-100 text-xs font-bold shadow-[0_0_16px_rgba(239,68,68,0.35)]">
            {hasLpgDelta
              ? 'Unverified LPG Cylinder Warning (Trunk)'
              : isEv
                ? 'HV Battery EV — Illustrative Impact Zone'
                : 'Illustrative Front-Left Impact Zone'}
          </span>

          <div className="relative w-full max-w-[520px] py-2">
            <div className="holo-scanline" />
            <img
              src="/images/topdown-crash-car.jpg"
              alt="Top-down holographic 3D X-ray vehicle crash schematic"
              className="relative z-10 w-full h-auto object-contain rounded-xl mix-blend-lighten brightness-125 contrast-115 animate-holo-float"
            />
          </div>

          <p className="text-xs font-mono-data text-slate-200 mt-1 text-center">
            {vehicle.registration_number} · 3D ILLUSTRATIVE RESCUE VISUAL
          </p>
        </Tilt3DCard>

        {/* RIGHT COLUMN (3/12): Vehicle Safety Info */}
        <div className="lg:col-span-3 rounded-2xl border border-blue-500/45 bg-[#08152E]/95 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <h2 className="inline-flex items-center gap-2 text-base font-bold text-white">
              <Car className="w-5 h-5 text-cyan-400" />
              Vehicle Safety Info
            </h2>

            <div className="space-y-2 text-xs border-b border-slate-800 pb-3">
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Make</span>
                <span className="font-bold text-white text-right">
                  {vehicle.manufacturer.replace(' (Demo OEM)', '')}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Model</span>
                <span className="font-bold text-white text-right">{vehicle.model}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Propulsion</span>
                <span className="font-bold text-cyan-300 text-right">
                  {hasLpgDelta ? 'Petrol → LPG*' : vehicle.propulsion_type}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="rounded-xl border border-red-500/40 bg-red-950/35 p-3 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">Airbags &amp; Restraints</p>
                  <p className="text-[11px] text-red-200/85">Not verified in current source</p>
                </div>
              </div>

              <div className="rounded-xl border border-amber-500/40 bg-amber-950/30 p-3 flex items-start gap-2.5">
                <Fuel className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">
                    {isEv ? 'HV Battery / Cut-Off' : 'Fuel Storage'}
                  </p>
                  <p className="text-[11px] text-amber-200/85">
                    {warningMods.length > 0
                      ? `${warningMods.length} unverified delta(s)`
                      : 'Confirm physically on scene'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Link
            to={`/assist?vehicle=${vehicle.id}`}
            className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition"
          >
            <HeartPulse className="w-4 h-4" /> First-Aid &amp; CPR Guide
          </Link>
        </div>
      </div>

      {/* ─── BOTTOM 3 STATUS ACTION PILLS (Matches Reference 2!) ────────── */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-4 rounded-2xl border border-blue-500/40 bg-[#08152E]/95 px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PhoneCall className="w-6 h-6 text-white shrink-0" />
            <div className="text-xs">
              <p className="font-bold text-white">
                {sosCancelled
                  ? 'SOS Cancelled (Sim)'
                  : sosSimulated
                    ? 'SOS Packet Ready (Sim)'
                    : `Auto-SOS Sim in 0:${String(countdown).padStart(2, '0')}`}
              </p>
              <p className="text-[10.5px] text-slate-400">No real call placed</p>
            </div>
          </div>
          {!sosCancelled && !sosSimulated ? (
            <button
              type="button"
              onClick={() => setSosCancelled(true)}
              className="px-3 py-1.5 rounded-lg bg-white text-red-700 font-black text-[11px]"
            >
              CANCEL
            </button>
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          )}
        </div>

        <Link
          to={`/responder/${vehicle.id}`}
          className="md:col-span-5 rounded-2xl border border-blue-500/60 bg-gradient-to-r from-[#0B1E42] via-[#131F4A] to-[#0B1E42] hover:border-cyan-400 px-5 py-3.5 flex items-center justify-between gap-3 transition"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-7 h-7 text-cyan-400 shrink-0" />
            <div>
              <p className="text-sm font-extrabold text-white">
                Open Full Responder View
              </p>
              <p className="text-[11px] text-cyan-200/85">
                {isCached ? 'Offline capsule cached · Ready' : 'Live demo mode'}
              </p>
            </div>
          </div>
          <Siren className="w-6 h-6 text-red-400 shrink-0" />
        </Link>

        <Link
          to={`/map?vehicle=${vehicle.id}`}
          className="md:col-span-3 rounded-2xl border border-blue-500/45 bg-[#08152E]/95 hover:border-cyan-400 px-5 py-3.5 flex items-center justify-center gap-2 text-sm font-bold text-white transition"
        >
          <MapPin className="w-4 h-4 text-cyan-400" />
          <span>View Live Map</span>
        </Link>
      </div>
    </div>
  );
}

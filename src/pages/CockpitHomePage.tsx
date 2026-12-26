import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BatteryCharging,
  Car,
  CarFront,
  Check,
  CheckCircle2,
  Clock,
  Fuel,
  Gauge,
  HeartPulse,
  Hospital,
  Lightbulb,
  Lock,
  MapPin,
  Music2,
  Phone,
  PhoneCall,
  Search,
  Shield,
  ShieldAlert,
  Siren,
  SlidersHorizontal,
  Snowflake,
  Unlock,
  User,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useSentra } from '../context/SentraContext';
import { CarControlsSheet } from '../components/layout/CarControlsSheet';
import {
  computeConfigurationDelta,
  computeOccupantSummary,
  computeProfileCompleteness,
  formatTimestamp,
} from '../utils/sentraUtils';
import { Tilt3DCard } from '../components/ui/Tilt3DCard';
import { ThreeVehicleScene } from '../components/diagrams/ThreeVehicleScene';
import { Sentra3DBadge } from '../components/ui/Sentra3DBadge';

const THEME_DOTS = [
  { id: 'cyber', label: 'Cyber', color: '#22d3ee' },
  { id: 'crimson', label: 'Crimson', color: '#fb7185' },
  { id: 'emerald', label: 'Emerald', color: '#2dd4bf' },
  { id: 'hyper', label: 'Hyper', color: '#c084fc' },
] as const;

export function CockpitHomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    db,
    offlineCapsules,
    isEffectivelyOffline,
    isSimulatedOffline,
    setSimulatedOffline,
    cacheVehicleCapsule,
  } = useSentra();

  const [now, setNow] = useState(() => new Date());
  const [doorsLocked, setDoorsLocked] = useState(true);
  const [lightsOn, setLightsOn] = useState(true);
  const [hazardsOn, setHazardsOn] = useState(false);
  const [trunkOpen, setTrunkOpen] = useState(false);
  const [acOn, setAcOn] = useState(true);
  const [driveMode, setDriveMode] = useState<'eco' | 'comfort' | 'sport'>('comfort');
  const [moreControlsOpen, setMoreControlsOpen] = useState(false);
  const [activeTheme, setActiveTheme] = useState<string>(() => {
    try {
      return localStorage.getItem('sentra_theme_v1') || 'cyber';
    } catch {
      return 'cyber';
    }
  });

  const switchTheme = (id: string) => {
    setActiveTheme(id);
    document.documentElement.setAttribute('data-theme', id);
    try {
      localStorage.setItem('sentra_theme_v1', id);
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const paramVeh = searchParams.get('vehicle');
  const vehicle = db.vehicles.find((v) => v.id === paramVeh) ?? db.vehicles[0];
  const components = db.rescue_components.filter((c) => c.vehicle_id === vehicle?.id);
  const mods = db.modifications.filter((m) => m.vehicle_id === vehicle?.id);
  const seats = db.occupant_seats.filter((s) => s.vehicle_id === vehicle?.id);
  const isCached = offlineCapsules.some((c) => c.vehicle_id === vehicle?.id);
  const isEv = vehicle?.propulsion_type === 'Electric' || vehicle?.propulsion_type === 'Hybrid';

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

  const warningMods = mods.filter((m) => computeConfigurationDelta(m).requiresResponderWarning);
  const completeness = vehicle
    ? computeProfileCompleteness(vehicle, components, mods, seats)
    : { percent: 0, missing: [], checks: [] };

  const hasUnaccounted = occSummary.unaccountedFor > 0;
  const hasLpgDelta = mods.some(
    (m) => m.declared_value.toLowerCase().includes('lpg') || m.declared_value.toLowerCase().includes('cng')
  );

  const timeString = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  if (!vehicle) return null;

  const baseTime = latestIncident ? new Date(latestIncident.timestamp) : now;
  const fmtOff = (mins: number) =>
    new Date(baseTime.getTime() + mins * 60000).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

  const timeline = [
    { label: 'Incident (Sim)', time: fmtOff(0), icon: Car, tone: 'red' },
    { label: 'SOS Queued (Sim)', time: fmtOff(1), icon: PhoneCall, tone: 'red' },
    { label: 'Profile Fetched', time: fmtOff(2), icon: Search, tone: 'blue' },
    { label: 'Capsule Cached', time: fmtOff(3), icon: Shield, tone: 'blue' },
    { label: 'Rescue Ready', time: fmtOff(4), icon: Hospital, tone: 'cyan' },
  ];

  const unaccSeats = seats
    .filter((s) => occSummary.latestMap.get(s.seat_position)?.status === 'unaccounted')
    .map((s) => s.seat_position);

  return (
    <div className="rounded-2xl border sentra-glass p-3.5 sm:p-5 text-white shadow-[0_24px_80px_rgba(0,0,0,0.8)] flex flex-col gap-3.5">
      {/* ─── TOP SENTRA HEADER (Matches Reference 1!) ──────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-3 pb-1">
        {/* Left: Glowing Crimson SOS Pill */}
        <div className="md:col-span-3 flex items-center gap-2">
          <Link
            to={`/crash-mode?vehicle=${vehicle.id}`}
            className="inline-flex items-center gap-3 px-4 py-2 rounded-2xl border border-red-500/75 bg-gradient-to-r from-red-950/90 to-red-900/50 shadow-[0_0_24px_rgba(239,68,68,0.4)] hover:border-red-400 transition"
          >
            <Siren className="w-7 h-7 text-red-400 shrink-0 animate-pulse" />
            <div className="leading-none">
              <p className="text-lg font-black tracking-wide text-white">SOS</p>
              <p className="text-[10.5px] font-semibold text-red-200 flex items-center gap-1 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                {latestIncident ? 'Emergency Active' : 'Standby · Sim'}
              </p>
            </div>
          </Link>
        </div>

        {/* Center: Live Spinning Three.js 3D Emblem + Bold Italic SENTRA Wordmark */}
        <div className="md:col-span-6 text-center">
          <div className="inline-flex items-center gap-2.5 justify-center">
            <Sentra3DBadge size={52} />
            <span className="font-display text-3xl sm:text-4xl font-black italic tracking-wider text-white drop-shadow-[0_0_18px_rgba(56,189,248,0.45)]">
              SENTRA
            </span>
          </div>
          <p className="text-xs sm:text-[13px] text-slate-100 font-medium tracking-wide mt-1">
            Vehicle Intelligence · Rescue Coordination · Offline Capsule
          </p>
        </div>

        {/* Right: Signal / Vehicle Pill / Clock / Battery */}
        <div className="md:col-span-3 flex items-center md:justify-end gap-2.5 text-xs">
          <button
            type="button"
            onClick={() => setSimulatedOffline(!isSimulatedOffline)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition ${
              isEffectivelyOffline
                ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                : 'bg-slate-900/70 border-slate-700 text-cyan-300'
            }`}
            title="Toggle online/offline mode"
          >
            {isEffectivelyOffline ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
            <span>{isEffectivelyOffline ? 'Offline' : '5G'}</span>
          </button>
          <span className="font-mono-data text-sm font-bold text-white">{timeString}</span>
          <span className="inline-flex items-center gap-1 font-mono-data font-bold text-slate-200 border border-slate-600/80 rounded px-1.5 py-0.5 text-[11px]">
            {isEv ? '78%' : '64%'}
          </span>
          <Link
            to="/media"
            title="Spotify & Call"
            aria-label="Open Spotify and Call"
            className="sentra-3d-btn sentra-btn-glass h-8 px-2.5 rounded-full inline-flex items-center gap-1.5 text-[11px] font-bold text-white shrink-0"
          >
            <Music2 className="w-3.5 h-3.5 text-emerald-400" />
            <Phone className="w-3.5 h-3.5" style={{ color: 'var(--sentra-accent)' }} />
          </Link>
          <Link
            to="/profile"
            title="Open Driver Profile & Emergency Contacts"
            aria-label="Open Driver Profile"
            className="sentra-3d-btn sentra-btn-glass w-8 h-8 rounded-full flex items-center justify-center shrink-0"
          >
            <User className="w-4 h-4" style={{ color: 'var(--sentra-accent)' }} />
          </Link>
        </div>
      </div>

      {/* Subtle Vehicle Switcher + Live 4-Theme Dot Picker */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {db.vehicles.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setSearchParams({ vehicle: v.id })}
              className={`px-3 py-1 rounded-full text-[11px] font-mono-data font-bold border transition ${
                v.id === vehicle.id
                  ? 'bg-white/10 text-white shadow-[0_0_12px_rgba(56,189,248,0.2)]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
              }`}
              style={v.id === vehicle.id ? { borderColor: 'var(--sentra-accent)', color: 'var(--sentra-accent)' } : undefined}
            >
              {v.registration_number} · {v.propulsion_type}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/40 border border-slate-700/80" title="Switch theme">
            <span className="text-[10px] font-mono-data uppercase text-slate-400 mr-0.5">Theme</span>
            {THEME_DOTS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => switchTheme(t.id)}
                title={`${t.label} theme`}
                aria-label={`Switch to ${t.label} theme`}
                className={`w-4 h-4 rounded-full transition-transform ${
                  activeTheme === t.id ? 'scale-125 ring-2 ring-white' : 'opacity-70 hover:opacity-100'
                }`}
                style={{ backgroundColor: t.color, boxShadow: activeTheme === t.id ? `0 0 10px ${t.color}` : undefined }}
              />
            ))}
          </div>
          <span className="hidden sm:inline text-[10.5px] font-mono-data text-amber-300/90">
            DEMO / SIM
          </span>
        </div>
      </div>

      {/* ─── MIDDLE 3-COLUMN BENTO GRID (Matches Reference 1!) ─────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* COL 1 (4/12): 3D ACCIDENT ALERT + ORBITAL RADAR MAP */}
        <Tilt3DCard
          maxTilt={6}
          className="lg:col-span-4 rounded-2xl border border-red-500/65 bg-gradient-to-b from-[#1A0D1C]/90 to-[#091225]/95 shadow-[0_0_26px_rgba(239,68,68,0.18)] overflow-hidden flex flex-col"
        >
        <Link
          to={`/map?vehicle=${vehicle.id}`}
          className="p-4 flex flex-col gap-3 flex-1 hover:brightness-110 transition"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-base font-bold text-white">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              Accident Alert
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-red-600/90 text-white text-[11px] font-bold">
              Sim · Live
            </span>
          </div>

          <div className="space-y-1 text-xs text-slate-200">
            <p className="flex items-center gap-1.5 font-semibold">
              <MapPin className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              <span className="truncate">{latestIncident?.location ?? 'NH-44 Express Flyover (Sim)'}</span>
            </p>
            <p className="flex items-center gap-1.5 text-slate-400 font-mono-data text-[11px]">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              {latestIncident ? formatTimestamp(latestIncident.timestamp) : 'No active simulation'}
            </p>
          </div>

          {/* Dark Aerial Satellite Map with Pulsing Radar Overlay */}
          <div className="relative flex-1 min-h-[165px] rounded-xl overflow-hidden border border-slate-700/80">
            <img
              src="/images/accident-map.jpg"
              alt="Simulated incident aerial map"
              className="w-full h-full object-cover brightness-110 contrast-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050C1C]/75 via-transparent to-transparent" />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="relative flex items-center justify-center">
                <span className="orbital-radar" />
                <span className="orbital-radar" style={{ animationDelay: '0.9s' }} />
                <span className="absolute w-16 h-16 rounded-full border-2 border-red-400/70 bg-red-500/25" />
                <div className="relative w-10 h-10 rounded-full bg-red-600 border-2 border-white shadow-[0_0_20px_rgba(239,68,68,0.85)] flex items-center justify-center animate-holo-float">
                  <Car className="w-5 h-5 text-white" />
                </div>
              </div>
              <span className="mt-2.5 px-3 py-1 rounded-full bg-black/75 border border-red-400/60 text-[11px] font-bold text-white backdrop-blur">
                Incident Location (Sim)
              </span>
            </div>
          </div>
        </Link>
        </Tilt3DCard>

        {/* COL 2 (5/12): LIVE INTERACTIVE THREE.JS 3D VEHICLE RESCUE PROFILE */}
        <div className="lg:col-span-5 rounded-2xl border sentra-glass p-4 flex flex-col justify-between gap-3 shadow-[0_0_32px_rgba(56,189,248,0.18)] overflow-hidden">
          <div className="flex items-center justify-between gap-2">
            <Link
              to={`/passport/${vehicle.id}`}
              className="inline-flex items-center gap-2 text-base font-bold text-white hover:underline"
            >
              <Car className="w-5 h-5" style={{ color: 'var(--sentra-accent)' }} />
              Vehicle Rescue Profile
            </Link>
            <Link
              to={`/passport/${vehicle.id}`}
              className="text-[11px] font-mono-data font-semibold hover:underline"
              style={{ color: 'var(--sentra-accent)' }}
            >
              {completeness.percent}% Quality · Open →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center flex-1">
            {/* Real Interactive 360° Three.js WebGL Vehicle */}
            <div className="sm:col-span-7">
              <ThreeVehicleScene
                propulsion={vehicle.propulsion_type}
                hasLpgDelta={hasLpgDelta}
                hasUnaccounted={hasUnaccounted}
                heightClass="h-44 sm:h-48"
              />
            </div>

            {/* Clean Specs Column */}
            <Link to={`/passport/${vehicle.id}`} className="sm:col-span-5 space-y-2.5 text-xs hover:brightness-110 transition">
              <div>
                <p className="text-sm font-extrabold text-white leading-tight">
                  {vehicle.manufacturer.replace(' (Demo OEM)', '')} {vehicle.model}
                </p>
                <p className="text-[11px] font-mono-data text-slate-200">
                  ({vehicle.manufacturing_year}) · {vehicle.registration_number}
                </p>
              </div>

              <div className="space-y-1.5 text-[11.5px]">
                <p className="flex items-center gap-2 text-slate-100">
                  {isEv ? (
                    <BatteryCharging className="w-4 h-4 shrink-0" style={{ color: 'var(--sentra-accent)' }} />
                  ) : (
                    <Fuel className="w-4 h-4 text-amber-400 shrink-0" />
                  )}
                  <span className="font-semibold">
                    {hasLpgDelta ? 'Petrol → LPG*' : vehicle.propulsion_type}
                  </span>
                </p>
                <p className="flex items-center gap-2 text-slate-100">
                  <Users className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>
                    {occSummary.declaredCount} Declared
                    {hasUnaccounted ? ` (${occSummary.unaccountedFor} Unacc.)` : ''}
                  </span>
                </p>
                <p className="flex items-center gap-2 text-slate-200">
                  <Shield className="w-4 h-4 text-slate-300 shrink-0" />
                  <span>Airbags: Illustrative Ref</span>
                </p>
              </div>
            </Link>
          </div>

          {/* Bottom High-Risk Warning Bar */}
          <Link
            to={`/passport/${vehicle.id}`}
            className={`rounded-xl border px-4 py-2.5 flex items-center justify-center gap-2.5 text-xs font-bold transition hover:brightness-110 ${
              hasUnaccounted || hasLpgDelta || warningMods.length > 0
                ? 'border-red-500/60 bg-gradient-to-r from-red-950/90 via-red-900/60 to-red-950/90 text-red-100'
                : 'border-cyan-500/40 bg-cyan-950/40 text-cyan-100'
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="truncate">
              {hasLpgDelta
                ? 'Caution: Unverified LPG Conversion — Confirm Physically'
                : hasUnaccounted
                  ? `Alert: ${occSummary.unaccountedFor} Occupant Unaccounted For — Confirm Physically`
                  : isEv
                    ? 'HV Electric Vehicle — Confirm Cut-Off With OEM Sheet'
                    : 'Confirm Vehicle Configuration Physically'}
            </span>
          </Link>
        </div>

        {/* COL 3 (3/12): STACKED 3D OCCUPANT STATUS + RESCUE READINESS */}
        <div className="lg:col-span-3 flex flex-col gap-3.5">
          {/* Occupant Status Card with 3D Floating Holographic Red Seat */}
          <Tilt3DCard maxTilt={8} className="flex-1 rounded-2xl border sentra-glass overflow-hidden flex flex-col">
          <Link
            to={`/occupants?vehicle=${vehicle.id}`}
            className="flex-1 p-4 flex flex-col justify-between gap-2 hover:brightness-110 transition"
          >
            <span className="inline-flex items-center gap-2 text-base font-bold text-white">
              <Users className="w-5 h-5 text-cyan-400" />
              Occupant Status
            </span>

            <div className="flex items-center justify-between gap-2">
              <div className="space-y-2.5 text-xs min-w-0">
                <div className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-white stroke-[3]" />
                  </span>
                  <div>
                    <p className="font-bold text-white leading-tight">
                      {occSummary.located} Located
                    </p>
                    <p className="text-[10.5px] text-emerald-300/90">Incident Reported</p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      hasUnaccounted ? 'bg-red-600' : 'bg-slate-600'
                    }`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-white" />
                  </span>
                  <div>
                    <p className="font-bold text-white leading-tight">
                      {hasUnaccounted
                        ? `Seat ${unaccSeats.join(', ') || '?'}`
                        : 'All Accounted'}
                    </p>
                    <p className={`text-[10.5px] ${hasUnaccounted ? 'text-red-300 font-semibold' : 'text-slate-400'}`}>
                      {hasUnaccounted ? 'Unaccounted For' : 'Confirm on scene'}
                    </p>
                  </div>
                </div>
              </div>

              <img
                src="/images/rescue-seat.jpg"
                alt="Occupant seat hologram"
                className="w-20 h-20 object-contain rounded-lg mix-blend-lighten brightness-125 contrast-115 shrink-0 animate-holo-float"
              />
            </div>
          </Link>
          </Tilt3DCard>

          {/* Rescue Readiness / Offline Capsule Card */}
          <button
            type="button"
            onClick={() => void cacheVehicleCapsule(vehicle.id)}
            className="text-left rounded-2xl border border-blue-500/45 bg-[#08152E]/95 p-4 flex flex-col gap-2 hover:border-emerald-400/70 transition"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                Offline Capsule
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                  isCached ? 'bg-emerald-500 text-slate-950' : 'bg-amber-500 text-slate-950'
                }`}
              >
                {isCached ? 'Ready' : 'Tap Cache'}
              </span>
            </div>
            <p className="text-xs text-slate-200 font-semibold">
              {isCached ? 'Cached in IndexedDB' : 'Not cached locally yet'}
            </p>
            <p className="text-xs text-slate-200">
              Data Quality: <strong className="text-cyan-200 font-mono-data">{completeness.percent}%</strong> · Tap to refresh
            </p>
          </button>
        </div>
      </div>

      {/* ─── NEAT SINGLE-ROW QUICK CAR CONTROLS (zero overcrowding!) ────── */}
      <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
        <button
          type="button"
          onClick={() => setDoorsLocked((v) => !v)}
          className={`sentra-3d-btn h-10 rounded-xl px-2.5 text-[11px] font-bold inline-flex items-center justify-center gap-1.5 border ${
            doorsLocked ? 'sentra-dock-active text-white' : 'sentra-btn-glass text-slate-200'
          }`}
        >
          {doorsLocked ? <Lock className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--sentra-accent)' }} /> : <Unlock className="w-3.5 h-3.5 shrink-0" />}
          <span>{doorsLocked ? 'Locked' : 'Unlocked'}</span>
        </button>

        <button
          type="button"
          onClick={() => setLightsOn((v) => !v)}
          className={`sentra-3d-btn h-10 rounded-xl px-2.5 text-[11px] font-bold inline-flex items-center justify-center gap-1.5 border ${
            lightsOn ? 'sentra-dock-active text-white' : 'sentra-btn-glass text-slate-200'
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5 shrink-0" style={lightsOn ? { color: 'var(--sentra-accent)' } : undefined} />
          <span>Lights</span>
        </button>

        <button
          type="button"
          onClick={() => setHazardsOn((v) => !v)}
          className={`sentra-3d-btn h-10 rounded-xl px-2.5 text-[11px] font-bold inline-flex items-center justify-center gap-1.5 border ${
            hazardsOn ? 'bg-red-600/35 border-red-400 text-red-100 animate-pulse' : 'sentra-btn-glass text-slate-200'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-300" />
          <span>Hazards</span>
        </button>

        <button
          type="button"
          onClick={() => setTrunkOpen((v) => !v)}
          className={`sentra-3d-btn h-10 rounded-xl px-2.5 text-[11px] font-bold inline-flex items-center justify-center gap-1.5 border ${
            trunkOpen ? 'bg-amber-500/25 border-amber-400/80 text-amber-200' : 'sentra-btn-glass text-slate-200'
          }`}
        >
          <CarFront className="w-3.5 h-3.5 shrink-0" />
          <span>{trunkOpen ? 'Boot Open' : 'Boot'}</span>
        </button>

        <button
          type="button"
          onClick={() => setAcOn((v) => !v)}
          className={`sentra-3d-btn h-10 rounded-xl px-2.5 text-[11px] font-bold inline-flex items-center justify-center gap-1.5 border ${
            acOn ? 'sentra-dock-active text-white' : 'sentra-btn-glass text-slate-200'
          }`}
        >
          <Snowflake className="w-3.5 h-3.5 shrink-0" style={acOn ? { color: 'var(--sentra-accent)' } : undefined} />
          <span>A/C {acOn ? 'ON' : 'OFF'}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            setDriveMode((m) => (m === 'eco' ? 'comfort' : m === 'comfort' ? 'sport' : 'eco'))
          }
          className={`sentra-3d-btn h-10 rounded-xl px-2.5 text-[11px] font-bold inline-flex items-center justify-center gap-1.5 border capitalize ${
            driveMode === 'sport' ? 'bg-red-600/30 border-red-400/80 text-red-100' : 'sentra-dock-active text-white'
          }`}
        >
          <Gauge className="w-3.5 h-3.5 shrink-0" />
          <span>{driveMode}</span>
        </button>

        <button
          type="button"
          onClick={() => setMoreControlsOpen(true)}
          className="sentra-3d-btn sentra-btn-glass col-span-2 sm:col-span-1 h-10 rounded-xl px-2.5 text-[11px] font-bold inline-flex items-center justify-center gap-1.5 text-white"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--sentra-accent)' }} />
          <span>More</span>
        </button>
      </div>

      {/* ─── BOTTOM ROW: INCIDENT TIMELINE + FIRSTAID ASSIST CTA ────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* Horizontal Incident Timeline (9 cols) */}
        <div className="lg:col-span-9 rounded-2xl border border-blue-500/40 bg-[#07132A]/95 p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
              <Clock className="w-4 h-4 text-cyan-400" />
              Incident Timeline (Simulated)
            </span>
            <Link
              to="/audit"
              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="relative grid grid-cols-5 gap-2 pt-1">
            {/* Glowing Connector Line */}
            <div className="absolute top-6 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-red-500 via-blue-500 to-cyan-400 opacity-75" />

            {timeline.map((step) => {
              const Icon = step.icon;
              const ringCls =
                step.tone === 'red'
                  ? 'bg-red-600 border-red-300 shadow-[0_0_16px_rgba(239,68,68,0.6)]'
                  : step.tone === 'cyan'
                    ? 'bg-cyan-500 border-cyan-200 shadow-[0_0_16px_rgba(6,182,212,0.55)]'
                    : 'bg-blue-600 border-blue-300 shadow-[0_0_16px_rgba(59,130,246,0.55)]';
              return (
                <div key={step.label} className="relative z-10 flex flex-col items-center text-center gap-1.5">
                  <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center ${ringCls}`}>
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-xs font-bold text-white leading-tight">{step.label}</p>
                  <p className="text-[11px] font-mono-data text-slate-200">{step.time}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3D FirstAid Assist Card (3 cols) */}
        <Tilt3DCard maxTilt={8} className="lg:col-span-3 rounded-2xl border sentra-glass overflow-hidden flex flex-col">
        <Link
          to={`/assist?vehicle=${vehicle.id}`}
          className="p-4 flex flex-col justify-between gap-3 flex-1 hover:brightness-110 transition"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-red-600/90 shadow-[0_0_20px_rgba(239,68,68,0.45)] flex items-center justify-center shrink-0">
              <HeartPulse className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white leading-tight">FirstAid Assist</h2>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                Visual doodles, CPR &amp; AI guide
              </p>
            </div>
          </div>

          <span className="sentra-3d-btn w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5">
            View Guide <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </Link>
        </Tilt3DCard>
      </div>

      <CarControlsSheet
        open={moreControlsOpen}
        onClose={() => setMoreControlsOpen(false)}
        isEv={isEv}
        registration={vehicle.registration_number}
      />
    </div>
  );
}

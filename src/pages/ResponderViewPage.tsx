import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  BatteryCharging,
  CheckCircle2,
  Download,
  FileClock,
  Fuel,
  HeartPulse,
  QrCode,
  RefreshCw,
  ShieldAlert,
  Siren,
  Volume2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useSentra } from '../context/SentraContext';
import {
  computeConfigurationDelta,
  computeOccupantSummary,
  downloadJsonFile,
} from '../utils/sentraUtils';
import { DataQualityCard } from '../components/ui/DataQualityCard';
import { ThreeVehicleScene } from '../components/diagrams/ThreeVehicleScene';

export function ResponderViewPage() {
  const { vehicleId: routeVehicleId } = useParams();
  const navigate = useNavigate();

  const {
    db,
    offlineCapsules,
    pendingSync,
    isEffectivelyOffline,
    setSimulatedOffline,
    cacheVehicleCapsule,
    syncPendingQueue,
  } = useSentra();

  const activeVehicleId = routeVehicleId || db.vehicles[0]?.id;
  const cachedCapsule = offlineCapsules.find((c) => c.vehicle_id === activeVehicleId);
  const useCached = isEffectivelyOffline && Boolean(cachedCapsule);

  const vehicle = useCached
    ? cachedCapsule!.vehicle
    : db.vehicles.find((v) => v.id === activeVehicleId) ?? db.vehicles[0];
  const components = useCached
    ? cachedCapsule!.rescue_components
    : db.rescue_components.filter((c) => c.vehicle_id === vehicle?.id);
  const mods = useCached
    ? cachedCapsule!.modifications
    : db.modifications.filter((m) => m.vehicle_id === vehicle?.id);
  const seats = useCached
    ? cachedCapsule!.occupant_seats
    : db.occupant_seats.filter((s) => s.vehicle_id === vehicle?.id);
  const incident = useCached
    ? cachedCapsule?.latest_incident ?? null
    : db.incidents
        .filter((i) => i.vehicle_id === vehicle?.id)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0] ?? null;

  const baseEvents = useCached
    ? cachedCapsule?.occupant_events ?? []
    : incident
      ? db.incident_occupants.filter((io) => io.incident_id === incident.id)
      : [];

  const occSummary = computeOccupantSummary(
    seats,
    incident?.estimated_occupants ?? seats.filter((s) => s.has_declared_occupant).length,
    baseEvents
  );
  const warningMods = mods.filter((m) => computeConfigurationDelta(m).requiresResponderWarning);
  const isEv = vehicle?.propulsion_type === 'Electric' || vehicle?.propulsion_type === 'Hybrid';

  if (!vehicle) return null;

  const speakRescueSummary = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const summary = `${vehicle.registration_number}, ${vehicle.propulsion_type} vehicle. ${occSummary.headline} ${
        warningMods.length > 0
          ? `${warningMods.length} unverified configuration change reported. Confirm physically before rescue action.`
          : 'Confirm vehicle configuration physically.'
      }`;
      const u = new SpeechSynthesisUtterance(summary);
      u.rate = 0.98;
      window.speechSynthesis.speak(u);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-3.5 text-white">
      {/* Clean Dark Responder Header */}
      <div className="shrink-0 rounded-2xl border border-red-500/50 bg-[#08152E] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center shrink-0">
            <Siren className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-[10.5px] font-mono-data uppercase tracking-wider text-red-300">
              Responder View {useCached ? '· Offline Cache' : '· Live Demo'}
            </p>
            <h1 className="text-xl font-extrabold font-mono-data leading-tight">
              {vehicle.registration_number}{' '}
              <span className="font-sans font-semibold text-slate-300 text-base">
                {vehicle.manufacturer.replace(' (Demo OEM)', '')} {vehicle.model}
              </span>
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={speakRescueSummary}
            className="sentra-3d-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-cyan-500/40 bg-cyan-950/50 hover:bg-cyan-900/60 text-cyan-200 text-xs font-bold"
            title="Read aloud for hands-free responders"
          >
            <Volume2 className="w-3.5 h-3.5" /> Read Brief
          </button>
          {pendingSync.length > 0 && !isEffectivelyOffline && (
            <button
              type="button"
              onClick={() => void syncPendingQueue()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Sync ({pendingSync.length})
            </button>
          )}
          <button
            type="button"
            onClick={() => void cacheVehicleCapsule(vehicle.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-600 bg-slate-800 hover:bg-slate-700 text-xs font-bold"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            {cachedCapsule ? 'Refresh Cache' : 'Save Offline'}
          </button>
          <button
            type="button"
            onClick={() => setSimulatedOffline(!isEffectivelyOffline)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold ${
              isEffectivelyOffline
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-900 text-emerald-300 border-emerald-500/40'
            }`}
          >
            {isEffectivelyOffline ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
            {isEffectivelyOffline ? 'Go Online' : 'Test Offline'}
          </button>
        </div>
      </div>

      {/* Main Clean 2-Column Content */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Visual Car + Alerts */}
        <div className="lg:col-span-6 flex flex-col gap-3">
          <div
            className={`rounded-2xl border p-4 flex items-center gap-3 ${
              occSummary.unaccountedFor > 0
                ? 'bg-red-950/75 border-red-500/70'
                : 'bg-[#08152E] border-blue-500/40'
            }`}
          >
            <ShieldAlert className={`w-7 h-7 shrink-0 ${occSummary.unaccountedFor > 0 ? 'text-red-400' : 'text-cyan-400'}`} />
            <div>
              <p className="text-base font-extrabold">{occSummary.headline}</p>
              <button
                type="button"
                onClick={() => navigate(`/occupants?vehicle=${vehicle.id}`)}
                className="text-xs font-semibold text-cyan-300 hover:underline mt-0.5"
              >
                Update seat status →
              </button>
            </div>
          </div>

          <div className="flex-1 rounded-2xl border sentra-glass p-4 flex flex-col justify-between gap-2 overflow-hidden">
            <div className="w-full flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold" style={{ color: 'var(--sentra-accent)' }}>
                {isEv ? <BatteryCharging className="w-4 h-4" /> : <Fuel className="w-4 h-4 text-amber-400" />}
                {vehicle.propulsion_type} · Three.js 3D
              </span>
              {warningMods.length > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/60 text-amber-200 font-bold">
                  <AlertTriangle className="w-3.5 h-3.5" /> {warningMods.length} Unverified Change(s)
                </span>
              )}
            </div>

            <ThreeVehicleScene
              propulsion={vehicle.propulsion_type}
              hasLpgDelta={mods.some(
                (m) =>
                  m.declared_value.toLowerCase().includes('lpg') ||
                  m.declared_value.toLowerCase().includes('cng')
              )}
              hasUnaccounted={occSummary.unaccountedFor > 0}
              heightClass="h-56 sm:h-64"
            />

            <p className="text-xs text-slate-200 text-center">
              Sentra is an information-support tool. Confirm hazards physically before rescue action.
            </p>
          </div>
        </div>

        {/* Right: Data Quality Trust Card + Quick Actions */}
        <div className="lg:col-span-6 flex flex-col gap-3 justify-between">
          <DataQualityCard
            vehicle={vehicle}
            components={components}
            modifications={mods}
            seats={seats}
            hasEmergencyContacts={vehicle.is_demo}
            dark
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <Link
              to={`/assist?vehicle=${vehicle.id}`}
              className="sentra-3d-btn h-12 rounded-xl bg-gradient-to-b from-emerald-500 to-emerald-700 border border-emerald-300/50 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
            >
              <HeartPulse className="w-4 h-4" /> First Aid
            </Link>
            <Link
              to="/qr"
              className="sentra-3d-btn sentra-btn-glass h-12 rounded-xl text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <QrCode className="w-4 h-4" style={{ color: 'var(--sentra-accent)' }} /> QR Code
            </Link>
            <Link
              to="/audit"
              className="sentra-3d-btn sentra-btn-glass h-12 rounded-xl text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <FileClock className="w-4 h-4 text-slate-200" /> History
            </Link>
            <button
              type="button"
              onClick={() =>
                downloadJsonFile(`sentra-crash-envelope-${vehicle.registration_number}.json`, {
                  vehicle: vehicle.registration_number,
                  propulsion: vehicle.propulsion_type,
                  occupants: {
                    declared: occSummary.declaredCount,
                    located: occSummary.located,
                    unaccounted_for: occSummary.unaccountedFor,
                  },
                  unverified_changes: warningMods.map((m) => `${m.parameter}: ${m.declared_value}`),
                })
              }
              className="sentra-3d-btn sentra-btn-primary h-12 rounded-xl text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" /> Export
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

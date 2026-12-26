import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Car,
  CheckCircle2,
  GitCompare,
  PlusCircle,
  QrCode,
  ShieldCheck,
  Siren,
  Users,
  WifiOff,
} from 'lucide-react';
import { useSentra } from '../context/SentraContext';
import {
  computeConfigurationDelta,
  computeOccupantSummary,
  computeProfileCompleteness,
  formatRelativeTime,
} from '../utils/sentraUtils';
import { SectionCard, StatusBadge } from '../components/ui/Primitives';

export function DashboardPage() {
  const { db, offlineCapsules, pendingSync, user } = useSentra();

  const activeIncidents = db.incidents.filter((i) => i.status === 'active');
  const flaggedDeltas = db.modifications.filter((m) => computeConfigurationDelta(m).requiresResponderWarning);
  const recentAudit = [...db.audit_events]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono-data uppercase tracking-wider text-blue-700 font-semibold">
              {user ? `${user.role} workspace` : 'Demo Overview'}
            </span>
            <StatusBadge tone="amber" label="Demo Data" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
            Emergency Passport Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage vehicle passports, inspect unverified configuration deltas, and preview responder views.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/register"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Add Vehicle
          </Link>
          <Link
            to="/simulate"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition"
          >
            <Activity className="w-3.5 h-3.5 text-red-600" /> Simulate Crash
          </Link>
        </div>
      </div>

      {/* Live Metric Summary (all real computed values from state!) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Registered Vehicles</span>
            <Car className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-bold font-mono-data text-slate-900 mt-2">{db.vehicles.length}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">All demo-labelled records</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Safety-Relevant Deltas</span>
            <GitCompare className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-bold font-mono-data text-amber-700 mt-2">
            {flaggedDeltas.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Unverified or unknown flags</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Active Simulations</span>
            <Siren className="w-4 h-4 text-red-600" />
          </div>
          <p className="text-2xl font-bold font-mono-data text-red-700 mt-2">
            {activeIncidents.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Accessible in Responder View</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Offline Capsules</span>
            <WifiOff className="w-4 h-4 text-cyan-600" />
          </div>
          <p className="text-2xl font-bold font-mono-data text-slate-900 mt-2">
            {offlineCapsules.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {pendingSync.length} pending sync event(s)
          </p>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {[
          { to: '/register', label: 'Add Vehicle', icon: PlusCircle },
          { to: `/passport/${db.vehicles[0]?.id ?? 'veh_demo_ev_01'}`, label: 'Edit Emergency Passport', icon: ShieldCheck },
          { to: '/occupants', label: 'Manage Occupant Map', icon: Users },
          { to: '/responder', label: 'Preview Responder View', icon: Siren },
          { to: '/qr', label: 'Generate Emergency QR', icon: QrCode },
        ].map((q) => (
          <Link
            key={q.label}
            to={q.to}
            className="flex items-center gap-2.5 px-3.5 py-3 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 text-xs font-semibold text-slate-800 transition"
          >
            <q.icon className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="leading-tight">{q.label}</span>
          </Link>
        ))}
      </div>

      {/* Registered Vehicles */}
      <SectionCard
        title="Registered Vehicles"
        subtitle="Select a vehicle to open its Emergency Passport, inspect configuration deltas, or launch Responder View."
      >
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {db.vehicles.map((vehicle) => {
            const profile = db.profiles.find((p) => p.vehicle_id === vehicle.id);
            const comps = db.rescue_components.filter((c) => c.vehicle_id === vehicle.id);
            const mods = db.modifications.filter((m) => m.vehicle_id === vehicle.id);
            const seats = db.occupant_seats.filter((s) => s.vehicle_id === vehicle.id);
            const completeness = computeProfileCompleteness(vehicle, comps, mods, seats);
            const modWarnings = mods.filter((m) => computeConfigurationDelta(m).requiresResponderWarning).length;
            const latestIncident = db.incidents
              .filter((i) => i.vehicle_id === vehicle.id)
              .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
            const isCached = offlineCapsules.some((c) => c.vehicle_id === vehicle.id);

            const incEvents = latestIncident
              ? db.incident_occupants.filter((io) => io.incident_id === latestIncident.id)
              : [];
            const occSummary = latestIncident
              ? computeOccupantSummary(seats, latestIncident.estimated_occupants, incEvents)
              : null;

            return (
              <div
                key={vehicle.id}
                className="rounded-lg border border-slate-200 bg-slate-50/50 p-4 flex flex-col justify-between gap-4 hover:border-slate-300 transition"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-data text-sm font-bold text-slate-900 bg-white border border-slate-300 px-2 py-0.5 rounded">
                          {vehicle.registration_number}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#090E1A] text-cyan-300">
                          {vehicle.propulsion_type}
                        </span>
                        {isCached && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-800">
                            <CheckCircle2 className="w-3 h-3" /> Cached Offline
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-1.5">
                        {vehicle.manufacturer} {vehicle.model}{' '}
                        <span className="font-normal text-slate-500">({vehicle.manufacturing_year})</span>
                      </h3>
                      <p className="text-xs text-slate-500">
                        {vehicle.variant} · {vehicle.seating_capacity} seats · Passport v
                        {profile?.profile_version ?? 1}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                        Completeness
                      </p>
                      <p className="text-lg font-bold font-mono-data text-slate-900">
                        {completeness.percent}%
                      </p>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all"
                      style={{ width: `${completeness.percent}%` }}
                    />
                  </div>

                  {/* Status flags */}
                  <div className="flex flex-wrap gap-2">
                    {modWarnings > 0 ? (
                      <StatusBadge
                        tone="amber"
                        label={`${modWarnings} Unverified / Unknown Delta${modWarnings > 1 ? 's' : ''}`}
                      />
                    ) : (
                      <StatusBadge tone="info" label="No Unverified Deltas" />
                    )}

                    {latestIncident && latestIncident.status === 'active' && occSummary && occSummary.unaccountedFor > 0 && (
                      <StatusBadge
                        tone="urgent"
                        label={`${occSummary.unaccountedFor} Occupant${occSummary.unaccountedFor > 1 ? 's' : ''} Unaccounted`}
                      />
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200">
                  <span className="text-[11px] text-slate-500">
                    Updated {formatRelativeTime(profile?.updated_at)}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      to={`/passport/${vehicle.id}`}
                      className="px-2.5 py-1.5 rounded text-xs font-semibold border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 transition"
                    >
                      Passport
                    </Link>
                    <Link
                      to={`/configuration?vehicle=${vehicle.id}`}
                      className="px-2.5 py-1.5 rounded text-xs font-semibold border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 transition"
                    >
                      Delta Intel
                    </Link>
                    <Link
                      to={`/responder/${vehicle.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-semibold bg-[#090E1A] text-white hover:bg-slate-800 transition"
                    >
                      Responder <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>

      {/* Bottom split: Incident Activity & Recent Audit */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <SectionCard
            title="Recent Incident Activity"
            subtitle="Simulated crash scenarios linked to frozen passport snapshots."
            action={
              <Link to="/simulate" className="text-xs font-semibold text-blue-700 hover:underline">
                New Simulation
              </Link>
            }
          >
            <div className="space-y-3">
              {db.incidents.slice(0, 4).map((inc) => {
                const events = db.incident_occupants.filter((io) => io.incident_id === inc.id);
                const summary = computeOccupantSummary(
                  inc.vehicle_snapshot.occupant_seats,
                  inc.estimated_occupants,
                  events
                );
                return (
                  <Link
                    key={inc.id}
                    to={`/responder/${inc.vehicle_id}?incident=${inc.id}`}
                    className="block rounded-lg border border-slate-200 p-3.5 hover:border-blue-400 transition"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-data text-xs font-bold text-slate-900">
                        {inc.id} · {inc.vehicle_snapshot.vehicle.registration_number}
                      </span>
                      <StatusBadge
                        tone={summary.unaccountedFor > 0 ? 'urgent' : 'info'}
                        label={
                          summary.unaccountedFor > 0
                            ? `${summary.unaccountedFor} Unaccounted`
                            : 'All Reported Located'
                        }
                      />
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{inc.location}</p>
                    <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5">
                      <AlertTriangle className="w-3 h-3 text-amber-500" />
                      Simulated · Passport v{inc.profile_version_snapshot} ·{' '}
                      {formatRelativeTime(inc.timestamp)}
                    </p>
                  </Link>
                );
              })}
            </div>
          </SectionCard>
        </div>

        <div className="lg:col-span-6">
          <SectionCard
            title="Recent Profile Changes & Audit"
            subtitle="Append-only Rescue Trace across configuration, access, and incident events."
            action={
              <Link to="/audit" className="text-xs font-semibold text-blue-700 hover:underline">
                Full Trace
              </Link>
            }
          >
            <ul className="divide-y divide-slate-100">
              {recentAudit.map((ev) => (
                <li key={ev.id} className="py-2.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">{ev.action}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {ev.actor} {ev.new_value ? `· ${ev.new_value}` : ''}
                    </p>
                  </div>
                  <span className="text-[10.5px] font-mono-data text-slate-400 shrink-0">
                    {formatRelativeTime(ev.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

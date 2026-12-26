import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  Lock,
  QrCode,
  ShieldCheck,
  Siren,
  Users,
  WifiOff,
} from 'lucide-react';
import { useSentra } from '../context/SentraContext';
import {
  computeConfigurationDelta,
  computeProfileCompleteness,
  formatTimestamp,
  getParameterLabel,
} from '../utils/sentraUtils';
import {
  DisclaimerBanner,
  EmptyState,
  SectionCard,
  StatusBadge,
  VerificationBadge,
} from '../components/ui/Primitives';
import { VehicleSchematic } from '../components/diagrams/VehicleSchematic';
import { OccupantSeatMap } from '../components/diagrams/OccupantSeatMap';
import { DataQualityCard } from '../components/ui/DataQualityCard';

export function PassportPage() {
  const { vehicleId } = useParams();
  const navigate = useNavigate();
  const { db, offlineCapsules, cacheVehicleCapsule, toggleQrPrivacy } = useSentra();

  const vehicle =
    db.vehicles.find((v) => v.id === vehicleId) ?? db.vehicles[0] ?? null;

  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const access = vehicle
    ? db.emergency_access.find((a) => a.vehicle_id === vehicle.id && a.active)
    : undefined;

  useEffect(() => {
    if (!access) return;
    const scanUrl = `${window.location.origin}/#/scan/${access.opaque_token}`;
    QRCode.toDataURL(scanUrl, {
      width: 220,
      margin: 1,
      color: { dark: '#090E1A', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [access]);

  if (!vehicle) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="No vehicle passport found"
        description="Register a vehicle to create its digital Vehicle Emergency Passport."
        action={
          <Link to="/register" className="px-4 py-2 rounded-md bg-blue-600 text-white text-xs font-semibold">
            Register Vehicle
          </Link>
        }
      />
    );
  }

  const profile = db.profiles.find((p) => p.vehicle_id === vehicle.id);
  const components = db.rescue_components.filter((c) => c.vehicle_id === vehicle.id);
  const mods = db.modifications.filter((m) => m.vehicle_id === vehicle.id);
  const seats = db.occupant_seats.filter((s) => s.vehicle_id === vehicle.id);
  const completeness = computeProfileCompleteness(vehicle, components, mods, seats);
  const cachedCapsule = offlineCapsules.find((c) => c.vehicle_id === vehicle.id);
  const declaredCount = seats.filter((s) => s.has_declared_occupant).length;

  return (
    <div className="space-y-6">
      {/* Top Bar with Vehicle Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono-data uppercase tracking-wider text-blue-700 font-semibold">
              Vehicle Emergency Passport · v{profile?.profile_version ?? 1}
            </span>
            <StatusBadge tone="amber" label="Demo Record" />
            {cachedCapsule && <StatusBadge tone="info" label="Offline Capsule Ready" />}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            {vehicle.manufacturer} {vehicle.model}{' '}
            <span className="font-mono-data text-slate-500 font-semibold text-xl">
              {vehicle.registration_number}
            </span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={vehicle.id}
            onChange={(e) => navigate(`/passport/${e.target.value}`)}
            aria-label="Switch registered vehicle"
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {db.vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.registration_number} — {v.propulsion_type}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void cacheVehicleCapsule(vehicle.id)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition"
          >
            <Download className="w-3.5 h-3.5 text-cyan-600" />
            Cache Offline Capsule
          </button>
          <Link
            to={`/responder/${vehicle.id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#090E1A] hover:bg-slate-800 text-white text-xs font-semibold transition"
          >
            <Siren className="w-3.5 h-3.5 text-red-400" />
            Responder View
          </Link>
        </div>
      </div>

      {/* Section 1: Vehicle Identity */}
      <SectionCard
        title="1. Vehicle Identity"
        subtitle="Core identity record and passport freshness metadata."
        action={
          <span className="text-xs font-mono-data font-bold text-slate-700">
            Completeness: {completeness.percent}%
          </span>
        }
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          {[
            { label: 'Registration', value: vehicle.registration_number, mono: true },
            { label: 'VIN (Demo)', value: vehicle.vin || 'Not supplied', mono: true },
            { label: 'Model / Variant', value: `${vehicle.model} ${vehicle.variant}` },
            { label: 'Year', value: String(vehicle.manufacturing_year), mono: true },
            { label: 'Baseline Propulsion', value: vehicle.propulsion_type },
            { label: 'Seating Capacity', value: `${vehicle.seating_capacity} seats` },
          ].map((f) => (
            <div key={f.label} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                {f.label}
              </p>
              <p className={`mt-1 font-bold text-slate-900 break-all ${f.mono ? 'font-mono-data' : ''}`}>
                {f.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {completeness.checks.map((c) => (
            <span
              key={c.label}
              className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded border ${
                c.done
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-slate-100 border-slate-200 text-slate-500'
              }`}
            >
              <CheckCircle2 className={`w-3 h-3 ${c.done ? 'text-emerald-600' : 'text-slate-400'}`} />
              {c.label}
            </span>
          ))}
        </div>
      </SectionCard>

      {/* Section 2: Manufacturer Rescue Intelligence */}
      <SectionCard
        title="2. Manufacturer Rescue Intelligence"
        subtitle="Only source-backed information is marked verified. Unavailable or demo placeholder fields are labelled explicitly."
      >
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p>
            <strong>Honesty Notice:</strong> Rescue component zones shown below for this demo vehicle are{' '}
            <strong>illustrative placeholders</strong>. Where official OEM rescue sheets have not been
            attached, fields state &ldquo;Not available in current verified source.&rdquo;
          </p>
        </div>

        <VehicleSchematic
          propulsion={vehicle.propulsion_type}
          components={components}
          modifications={mods}
        />
      </SectionCard>

      {/* Section 3: Vehicle-Specific Configuration */}
      <SectionCard
        title="3. Vehicle-Specific Configuration & Declared Deltas"
        subtitle="Individual vehicle declarations compared against manufacturer baseline."
        action={
          <Link
            to={`/configuration?vehicle=${vehicle.id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
          >
            Open Configuration Delta Engine <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[10.5px] uppercase tracking-wider text-slate-500">
                <th className="py-2 pr-3 font-semibold">Parameter / Item</th>
                <th className="py-2 px-3 font-semibold">Baseline</th>
                <th className="py-2 px-3 font-semibold">Vehicle Declaration</th>
                <th className="py-2 px-3 font-semibold">Verification</th>
                <th className="py-2 pl-3 font-semibold">Declared Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mods.map((mod) => {
                const delta = computeConfigurationDelta(mod);
                return (
                  <tr key={mod.id} className={delta.requiresResponderWarning ? 'bg-amber-50/50' : ''}>
                    <td className="py-3 pr-3">
                      <p className="font-bold text-slate-900">{mod.modification_type}</p>
                      <p className="text-[11px] text-slate-500">{getParameterLabel(mod.parameter)}</p>
                    </td>
                    <td className="py-3 px-3 text-slate-700">{mod.baseline_value}</td>
                    <td className="py-3 px-3">
                      <span className="font-semibold text-slate-900">{mod.declared_value}</span>
                      {mod.supporting_document && (
                        <p className="text-[10.5px] text-blue-700 mt-0.5">
                          Doc: {mod.supporting_document.name}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <VerificationBadge status={mod.verification_status} short />
                    </td>
                    <td className="py-3 pl-3 font-mono-data text-[11px] text-slate-500 whitespace-nowrap">
                      {formatTimestamp(mod.declared_at)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Section 4 & 5 Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <SectionCard
            title="4. Occupant Context"
            subtitle={`${declaredCount} declared occupant(s) out of ${vehicle.seating_capacity} seats.`}
            action={
              <Link
                to={`/occupants?vehicle=${vehicle.id}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
              >
                <Users className="w-3.5 h-3.5" /> Edit Seat Map
              </Link>
            }
          >
            <OccupantSeatMap
              seats={seats}
              hidePersonalLabels={profile?.privacy_hide_occupant_labels_in_qr}
              mode="owner"
            />
            <div className="mt-4 flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-start gap-2">
                <Lock className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-slate-800">QR Scope Privacy Control</p>
                  <p className="text-[11px] text-slate-500">
                    Hide optional occupant labels in QR-scoped emergency previews (retains seat count &amp; child-seat flags).
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(profile?.privacy_hide_occupant_labels_in_qr)}
                onChange={(e) => toggleQrPrivacy(vehicle.id, e.target.checked)}
                className="w-4 h-4 accent-blue-600 cursor-pointer"
                aria-label="Hide optional occupant labels in QR scope"
              />
            </div>
          </SectionCard>
        </div>

        <div className="lg:col-span-5">
          <SectionCard
            title="5. Emergency Access"
            subtitle="Opaque QR token with zero personal data encoded."
            action={
              <Link to="/qr" className="text-xs font-semibold text-blue-700 hover:underline">
                Manage QR
              </Link>
            }
          >
            <div className="flex flex-col items-center text-center gap-3">
              {qrDataUrl ? (
                <div className="p-3 bg-white border border-slate-200 rounded-lg shadow-sm">
                  <img src={qrDataUrl} alt="Vehicle Emergency QR Code" className="w-44 h-44" />
                </div>
              ) : (
                <div className="w-44 h-44 rounded-lg bg-slate-100 flex items-center justify-center">
                  <QrCode className="w-10 h-10 text-slate-400" />
                </div>
              )}

              <div className="w-full text-left space-y-2 text-xs">
                <div className="rounded border border-slate-200 bg-slate-50 p-2.5">
                  <p className="text-[10px] uppercase font-semibold text-slate-500">
                    Encoded Opaque Token
                  </p>
                  <p className="font-mono-data font-semibold text-slate-900 mt-0.5 break-all">
                    {access?.opaque_token ?? 'Not issued'}
                  </p>
                </div>

                <div className="rounded border border-slate-200 bg-slate-50 p-2.5 flex items-center justify-between">
                  <span className="text-slate-600">Profile Freshness</span>
                  <span className="font-mono-data font-semibold text-slate-900">
                    {formatTimestamp(profile?.updated_at)}
                  </span>
                </div>

                <div className="rounded border border-slate-200 bg-slate-50 p-2.5 flex items-center justify-between">
                  <span className="text-slate-600 flex items-center gap-1">
                    <WifiOff className="w-3.5 h-3.5" /> Offline Capsule
                  </span>
                  <span className={`font-semibold ${cachedCapsule ? 'text-emerald-700' : 'text-amber-700'}`}>
                    {cachedCapsule ? `Cached (v${cachedCapsule.profile_version})` : 'Not cached yet'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 w-full pt-1">
                <Link
                  to={`/scan/${access?.opaque_token ?? ''}`}
                  className="py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 transition"
                >
                  Simulate Scan
                </Link>
                <Link
                  to={`/responder/${vehicle.id}`}
                  className="py-2 rounded-md bg-[#090E1A] hover:bg-slate-800 text-white text-xs font-semibold transition"
                >
                  Responder Preview
                </Link>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>

      <DataQualityCard
        vehicle={vehicle}
        components={components}
        modifications={mods}
        seats={seats}
        hasEmergencyContacts={vehicle.is_demo}
      />

      <DisclaimerBanner />
    </div>
  );
}

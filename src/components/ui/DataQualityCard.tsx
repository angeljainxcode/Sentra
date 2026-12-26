import { CheckCircle2, AlertTriangle, HelpCircle, Info } from 'lucide-react';
import type {
  OccupantSeat,
  RescueComponent,
  Vehicle,
  VehicleModification,
} from '../../types/sentra';
import { computeConfigurationDelta } from '../../utils/sentraUtils';

interface DataQualityRow {
  field: string;
  status: 'Verified' | 'Owner Reported' | 'Unverified' | 'Not updated' | 'Unknown';
  tone: 'info' | 'amber' | 'unknown';
  detail: string;
}

interface DataQualityCardProps {
  vehicle: Vehicle;
  components: RescueComponent[];
  modifications: VehicleModification[];
  seats: OccupantSeat[];
  hasEmergencyContacts?: boolean;
  dark?: boolean;
}

export function DataQualityCard({
  vehicle,
  components,
  modifications,
  seats,
  hasEmergencyContacts = false,
  dark = false,
}: DataQualityCardProps) {
  const isEv = vehicle.propulsion_type === 'Electric' || vehicle.propulsion_type === 'Hybrid';

  const powerComp = components.find((c) =>
    isEv ? c.component_type === 'hv_battery' : c.component_type === 'fuel_storage'
  );
  const airbagComp = components.find((c) => c.component_type === 'airbag');
  const flaggedMods = modifications.filter((m) => computeConfigurationDelta(m).requiresResponderWarning);
  const hasOccupants = seats.some((s) => s.has_declared_occupant);

  const statusForComp = (comp: RescueComponent | undefined): { status: DataQualityRow['status']; tone: DataQualityRow['tone']; detail: string } => {
    if (!comp || comp.verification_status === 'unknown') {
      return {
        status: 'Unknown',
        tone: 'unknown',
        detail: 'Verified OEM source not yet added',
      };
    }
    if (comp.verification_status === 'manufacturer_verified' || comp.verification_status === 'responder_confirmed') {
      return {
        status: 'Verified',
        tone: 'info',
        detail: comp.source_document,
      };
    }
    return {
      status: 'Unverified',
      tone: 'amber',
      detail: comp.is_illustrative ? 'Illustrative demo reference' : 'Owner-reported entry',
    };
  };

  const rows: DataQualityRow[] = [
    {
      field: 'Vehicle identity',
      status: vehicle.vin ? 'Verified' : 'Owner Reported',
      tone: vehicle.vin ? 'info' : 'amber',
      detail: vehicle.vin ? `${vehicle.registration_number} · VIN present` : `${vehicle.registration_number} · VIN missing`,
    },
    {
      field: isEv ? 'Battery information' : 'Fuel tank information',
      ...statusForComp(powerComp),
    },
    {
      field: 'Airbag information',
      ...statusForComp(airbagComp),
    },
    {
      field: 'Modifications / deltas',
      status: flaggedMods.length > 0 ? 'Unverified' : 'Verified',
      tone: flaggedMods.length > 0 ? 'amber' : 'info',
      detail:
        flaggedMods.length > 0
          ? `${flaggedMods.length} change(s) need verification`
          : 'No unverified differences declared',
    },
    {
      field: 'Occupant information',
      status: hasOccupants ? 'Owner Reported' : 'Not updated',
      tone: hasOccupants ? 'amber' : 'unknown',
      detail: hasOccupants
        ? `${seats.filter((s) => s.has_declared_occupant).length} declared seat(s) · confirm on scene`
        : 'No declared occupant context',
    },
    {
      field: 'Emergency contacts',
      status: hasEmergencyContacts ? 'Owner Reported' : 'Not updated',
      tone: hasEmergencyContacts ? 'info' : 'unknown',
      detail: hasEmergencyContacts ? 'Demo contact linked to Crash Envelope' : 'Not supplied',
    },
  ];

  const verifiedCount = rows.filter((r) => r.tone === 'info').length;
  const scorePct = Math.round((verifiedCount / rows.length) * 100);

  return (
    <div
      className={`rounded-xl border p-4 space-y-3 ${
        dark ? 'bg-[#0D1526] border-slate-700/80 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className={`text-[10px] font-mono-data uppercase tracking-wider font-semibold ${dark ? 'text-cyan-400' : 'text-blue-700'}`}>
            Innovation 5 · Trust Breakdown
          </p>
          <h3 className="text-sm font-bold mt-0.5">Emergency Data Quality Score</h3>
        </div>
        <div className="text-right">
          <span className={`font-mono-data text-lg font-extrabold ${scorePct >= 67 ? (dark ? 'text-cyan-300' : 'text-blue-700') : dark ? 'text-amber-300' : 'text-amber-700'}`}>
            {scorePct}%
          </span>
          <p className={`text-[10px] ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
            {verifiedCount}/{rows.length} reliable
          </p>
        </div>
      </div>

      <div className={`divide-y text-xs ${dark ? 'divide-slate-800' : 'divide-slate-100'}`}>
        {rows.map((row) => {
          const Icon =
            row.tone === 'info' ? CheckCircle2 : row.tone === 'amber' ? AlertTriangle : HelpCircle;
          const badgeClass =
            row.tone === 'info'
              ? dark
                ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                : 'bg-blue-50 text-blue-800 border-blue-200'
              : row.tone === 'amber'
                ? dark
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-amber-50 text-amber-900 border-amber-200'
                : dark
                  ? 'bg-slate-800 text-slate-300 border-slate-700'
                  : 'bg-slate-100 text-slate-600 border-slate-200';

          return (
            <div key={row.field} className="py-2 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold">{row.field}</p>
                <p className={`text-[10.5px] truncate ${dark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {row.detail}
                </p>
              </div>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10.5px] font-semibold whitespace-nowrap shrink-0 ${badgeClass}`}>
                <Icon className="w-3 h-3" />
                {row.status}
              </span>
            </div>
          );
        })}
      </div>

      <p className={`flex items-start gap-1.5 text-[10.5px] pt-1 border-t ${dark ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'}`}>
        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
        <span>
          Data-quality indicator telling responders what can be trusted — not a prediction of survival or crash severity.
        </span>
      </p>
    </div>
  );
}

import type {
  IncidentOccupant,
  ModificationParameter,
  OccupantSeat,
  OccupantStatus,
  RescueComponent,
  Vehicle,
  VehicleModification,
  VerificationStatus,
} from '../types/sentra';

export function generateId(prefix: string): string {
  const rand = crypto.getRandomValues(new Uint8Array(4));
  const hex = Array.from(rand, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${hex.toUpperCase()}`;
}

export function generateOpaqueToken(): string {
  const rand = crypto.getRandomValues(new Uint8Array(12));
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const body = Array.from(rand, (b) => chars[b % chars.length]).join('');
  return `stk_${body}`;
}

export function formatTimestamp(iso: string | null | undefined): string {
  if (!iso) return 'Not available';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Invalid date';
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatRelativeTime(iso: string | null | undefined): string {
  if (!iso) return 'Unknown';
  const diffMs = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diffMs)) return 'Unknown';
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return 'Just now';
  if (min < 60) return `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function buildSeatsForCapacity(vehicleId: string, capacity: number): OccupantSeat[] {
  const mk = (
    seat_position: string,
    seat_label: string,
    row: number,
    col: number,
    has_declared_occupant = false
  ): OccupantSeat => ({
    id: `${vehicleId}_seat_${seat_position}`,
    vehicle_id: vehicleId,
    seat_position,
    seat_label,
    row,
    col,
    optional_label: '',
    child_seat_status: 'none',
    assistance_note: '',
    has_declared_occupant,
  });

  if (capacity <= 2) {
    return [mk('FL', 'Driver', 1, 1, true), mk('FR', 'Front Passenger', 1, 3)];
  }
  if (capacity <= 4) {
    return [
      mk('FL', 'Driver', 1, 1, true),
      mk('FR', 'Front Passenger', 1, 3),
      mk('RL', 'Rear Left', 2, 1),
      mk('RR', 'Rear Right', 2, 3),
    ];
  }
  if (capacity === 5) {
    return [
      mk('FL', 'Driver', 1, 1, true),
      mk('FR', 'Front Passenger', 1, 3),
      mk('RL', 'Rear Left', 2, 1),
      mk('RC', 'Rear Centre', 2, 2),
      mk('RR', 'Rear Right', 2, 3),
    ];
  }
  if (capacity === 6) {
    return [
      mk('FL', 'Driver', 1, 1, true),
      mk('FR', 'Front Passenger', 1, 3),
      mk('R2L', 'Row 2 Left', 2, 1),
      mk('R2R', 'Row 2 Right', 2, 3),
      mk('R3L', 'Row 3 Left', 3, 1),
      mk('R3R', 'Row 3 Right', 3, 3),
    ];
  }
  if (capacity === 7) {
    return [
      mk('FL', 'Driver', 1, 1, true),
      mk('FR', 'Front Passenger', 1, 3),
      mk('R2L', 'Row 2 Left', 2, 1),
      mk('R2C', 'Row 2 Centre', 2, 2),
      mk('R2R', 'Row 2 Right', 2, 3),
      mk('R3L', 'Row 3 Left', 3, 1),
      mk('R3R', 'Row 3 Right', 3, 3),
    ];
  }
  return [
    mk('FL', 'Driver', 1, 1, true),
    mk('FR', 'Front Passenger', 1, 3),
    mk('R2L', 'Row 2 Left', 2, 1),
    mk('R2C', 'Row 2 Centre', 2, 2),
    mk('R2R', 'Row 2 Right', 2, 3),
    mk('R3L', 'Row 3 Left', 3, 1),
    mk('R3C', 'Row 3 Centre', 3, 2),
    mk('R3R', 'Row 3 Right', 3, 3),
  ];
}

export function getVerificationMeta(status: VerificationStatus) {
  switch (status) {
    case 'manufacturer_verified':
      return {
        label: 'Manufacturer Verified',
        shortLabel: 'OEM Verified',
        tone: 'info' as const,
        description: 'Backed by manufacturer reference source documentation.',
      };
    case 'responder_confirmed':
      return {
        label: 'Responder Confirmed',
        shortLabel: 'Responder Confirmed',
        tone: 'info' as const,
        description: 'Physically confirmed by an authorised responder during an incident.',
      };
    case 'owner_reported':
      return {
        label: 'Owner Reported',
        shortLabel: 'Unverified · Owner',
        tone: 'amber' as const,
        description: 'Declared by the vehicle owner. Not independently verified.',
      };
    case 'incident_reported':
      return {
        label: 'Incident Reported',
        shortLabel: 'Incident Report',
        tone: 'amber' as const,
        description: 'Reported during an emergency incident. Confirm on scene.',
      };
    case 'unknown':
    default:
      return {
        label: 'Unknown',
        shortLabel: 'Unknown',
        tone: 'unknown' as const,
        description: 'Information is unavailable or not yet confirmed in Sentra.',
      };
  }
}

export function getParameterLabel(param: ModificationParameter): string {
  const map: Record<ModificationParameter, string> = {
    propulsion: 'Propulsion',
    seating: 'Seating Capacity',
    battery: 'Battery / HV System',
    fuel_storage: 'Fuel Storage',
    structural: 'Structural / Frame',
    electrical: 'Auxiliary Electrical',
    restraint: 'Airbags / Restraints',
    other: 'Other Configuration',
  };
  return map[param] || param;
}

export function computeConfigurationDelta(mod: VehicleModification) {
  const norm = (s: string) => s.trim().toLowerCase();
  const base = norm(mod.baseline_value);
  const decl = norm(mod.declared_value);

  const isUnknown =
    decl === '' || decl === 'unknown' || decl === 'not available' || mod.verification_status === 'unknown';
  const hasDifference = !isUnknown && base !== decl && decl !== 'no declared change';
  const isUnverified =
    mod.verification_status === 'owner_reported' ||
    mod.verification_status === 'incident_reported' ||
    mod.verification_status === 'unknown';

  const requiresResponderWarning =
    (hasDifference && mod.safety_relevant && isUnverified) || (isUnknown && mod.safety_relevant);

  return {
    isUnknown,
    hasDifference,
    isUnverified,
    requiresResponderWarning,
  };
}

export function computeProfileCompleteness(
  vehicle: Vehicle,
  components: RescueComponent[],
  modifications: VehicleModification[],
  seats: OccupantSeat[]
): { percent: number; missing: string[]; checks: { label: string; done: boolean }[] } {
  const hasVin = Boolean(vehicle.vin && vehicle.vin.trim().length >= 8);
  const hasComponents = components.length >= 2;
  const hasVerifiedOrSource = components.some(
    (c) => c.verification_status === 'manufacturer_verified' || c.source_document.trim().length > 0
  );
  const hasConfigReview = modifications.length > 0;
  const hasDeclaredOccupants = seats.some((s) => s.has_declared_occupant);

  const checks = [
    { label: 'Core vehicle identity & registration', done: Boolean(vehicle.registration_number) },
    { label: 'VIN reference recorded', done: hasVin },
    { label: 'Rescue component entries mapped', done: hasComponents },
    { label: 'Source document reference attached', done: hasVerifiedOrSource },
    { label: 'Configuration baseline checked', done: hasConfigReview },
    { label: 'Occupant seating context defined', done: hasDeclaredOccupants },
  ];

  const doneCount = checks.filter((c) => c.done).length;
  const percent = Math.round((doneCount / checks.length) * 100);
  const missing = checks.filter((c) => !c.done).map((c) => c.label);

  return { percent, missing, checks };
}

/**
 * Computes the latest status per seat without overwriting historical events.
 * Every IncidentOccupant record is preserved append-only.
 */
export function resolveLatestOccupantStatuses(events: IncidentOccupant[]): Map<string, IncidentOccupant> {
  const map = new Map<string, IncidentOccupant>();
  const sorted = [...events].sort(
    (a, b) => new Date(a.observed_at).getTime() - new Date(b.observed_at).getTime()
  );
  for (const ev of sorted) {
    map.set(ev.seat_position, ev);
  }
  return map;
}

export function computeOccupantSummary(
  seats: OccupantSeat[],
  estimatedOccupants: number,
  events: IncidentOccupant[]
) {
  const declaredCount = seats.filter((s) => s.has_declared_occupant).length;
  const latestMap = resolveLatestOccupantStatuses(events);

  let located = 0;
  let explicitUnaccounted = 0;
  let explicitUnknown = 0;

  latestMap.forEach((ev) => {
    if (ev.status === 'located') located += 1;
    else if (ev.status === 'unaccounted') explicitUnaccounted += 1;
    else explicitUnknown += 1;
  });

  const referenceTotal = Math.max(estimatedOccupants, declaredCount);
  const unaccountedFor = Math.max(0, referenceTotal - located);
  const hasDiscrepancy = estimatedOccupants !== declaredCount;

  const headline =
    unaccountedFor > 0
      ? `${unaccountedFor} ${unaccountedFor === 1 ? 'occupant' : 'occupants'} unaccounted for — reported by incident source; status not independently confirmed.`
      : located > 0
        ? `All ${located} reported occupants marked located. Confirm physically on scene.`
        : 'Occupant status unknown. Physical verification required.';

  return {
    declaredCount,
    estimatedOccupants,
    referenceTotal,
    located,
    explicitUnaccounted,
    explicitUnknown,
    unaccountedFor,
    hasDiscrepancy,
    latestMap,
    headline,
  };
}

export function getOccupantStatusMeta(status: OccupantStatus | undefined) {
  switch (status) {
    case 'located':
      return {
        label: 'Located',
        tone: 'info' as const,
        description: 'Reported located by source.',
      };
    case 'unaccounted':
      return {
        label: 'Unaccounted For',
        tone: 'urgent' as const,
        description: 'Not yet confirmed located. Do not assume absent.',
      };
    case 'unknown':
    default:
      return {
        label: 'Status Unknown',
        tone: 'unknown' as const,
        description: 'No verified observation recorded yet.',
      };
  }
}

export function downloadJsonFile(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

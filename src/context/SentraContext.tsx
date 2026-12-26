import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createSeedDatabase, SEED_VERSION } from '../data/seedData';
import {
  clearAllOfflineData,
  enqueuePendingSync,
  listOfflineCapsules,
  listPendingSyncItems,
  removePendingSyncItem,
  saveOfflineCapsule,
} from '../services/offlineCapsule';
import type {
  AuditCategory,
  AuditEvent,
  AuthUser,
  ChildSeatStatus,
  Incident,
  IncidentOccupant,
  ModificationParameter,
  OccupantSeat,
  OccupantStatus,
  OfflineCapsule,
  PendingSyncItem,
  PropulsionType,
  SentraDatabaseState,
  SupportingDocument,
  UserRole,
  VehicleCategory,
  VehicleModification,
  VerificationStatus,
} from '../types/sentra';
import {
  buildSeatsForCapacity,
  generateId,
  generateOpaqueToken,
} from '../utils/sentraUtils';

const STORAGE_KEY = 'sentra_db_state_v1';
const AUTH_KEY = 'sentra_auth_user_v1';
const OFFLINE_SIM_KEY = 'sentra_simulated_offline_v1';

export interface ToastMessage {
  id: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}

export interface RegisterVehicleInput {
  registration_number: string;
  vin: string;
  manufacturer: string;
  model: string;
  variant: string;
  manufacturing_year: number;
  propulsion_type: PropulsionType;
  seating_capacity: number;
  vehicle_category: VehicleCategory;
  body_color?: string;
  declared_occupant_count?: number;
  declared_propulsion_note?: string;
}

export interface AddModificationInput {
  vehicle_id: string;
  parameter: ModificationParameter;
  modification_type: string;
  baseline_value: string;
  declared_value: string;
  safety_relevant: boolean;
  safety_note: string;
  supporting_document?: SupportingDocument | null;
}

export interface CreateIncidentInput {
  vehicle_id: string;
  location: string;
  estimated_occupants: number;
  incident_note: string;
  connectivity_status: 'online' | 'offline';
  initial_located_seats: string[];
  initial_unaccounted_seats: string[];
}

export interface RecordOccupantInput {
  incident_id: string;
  vehicle_id: string;
  seat_position: string;
  occupant_label?: string;
  status: OccupantStatus;
  note?: string;
  is_correction?: boolean;
  observation_source?: string;
}

interface SentraContextValue {
  db: SentraDatabaseState;
  user: AuthUser | null;
  isSimulatedOffline: boolean;
  isBrowserOffline: boolean;
  isEffectivelyOffline: boolean;
  offlineCapsules: OfflineCapsule[];
  pendingSync: PendingSyncItem[];
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;

  // Auth
  signInDemo: (role: UserRole) => void;
  signInLocal: (email: string, name: string, role: UserRole) => void;
  signOut: () => void;

  // Connectivity & Offline Capsule
  setSimulatedOffline: (offline: boolean) => void;
  cacheVehicleCapsule: (vehicleId: string) => Promise<void>;
  syncPendingQueue: () => Promise<{ synced: number; skippedDuplicates: number }>;

  // Domain actions
  registerVehicle: (input: RegisterVehicleInput) => string;
  addModification: (input: AddModificationInput) => void;
  updateModificationVerification: (
    modId: string,
    status: VerificationStatus,
    verifiedValue?: string,
    note?: string
  ) => void;
  attachModificationDocument: (modId: string, doc: SupportingDocument) => void;
  updateSeatContext: (
    vehicleId: string,
    seatPosition: string,
    patch: {
      has_declared_occupant: boolean;
      optional_label: string;
      child_seat_status: ChildSeatStatus;
      assistance_note: string;
    }
  ) => void;
  toggleQrPrivacy: (vehicleId: string, hideLabels: boolean) => void;
  rotateEmergencyToken: (vehicleId: string) => string;
  logQrAccess: (vehicleId: string, token: string, viaOffline: boolean) => void;
  createSimulatedIncident: (input: CreateIncidentInput) => string;
  recordOccupantObservation: (input: RecordOccupantInput) => Promise<{ queuedOffline: boolean }>;
  resolveIncident: (incidentId: string) => void;
  resetDemoData: () => Promise<void>;
}

const SentraContext = createContext<SentraContextValue | null>(null);

function loadInitialDb(): SentraDatabaseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedDatabase();
    const parsed = JSON.parse(raw) as SentraDatabaseState;
    if (!parsed || parsed.version !== SEED_VERSION || !Array.isArray(parsed.vehicles)) {
      return createSeedDatabase();
    }
    return parsed;
  } catch {
    return createSeedDatabase();
  }
}

function loadInitialAuth(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export const DEMO_USERS: Record<UserRole, AuthUser> = {
  owner: {
    id: 'usr_demo_owner',
    name: 'Arjun Menon',
    email: 'arjun.menon@demo.sentra.local',
    role: 'owner',
    organization: 'Demo Vehicle Owner',
    is_demo: true,
  },
  responder: {
    id: 'usr_demo_responder',
    name: 'Capt. Meera Rao',
    email: 'meera.rao@demo-rescue.sentra.local',
    role: 'responder',
    organization: 'Demo Fire & Rescue Unit 4',
    is_demo: true,
  },
  admin: {
    id: 'usr_demo_admin',
    name: 'Rohan Deshmukh',
    email: 'admin@demo.sentra.local',
    role: 'admin',
    organization: 'Sentra Verification Desk (Demo)',
    is_demo: true,
  },
};

export function SentraProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<SentraDatabaseState>(loadInitialDb);
  const [user, setUser] = useState<AuthUser | null>(loadInitialAuth);
  const [isSimulatedOffline, setIsSimulatedOfflineState] = useState<boolean>(() => {
    try {
      return localStorage.getItem(OFFLINE_SIM_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [isBrowserOffline, setIsBrowserOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [offlineCapsules, setOfflineCapsules] = useState<OfflineCapsule[]>([]);
  const [pendingSync, setPendingSync] = useState<PendingSyncItem[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isEffectivelyOffline = isSimulatedOffline || isBrowserOffline;

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = generateId('tst');
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist DB state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Storage quota fallback silently skipped
    }
  }, [db]);

  // Persist Auth state
  useEffect(() => {
    try {
      if (user) localStorage.setItem(AUTH_KEY, JSON.stringify(user));
      else localStorage.removeItem(AUTH_KEY);
    } catch {
      // Ignore
    }
  }, [user]);

  // Listen to browser online/offline events
  useEffect(() => {
    const onOnline = () => setIsBrowserOffline(false);
    const onOffline = () => setIsBrowserOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Hydrate IndexedDB capsules & pending sync queue
  const refreshOfflineStores = useCallback(async () => {
    const [capsules, pending] = await Promise.all([
      listOfflineCapsules(),
      listPendingSyncItems(),
    ]);
    setOfflineCapsules(capsules);
    setPendingSync(pending);
  }, []);

  useEffect(() => {
    void refreshOfflineStores();
  }, [refreshOfflineStores]);

  // Pre-cache the main demo EV capsule once on first launch so judges can immediately test offline!
  useEffect(() => {
    let active = true;
    (async () => {
      const existing = await listOfflineCapsules();
      if (!active || existing.length > 0) return;
      const demoEv = db.vehicles.find((v) => v.id === 'veh_demo_ev_01');
      if (!demoEv) return;
      const profile = db.profiles.find((p) => p.vehicle_id === demoEv.id);
      const access = db.emergency_access.find((a) => a.vehicle_id === demoEv.id && a.active);
      if (!profile || !access) return;
      const latestIncident =
        db.incidents
          .filter((i) => i.vehicle_id === demoEv.id)
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0] ?? null;

      const capsule: OfflineCapsule = {
        vehicle_id: demoEv.id,
        opaque_token: access.opaque_token,
        cached_at: new Date().toISOString(),
        profile_version: profile.profile_version,
        vehicle: demoEv,
        profile,
        rescue_components: db.rescue_components.filter((c) => c.vehicle_id === demoEv.id),
        modifications: db.modifications.filter((m) => m.vehicle_id === demoEv.id),
        occupant_seats: db.occupant_seats.filter((s) => s.vehicle_id === demoEv.id),
        latest_incident: latestIncident,
        occupant_events: latestIncident
          ? db.incident_occupants.filter((io) => io.incident_id === latestIncident.id)
          : [],
      };
      await saveOfflineCapsule(capsule);
      if (active) await refreshOfflineStores();
    })();
    return () => {
      active = false;
    };
    // Only seed once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const appendAudit = useCallback(
    (
      _prev: SentraDatabaseState,
      entry: {
        vehicle_id: string;
        incident_id?: string;
        action: string;
        category: AuditCategory;
        previous_value?: string;
        new_value?: string;
        actor?: string;
        actor_role?: UserRole | 'system';
        synced?: boolean;
      }
    ): AuditEvent => ({
      id: generateId('AUD'),
      vehicle_id: entry.vehicle_id,
      incident_id: entry.incident_id,
      actor: entry.actor ?? (user ? `${user.name}${user.is_demo ? ' (Demo)' : ''}` : 'Sentra Demo User'),
      actor_role: entry.actor_role ?? user?.role ?? 'system',
      action: entry.action,
      category: entry.category,
      previous_value: entry.previous_value,
      new_value: entry.new_value,
      timestamp: new Date().toISOString(),
      synced: entry.synced ?? !isEffectivelyOffline,
    }),
    [user, isEffectivelyOffline]
  );

  const buildCapsuleFromDb = useCallback(
    (state: SentraDatabaseState, vehicleId: string): OfflineCapsule | null => {
      const vehicle = state.vehicles.find((v) => v.id === vehicleId);
      const profile = state.profiles.find((p) => p.vehicle_id === vehicleId);
      const access = state.emergency_access.find((a) => a.vehicle_id === vehicleId && a.active);
      if (!vehicle || !profile || !access) return null;

      const latestIncident =
        state.incidents
          .filter((i) => i.vehicle_id === vehicleId)
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0] ?? null;

      return {
        vehicle_id: vehicleId,
        opaque_token: access.opaque_token,
        cached_at: new Date().toISOString(),
        profile_version: profile.profile_version,
        vehicle,
        profile,
        rescue_components: state.rescue_components.filter((c) => c.vehicle_id === vehicleId),
        modifications: state.modifications.filter((m) => m.vehicle_id === vehicleId),
        occupant_seats: state.occupant_seats.filter((s) => s.vehicle_id === vehicleId),
        latest_incident: latestIncident,
        occupant_events: latestIncident
          ? state.incident_occupants.filter((io) => io.incident_id === latestIncident.id)
          : [],
      };
    },
    []
  );

  const cacheVehicleCapsule = useCallback(
    async (vehicleId: string) => {
      const capsule = buildCapsuleFromDb(db, vehicleId);
      if (!capsule) {
        pushToast({
          tone: 'error',
          title: 'Could not cache capsule',
          description: 'Vehicle profile or emergency token was not found.',
        });
        return;
      }
      await saveOfflineCapsule(capsule);
      await refreshOfflineStores();
      pushToast({
        tone: 'success',
        title: 'Offline Rescue Capsule cached',
        description: `${capsule.vehicle.registration_number} (v${capsule.profile_version}) saved in IndexedDB for offline access.`,
      });
    },
    [buildCapsuleFromDb, db, pushToast, refreshOfflineStores]
  );

  const setSimulatedOffline = useCallback(
    (offline: boolean) => {
      setIsSimulatedOfflineState(offline);
      try {
        localStorage.setItem(OFFLINE_SIM_KEY, String(offline));
      } catch {
        // Ignore
      }
      if (offline) {
        pushToast({
          tone: 'warning',
          title: 'Offline mode enabled (Simulated)',
          description: 'Cached capsules remain readable. New responder observations will queue locally in IndexedDB.',
        });
      } else {
        pushToast({
          tone: 'info',
          title: 'Connectivity restored (Simulated)',
          description: 'You can now synchronise any queued offline responder observations.',
        });
      }
    },
    [pushToast]
  );

  const syncPendingQueue = useCallback(async () => {
    const items = await listPendingSyncItems();
    if (items.length === 0) {
      pushToast({ tone: 'info', title: 'Everything up to date', description: 'No pending offline updates to sync.' });
      return { synced: 0, skippedDuplicates: 0 };
    }

    let synced = 0;
    let skippedDuplicates = 0;

    setDb((prev) => {
      let nextOccupants = [...prev.incident_occupants];
      let nextAudits = [...prev.audit_events];

      for (const item of items) {
        if (item.kind === 'occupant_observation') {
          const obs = item.payload as IncidentOccupant;
          const exists = nextOccupants.some((o) => o.client_event_id === obs.client_event_id);
          if (exists) {
            nextOccupants = nextOccupants.map((o) =>
              o.client_event_id === obs.client_event_id ? { ...o, synced: true } : o
            );
            skippedDuplicates += 1;
          } else {
            nextOccupants.push({ ...obs, synced: true });
            synced += 1;
          }
          nextAudits.push({
            id: generateId('AUD'),
            vehicle_id: item.vehicle_id,
            incident_id: item.incident_id,
            actor: obs.observation_source,
            actor_role: 'responder',
            action: `Offline observation synced (${obs.seat_position} → ${obs.status})`,
            category: 'offline_sync',
            previous_value: 'Queued locally (IndexedDB)',
            new_value: `Synced append-only · event ${obs.client_event_id}`,
            timestamp: new Date().toISOString(),
            synced: true,
          });
        }
      }

      return {
        ...prev,
        incident_occupants: nextOccupants,
        audit_events: nextAudits,
      };
    });

    for (const item of items) {
      await removePendingSyncItem(item.client_event_id);
    }

    // Update cached capsules with synced state
    await refreshOfflineStores();
    pushToast({
      tone: 'success',
      title: 'Offline updates synchronised',
      description: `${synced} new observation(s) appended${skippedDuplicates ? `, ${skippedDuplicates} duplicate(s) safely merged` : ''}. Original reports preserved.`,
    });
    return { synced, skippedDuplicates };
  }, [pushToast, refreshOfflineStores]);

  // Auth handlers
  const signInDemo = useCallback(
    (role: UserRole) => {
      const demo = DEMO_USERS[role];
      setUser(demo);
      pushToast({
        tone: 'info',
        title: `Signed in as ${demo.name}`,
        description: `Demo ${role} session active. Not production identity verification.`,
      });
    },
    [pushToast]
  );

  const signInLocal = useCallback(
    (email: string, name: string, role: UserRole) => {
      setUser({
        id: generateId('usr'),
        name: name.trim() || email.split('@')[0] || 'Demo User',
        email: email.trim(),
        role,
        organization: role === 'responder' ? 'Local Demo Rescue Unit' : role === 'admin' ? 'Local Demo Admin' : 'Local Demo Owner',
        is_demo: true,
      });
      pushToast({
        tone: 'success',
        title: 'Demo session created',
        description: 'Account is stored locally in your browser for this prototype.',
      });
    },
    [pushToast]
  );

  const signOut = useCallback(() => {
    setUser(null);
    pushToast({ tone: 'info', title: 'Signed out' });
  }, [pushToast]);

  // Vehicle Registration
  const registerVehicle = useCallback(
    (input: RegisterVehicleInput) => {
      const now = new Date().toISOString();
      const vehicleId = generateId('veh');
      const token = generateOpaqueToken();
      const seats = buildSeatsForCapacity(vehicleId, input.seating_capacity);

      // Apply optional declared occupant count
      const declCount = Math.min(input.declared_occupant_count ?? 1, seats.length);
      const updatedSeats: OccupantSeat[] = seats.map((s, idx) => ({
        ...s,
        has_declared_occupant: idx < declCount,
      }));

      const newVehicle = {
        id: vehicleId,
        registration_number: input.registration_number.trim().toUpperCase(),
        vin: input.vin.trim().toUpperCase(),
        manufacturer: input.manufacturer.trim(),
        model: input.model.trim(),
        variant: input.variant.trim() || 'Standard',
        manufacturing_year: input.manufacturing_year,
        propulsion_type: input.propulsion_type,
        seating_capacity: input.seating_capacity,
        vehicle_category: input.vehicle_category,
        body_color: input.body_color?.trim() || 'Unspecified',
        is_demo: true,
        created_at: now,
      };

      const isEvOrHybrid = input.propulsion_type === 'Electric' || input.propulsion_type === 'Hybrid';

      const baseComponents = [
        {
          id: generateId('rc'),
          vehicle_id: vehicleId,
          component_type: isEvOrHybrid ? ('hv_battery' as const) : ('fuel_storage' as const),
          label: isEvOrHybrid ? 'High-Voltage Battery Pack' : `${input.propulsion_type} Fuel Storage`,
          zone_key: isEvOrHybrid ? 'floor_battery' : 'rear_fuel',
          location_description: 'Not available in current verified source. Attach OEM rescue sheet before relying on component placement.',
          source_document: 'Verified source document not yet added',
          verification_status: 'unknown' as const,
          is_illustrative: true,
          last_verified_at: null,
        },
        {
          id: generateId('rc'),
          vehicle_id: vehicleId,
          component_type: 'airbag' as const,
          label: 'Airbag & Inflator Zones',
          zone_key: 'airbags_front',
          location_description: 'Not available in current verified source.',
          source_document: 'Verified source document not yet added',
          verification_status: 'unknown' as const,
          is_illustrative: true,
          last_verified_at: null,
        },
      ];

      const baseMods: VehicleModification[] = [
        {
          id: generateId('mod'),
          vehicle_id: vehicleId,
          parameter: 'propulsion',
          modification_type: 'Propulsion Configuration',
          baseline_value: input.propulsion_type,
          declared_value: input.declared_propulsion_note?.trim() || input.propulsion_type,
          verified_value: null,
          source: 'Owner Registration',
          verification_status: 'owner_reported',
          safety_relevant: true,
          safety_note: input.declared_propulsion_note?.trim()
            ? 'Declared propulsion differs or includes additional note. Confirm physically before rescue action.'
            : 'Registered by owner. Manufacturer source verification still pending.',
          declared_at: now,
          verified_at: null,
        },
        {
          id: generateId('mod'),
          vehicle_id: vehicleId,
          parameter: 'seating',
          modification_type: 'Seating Capacity',
          baseline_value: String(input.seating_capacity),
          declared_value: String(input.seating_capacity),
          verified_value: null,
          source: 'Owner Registration',
          verification_status: 'owner_reported',
          safety_relevant: false,
          safety_note: 'No declared change from registration baseline.',
          declared_at: now,
          verified_at: null,
        },
      ];

      setDb((prev) => ({
        ...prev,
        vehicles: [newVehicle, ...prev.vehicles],
        profiles: [
          {
            id: generateId('prof'),
            vehicle_id: vehicleId,
            profile_version: 1,
            created_at: now,
            updated_at: now,
            source_notes: 'Newly registered vehicle passport. OEM rescue source document not yet attached.',
            privacy_hide_occupant_labels_in_qr: true,
          },
          ...prev.profiles,
        ],
        rescue_components: [...prev.rescue_components, ...baseComponents],
        modifications: [...prev.modifications, ...baseMods],
        occupant_seats: [...prev.occupant_seats, ...updatedSeats],
        emergency_access: [
          {
            id: generateId('acc'),
            vehicle_id: vehicleId,
            opaque_token: token,
            created_at: now,
            expiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
            access_scope: 'emergency_responder_readonly',
            active: true,
          },
          ...prev.emergency_access,
        ],
        audit_events: [
          ...prev.audit_events,
          appendAudit(prev, {
            vehicle_id: vehicleId,
            action: 'Vehicle Emergency Passport created (v1)',
            category: 'profile',
            new_value: `${newVehicle.registration_number} · ${newVehicle.manufacturer} ${newVehicle.model} (${newVehicle.propulsion_type})`,
          }),
        ],
      }));

      pushToast({
        tone: 'success',
        title: 'Vehicle Emergency Passport created',
        description: `${newVehicle.registration_number} registered with opaque QR token.`,
      });

      return vehicleId;
    },
    [appendAudit, pushToast]
  );

  // Add Configuration Modification
  const addModification = useCallback(
    (input: AddModificationInput) => {
      const now = new Date().toISOString();
      const mod: VehicleModification = {
        id: generateId('mod'),
        vehicle_id: input.vehicle_id,
        parameter: input.parameter,
        modification_type: input.modification_type.trim(),
        baseline_value: input.baseline_value.trim() || 'Unknown',
        declared_value: input.declared_value.trim() || 'Unknown',
        verified_value: null,
        source: user ? `${user.name} (${user.role === 'owner' ? 'Owner Declaration' : user.role})` : 'Owner Declaration',
        verification_status:
          input.declared_value.trim().toLowerCase() === 'unknown' ? 'unknown' : 'owner_reported',
        safety_relevant: input.safety_relevant,
        safety_note:
          input.safety_note.trim() ||
          'Declared configuration difference. Confirm physically before rescue action.',
        declared_at: now,
        verified_at: null,
        supporting_document: input.supporting_document ?? null,
      };

      setDb((prev) => ({
        ...prev,
        modifications: [mod, ...prev.modifications],
        profiles: prev.profiles.map((p) =>
          p.vehicle_id === input.vehicle_id
            ? { ...p, profile_version: p.profile_version + 1, updated_at: now }
            : p
        ),
        audit_events: [
          ...prev.audit_events,
          appendAudit(prev, {
            vehicle_id: input.vehicle_id,
            action: `Configuration delta declared: ${mod.modification_type}`,
            category: 'configuration',
            previous_value: mod.baseline_value,
            new_value: `${mod.declared_value} (${mod.verification_status})`,
          }),
          ...(mod.supporting_document
            ? [
                appendAudit(prev, {
                  vehicle_id: input.vehicle_id,
                  action: 'Supporting document metadata submitted',
                  category: 'document',
                  new_value: mod.supporting_document.name,
                }),
              ]
            : []),
        ],
      }));

      pushToast({
        tone: 'success',
        title: 'Modification recorded as unverified',
        description: `${mod.modification_type} added to Configuration Delta Engine.`,
      });
    },
    [appendAudit, pushToast, user]
  );

  // Admin verification status change
  const updateModificationVerification = useCallback(
    (modId: string, status: VerificationStatus, verifiedValue?: string, note?: string) => {
      const now = new Date().toISOString();
      setDb((prev) => {
        const target = prev.modifications.find((m) => m.id === modId);
        if (!target) return prev;
        return {
          ...prev,
          modifications: prev.modifications.map((m) =>
            m.id === modId
              ? {
                  ...m,
                  verification_status: status,
                  verified_value: verifiedValue ?? (status === 'manufacturer_verified' || status === 'responder_confirmed' ? m.declared_value : m.verified_value),
                  verified_at: status === 'unknown' || status === 'owner_reported' ? null : now,
                  safety_note: note?.trim() ? note.trim() : m.safety_note,
                }
              : m
          ),
          profiles: prev.profiles.map((p) =>
            p.vehicle_id === target.vehicle_id
              ? { ...p, profile_version: p.profile_version + 1, updated_at: now }
              : p
          ),
          audit_events: [
            ...prev.audit_events,
            appendAudit(prev, {
              vehicle_id: target.vehicle_id,
              action: `Verification status changed: ${target.modification_type}`,
              category: 'verification',
              previous_value: target.verification_status,
              new_value: `${status}${verifiedValue ? ` · ${verifiedValue}` : ''}`,
            }),
          ],
        };
      });
      pushToast({
        tone: 'info',
        title: 'Verification status updated',
        description: `Marked as ${status.replace('_', ' ')} and logged in Rescue Trace.`,
      });
    },
    [appendAudit, pushToast]
  );

  const attachModificationDocument = useCallback(
    (modId: string, doc: SupportingDocument) => {
      const now = new Date().toISOString();
      setDb((prev) => {
        const target = prev.modifications.find((m) => m.id === modId);
        if (!target) return prev;
        return {
          ...prev,
          modifications: prev.modifications.map((m) =>
            m.id === modId ? { ...m, supporting_document: doc } : m
          ),
          profiles: prev.profiles.map((p) =>
            p.vehicle_id === target.vehicle_id ? { ...p, updated_at: now } : p
          ),
          audit_events: [
            ...prev.audit_events,
            appendAudit(prev, {
              vehicle_id: target.vehicle_id,
              action: `Supporting document attached to ${target.modification_type}`,
              category: 'document',
              new_value: doc.name,
            }),
          ],
        };
      });
      pushToast({
        tone: 'success',
        title: 'Document metadata attached',
        description: `${doc.name} recorded locally (no bytes sent to external server).`,
      });
    },
    [appendAudit, pushToast]
  );

  const updateSeatContext = useCallback(
    (
      vehicleId: string,
      seatPosition: string,
      patch: {
        has_declared_occupant: boolean;
        optional_label: string;
        child_seat_status: ChildSeatStatus;
        assistance_note: string;
      }
    ) => {
      const now = new Date().toISOString();
      setDb((prev) => {
        const seat = prev.occupant_seats.find(
          (s) => s.vehicle_id === vehicleId && s.seat_position === seatPosition
        );
        if (!seat) return prev;
        return {
          ...prev,
          occupant_seats: prev.occupant_seats.map((s) =>
            s.vehicle_id === vehicleId && s.seat_position === seatPosition ? { ...s, ...patch } : s
          ),
          profiles: prev.profiles.map((p) =>
            p.vehicle_id === vehicleId ? { ...p, updated_at: now } : p
          ),
          audit_events: [
            ...prev.audit_events,
            appendAudit(prev, {
              vehicle_id: vehicleId,
              action: `Occupant seat context updated (${seatPosition})`,
              category: 'occupant',
              previous_value: seat.has_declared_occupant ? `Declared (${seat.child_seat_status})` : 'Empty / undeclared',
              new_value: patch.has_declared_occupant
                ? `Declared (${patch.child_seat_status})`
                : 'Undeclared',
            }),
          ],
        };
      });
      pushToast({ tone: 'success', title: `Seat ${seatPosition} updated` });
    },
    [appendAudit, pushToast]
  );

  const toggleQrPrivacy = useCallback(
    (vehicleId: string, hideLabels: boolean) => {
      setDb((prev) => ({
        ...prev,
        profiles: prev.profiles.map((p) =>
          p.vehicle_id === vehicleId ? { ...p, privacy_hide_occupant_labels_in_qr: hideLabels } : p
        ),
        audit_events: [
          ...prev.audit_events,
          appendAudit(prev, {
            vehicle_id: vehicleId,
            action: 'Emergency QR privacy setting updated',
            category: 'access',
            new_value: hideLabels ? 'Personal labels hidden in QR view' : 'Optional labels visible in authorised view',
          }),
        ],
      }));
      pushToast({
        tone: 'info',
        title: hideLabels ? 'Occupant labels hidden from QR scope' : 'Optional labels enabled for QR scope',
      });
    },
    [appendAudit, pushToast]
  );

  const rotateEmergencyToken = useCallback(
    (vehicleId: string) => {
      const token = generateOpaqueToken();
      const now = new Date().toISOString();
      setDb((prev) => ({
        ...prev,
        emergency_access: [
          {
            id: generateId('acc'),
            vehicle_id: vehicleId,
            opaque_token: token,
            created_at: now,
            expiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
            access_scope: 'emergency_responder_readonly',
            active: true,
          },
          ...prev.emergency_access.map((a) =>
            a.vehicle_id === vehicleId ? { ...a, active: false } : a
          ),
        ],
        audit_events: [
          ...prev.audit_events,
          appendAudit(prev, {
            vehicle_id: vehicleId,
            action: 'Emergency QR opaque token rotated',
            category: 'access',
            previous_value: 'Previous token revoked',
            new_value: `${token.slice(0, 10)}… (opaque, zero PII)`,
          }),
        ],
      }));
      pushToast({
        tone: 'success',
        title: 'New opaque QR token issued',
        description: 'Previous token has been revoked.',
      });
      return token;
    },
    [appendAudit, pushToast]
  );

  const logQrAccess = useCallback(
    (vehicleId: string, token: string, viaOffline: boolean) => {
      setDb((prev) => ({
        ...prev,
        audit_events: [
          ...prev.audit_events,
          appendAudit(prev, {
            vehicle_id: vehicleId,
            action: viaOffline ? 'Emergency profile accessed via cached offline capsule' : 'Emergency QR profile accessed',
            category: 'access',
            new_value: `Token ${token.slice(0, 10)}…`,
            actor_role: user?.role ?? 'responder',
            synced: !viaOffline,
          }),
        ],
      }));
    },
    [appendAudit, user]
  );

  const createSimulatedIncident = useCallback(
    (input: CreateIncidentInput) => {
      const now = new Date().toISOString();
      const incidentId = generateId('INC-SIM');

      let createdIncident: Incident | null = null;
      const newOccupantEvents: IncidentOccupant[] = [];

      setDb((prev) => {
        const vehicle = prev.vehicles.find((v) => v.id === input.vehicle_id);
        const profile = prev.profiles.find((p) => p.vehicle_id === input.vehicle_id);
        if (!vehicle || !profile) return prev;

        const comps = prev.rescue_components.filter((c) => c.vehicle_id === input.vehicle_id);
        const mods = prev.modifications.filter((m) => m.vehicle_id === input.vehicle_id);
        const seats = prev.occupant_seats.filter((s) => s.vehicle_id === input.vehicle_id);

        createdIncident = {
          id: incidentId,
          vehicle_id: input.vehicle_id,
          timestamp: now,
          location: input.location.trim(),
          activation_source: 'simulation_manual',
          connectivity_status: input.connectivity_status,
          estimated_occupants: input.estimated_occupants,
          incident_note: input.incident_note.trim(),
          profile_version_snapshot: profile.profile_version,
          status: 'active',
          reported_by: user ? `${user.name} (Simulation)` : 'Incident Simulation Console (Demo)',
          is_simulation: true,
          vehicle_snapshot: {
            vehicle,
            profile_version: profile.profile_version,
            rescue_components: comps,
            modifications: mods,
            occupant_seats: seats,
            captured_at: now,
          },
        };

        for (const seatPos of input.initial_located_seats) {
          const seat = seats.find((s) => s.seat_position === seatPos);
          newOccupantEvents.push({
            id: generateId('iocc'),
            client_event_id: generateId('ce'),
            incident_id: incidentId,
            seat_position: seatPos,
            occupant_label: seat?.optional_label || seat?.seat_label || seatPos,
            status: 'located',
            observation_source: 'Incident Simulation Reporter (Demo)',
            observed_at: now,
            note: 'Reported located at incident creation.',
            synced: input.connectivity_status === 'online',
          });
        }

        for (const seatPos of input.initial_unaccounted_seats) {
          const seat = seats.find((s) => s.seat_position === seatPos);
          newOccupantEvents.push({
            id: generateId('iocc'),
            client_event_id: generateId('ce'),
            incident_id: incidentId,
            seat_position: seatPos,
            occupant_label: seat?.optional_label || seat?.seat_label || seatPos,
            status: 'unaccounted',
            observation_source: 'Incident Simulation Reporter (Demo)',
            observed_at: now,
            note: 'Not confirmed located at incident creation. Do not assume absent.',
            synced: input.connectivity_status === 'online',
          });
        }

        return {
          ...prev,
          incidents: [createdIncident, ...prev.incidents],
          incident_occupants: [...prev.incident_occupants, ...newOccupantEvents],
          audit_events: [
            ...prev.audit_events,
            appendAudit(prev, {
              vehicle_id: input.vehicle_id,
              incident_id: incidentId,
              action: 'Simulated emergency incident created',
              category: 'incident',
              new_value: `${incidentId} · ${input.estimated_occupants} believed present · ${input.connectivity_status} · v${profile.profile_version}`,
            }),
          ],
        };
      });

      if (input.connectivity_status === 'offline') {
        setSimulatedOffline(true);
      }

      pushToast({
        tone: 'warning',
        title: `Simulated incident ${incidentId} active`,
        description: 'Passport snapshot captured and linked to Responder View.',
      });

      return incidentId;
    },
    [appendAudit, pushToast, setSimulatedOffline, user]
  );

  const recordOccupantObservation = useCallback(
    async (input: RecordOccupantInput) => {
      const now = new Date().toISOString();
      const event: IncidentOccupant = {
        id: generateId('iocc'),
        client_event_id: generateId('ce'),
        incident_id: input.incident_id,
        seat_position: input.seat_position,
        occupant_label: input.occupant_label,
        status: input.status,
        observation_source:
          input.observation_source ??
          (user ? `${user.name} (${user.role === 'responder' ? 'Responder' : user.role})` : 'Demo Responder'),
        observed_at: now,
        note: input.note?.trim() || undefined,
        is_correction: input.is_correction,
        synced: !isEffectivelyOffline,
      };

      if (isEffectivelyOffline) {
        const pendingItem: PendingSyncItem = {
          client_event_id: event.client_event_id,
          kind: 'occupant_observation',
          vehicle_id: input.vehicle_id,
          incident_id: input.incident_id,
          payload: event,
          queued_at: now,
          attempts: 0,
        };
        await enqueuePendingSync(pendingItem);
        await refreshOfflineStores();
        pushToast({
          tone: 'warning',
          title: 'Observation queued offline',
          description: `${input.seat_position} marked "${input.status}" in IndexedDB. Will append on sync without overwriting original reports.`,
        });
        return { queuedOffline: true };
      }

      setDb((prev) => ({
        ...prev,
        incident_occupants: [...prev.incident_occupants, event],
        audit_events: [
          ...prev.audit_events,
          appendAudit(prev, {
            vehicle_id: input.vehicle_id,
            incident_id: input.incident_id,
            action: `Recorded occupant observation (${input.seat_position} → ${input.status})`,
            category: 'occupant',
            new_value: `${event.observation_source}${event.note ? ` · "${event.note}"` : ''}`,
          }),
        ],
      }));

      pushToast({
        tone: 'success',
        title: `Occupant status recorded (${input.seat_position})`,
        description: `Appended as "${input.status}". Original reports remain preserved.`,
      });

      return { queuedOffline: false };
    },
    [appendAudit, isEffectivelyOffline, pushToast, refreshOfflineStores, user]
  );

  const resolveIncident = useCallback(
    (incidentId: string) => {
      setDb((prev) => {
        const inc = prev.incidents.find((i) => i.id === incidentId);
        if (!inc) return prev;
        return {
          ...prev,
          incidents: prev.incidents.map((i) => (i.id === incidentId ? { ...i, status: 'resolved' } : i)),
          audit_events: [
            ...prev.audit_events,
            appendAudit(prev, {
              vehicle_id: inc.vehicle_id,
              incident_id: incidentId,
              action: 'Simulated incident marked resolved',
              category: 'incident',
              previous_value: 'active',
              new_value: 'resolved',
            }),
          ],
        };
      });
      pushToast({ tone: 'info', title: 'Incident marked resolved' });
    },
    [appendAudit, pushToast]
  );

  const resetDemoData = useCallback(async () => {
    const fresh = createSeedDatabase();
    setDb(fresh);
    setIsSimulatedOfflineState(false);
    localStorage.setItem(OFFLINE_SIM_KEY, 'false');
    await clearAllOfflineData();

    // Re-cache demo EV capsule immediately
    const capsule = buildCapsuleFromDb(fresh, 'veh_demo_ev_01');
    if (capsule) {
      await saveOfflineCapsule(capsule);
    }
    await refreshOfflineStores();
    pushToast({
      tone: 'success',
      title: 'Demo data reset',
      description: 'Restored original EV & ICE/LPG demo vehicles, incidents, and offline capsule.',
    });
  }, [buildCapsuleFromDb, pushToast, refreshOfflineStores]);

  const value = useMemo<SentraContextValue>(
    () => ({
      db,
      user,
      isSimulatedOffline,
      isBrowserOffline,
      isEffectivelyOffline,
      offlineCapsules,
      pendingSync,
      toasts,
      dismissToast,
      pushToast,
      signInDemo,
      signInLocal,
      signOut,
      setSimulatedOffline,
      cacheVehicleCapsule,
      syncPendingQueue,
      registerVehicle,
      addModification,
      updateModificationVerification,
      attachModificationDocument,
      updateSeatContext,
      toggleQrPrivacy,
      rotateEmergencyToken,
      logQrAccess,
      createSimulatedIncident,
      recordOccupantObservation,
      resolveIncident,
      resetDemoData,
    }),
    [
      db,
      user,
      isSimulatedOffline,
      isBrowserOffline,
      isEffectivelyOffline,
      offlineCapsules,
      pendingSync,
      toasts,
      dismissToast,
      pushToast,
      signInDemo,
      signInLocal,
      signOut,
      setSimulatedOffline,
      cacheVehicleCapsule,
      syncPendingQueue,
      registerVehicle,
      addModification,
      updateModificationVerification,
      attachModificationDocument,
      updateSeatContext,
      toggleQrPrivacy,
      rotateEmergencyToken,
      logQrAccess,
      createSimulatedIncident,
      recordOccupantObservation,
      resolveIncident,
      resetDemoData,
    ]
  );

  return <SentraContext.Provider value={value}>{children}</SentraContext.Provider>;
}

export function useSentra() {
  const ctx = useContext(SentraContext);
  if (!ctx) throw new Error('useSentra must be used within SentraProvider');
  return ctx;
}

export type UserRole = 'owner' | 'responder' | 'admin';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization: string;
  is_demo: boolean;
}

export type PropulsionType = 'Petrol' | 'Diesel' | 'CNG' | 'LPG' | 'Hybrid' | 'Electric';

export type VehicleCategory =
  | 'Hatchback'
  | 'Sedan'
  | 'SUV / Crossover'
  | 'MPV / Van'
  | 'Commercial Light'
  | 'Two-Wheeler'
  | 'Other';

export type VerificationStatus =
  | 'manufacturer_verified'
  | 'owner_reported'
  | 'responder_confirmed'
  | 'incident_reported'
  | 'unknown';

export type PriorityLevel = 'urgent' | 'amber' | 'info' | 'unknown';

export type ComponentType =
  | 'airbag'
  | 'pretensioner'
  | 'hv_battery'
  | 'fuel_storage'
  | 'reinforcement'
  | 'cutoff_loop'
  | 'other';

export type ModificationParameter =
  | 'propulsion'
  | 'seating'
  | 'battery'
  | 'fuel_storage'
  | 'structural'
  | 'electrical'
  | 'restraint'
  | 'other';

export type ChildSeatStatus = 'none' | 'rear_facing' | 'forward_facing' | 'booster' | 'unknown';

export type OccupantStatus = 'located' | 'unaccounted' | 'unknown';

export interface Vehicle {
  id: string;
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
  is_demo: boolean;
  created_at: string;
}

export interface VehicleProfile {
  id: string;
  vehicle_id: string;
  profile_version: number;
  created_at: string;
  updated_at: string;
  source_notes: string;
  privacy_hide_occupant_labels_in_qr: boolean;
}

export interface RescueComponent {
  id: string;
  vehicle_id: string;
  component_type: ComponentType;
  label: string;
  zone_key: string;
  location_description: string;
  source_document: string;
  verification_status: VerificationStatus;
  is_illustrative: boolean;
  last_verified_at: string | null;
}

export interface SupportingDocument {
  name: string;
  size_bytes: number;
  mime_type: string;
  uploaded_at: string;
  note?: string;
}

export interface VehicleModification {
  id: string;
  vehicle_id: string;
  parameter: ModificationParameter;
  modification_type: string;
  baseline_value: string;
  declared_value: string;
  verified_value: string | null;
  source: string;
  verification_status: VerificationStatus;
  safety_relevant: boolean;
  safety_note: string;
  declared_at: string;
  verified_at: string | null;
  supporting_document?: SupportingDocument | null;
}

export interface OccupantSeat {
  id: string;
  vehicle_id: string;
  seat_position: string;
  seat_label: string;
  row: number;
  col: number;
  optional_label: string;
  child_seat_status: ChildSeatStatus;
  assistance_note: string;
  has_declared_occupant: boolean;
}

export interface IncidentVehicleSnapshot {
  vehicle: Vehicle;
  profile_version: number;
  rescue_components: RescueComponent[];
  modifications: VehicleModification[];
  occupant_seats: OccupantSeat[];
  captured_at: string;
}

export interface Incident {
  id: string;
  vehicle_id: string;
  timestamp: string;
  location: string;
  activation_source: 'simulation_manual' | 'emergency_qr_report';
  connectivity_status: 'online' | 'offline';
  estimated_occupants: number;
  incident_note: string;
  profile_version_snapshot: number;
  status: 'active' | 'resolved';
  reported_by: string;
  is_simulation: boolean;
  vehicle_snapshot: IncidentVehicleSnapshot;
}

export interface IncidentOccupant {
  id: string;
  client_event_id: string;
  incident_id: string;
  seat_position: string;
  occupant_label?: string;
  status: OccupantStatus;
  observation_source: string;
  observed_at: string;
  note?: string;
  is_correction?: boolean;
  supersedes_id?: string;
  synced: boolean;
}

export type AuditCategory =
  | 'profile'
  | 'configuration'
  | 'verification'
  | 'document'
  | 'incident'
  | 'occupant'
  | 'access'
  | 'offline_sync';

export interface AuditEvent {
  id: string;
  vehicle_id: string;
  incident_id?: string;
  actor: string;
  actor_role: UserRole | 'system';
  action: string;
  category: AuditCategory;
  previous_value?: string;
  new_value?: string;
  timestamp: string;
  synced: boolean;
}

export interface EmergencyAccess {
  id: string;
  vehicle_id: string;
  opaque_token: string;
  created_at: string;
  expiry: string;
  access_scope: 'emergency_responder_readonly';
  active: boolean;
}

export interface OfflineCapsule {
  vehicle_id: string;
  opaque_token: string;
  cached_at: string;
  profile_version: number;
  vehicle: Vehicle;
  profile: VehicleProfile;
  rescue_components: RescueComponent[];
  modifications: VehicleModification[];
  occupant_seats: OccupantSeat[];
  latest_incident: Incident | null;
  occupant_events: IncidentOccupant[];
}

export interface PendingSyncItem {
  client_event_id: string;
  kind: 'occupant_observation' | 'audit_event';
  vehicle_id: string;
  incident_id?: string;
  payload: IncidentOccupant | AuditEvent;
  queued_at: string;
  attempts: number;
}

export interface SentraDatabaseState {
  version: number;
  vehicles: Vehicle[];
  profiles: VehicleProfile[];
  rescue_components: RescueComponent[];
  modifications: VehicleModification[];
  occupant_seats: OccupantSeat[];
  incidents: Incident[];
  incident_occupants: IncidentOccupant[];
  audit_events: AuditEvent[];
  emergency_access: EmergencyAccess[];
}

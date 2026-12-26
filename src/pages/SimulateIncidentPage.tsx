import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, AlertTriangle, CheckCircle2, Wifi, WifiOff } from 'lucide-react';
import { useSentra } from '../context/SentraContext';
import { SectionCard, StatusBadge } from '../components/ui/Primitives';

export function SimulateIncidentPage() {
  const { db, createSimulatedIncident, cacheVehicleCapsule } = useSentra();
  const navigate = useNavigate();

  const [vehicleId, setVehicleId] = useState(db.vehicles[0]?.id ?? '');
  const selectedVehicle = db.vehicles.find((v) => v.id === vehicleId) ?? db.vehicles[0];
  const seats = db.occupant_seats.filter((s) => s.vehicle_id === selectedVehicle?.id);

  const [location, setLocation] = useState('NH-44 Express Flyover, KM 31.2 (Simulated Highway Crash)');
  const [estimatedOccupants, setEstimatedOccupants] = useState<number>(3);
  const [incidentNote, setIncidentNote] = useState(
    'SIMULATION: Side-impact highway collision. Two occupants reported outside vehicle; one occupant status unconfirmed.'
  );
  const [connectivity, setConnectivity] = useState<'online' | 'offline'>('offline');
  const [locatedSeats, setLocatedSeats] = useState<string[]>(['FL', 'FR']);
  const [unaccountedSeats, setUnaccountedSeats] = useState<string[]>(['RL']);
  const [cacheBeforeSim, setCacheBeforeSim] = useState(true);
  const [error, setError] = useState('');

  const toggleSeat = (pos: string, list: 'located' | 'unaccounted') => {
    if (list === 'located') {
      setLocatedSeats((prev) =>
        prev.includes(pos) ? prev.filter((p) => p !== pos) : [...prev, pos]
      );
      setUnaccountedSeats((prev) => prev.filter((p) => p !== pos));
    } else {
      setUnaccountedSeats((prev) =>
        prev.includes(pos) ? prev.filter((p) => p !== pos) : [...prev, pos]
      );
      setLocatedSeats((prev) => prev.filter((p) => p !== pos));
    }
  };

  const handleVehicleChange = (newId: string) => {
    setVehicleId(newId);
    const vSeats = db.occupant_seats.filter((s) => s.vehicle_id === newId);
    const declared = vSeats.filter((s) => s.has_declared_occupant).map((s) => s.seat_position);
    setEstimatedOccupants(Math.max(1, declared.length));
    setLocatedSeats(declared.slice(0, Math.max(0, declared.length - 1)));
    setUnaccountedSeats(declared.slice(Math.max(0, declared.length - 1)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle) return;
    if (!location.trim()) {
      setError('Enter an incident location for the simulation.');
      return;
    }
    if (estimatedOccupants < 0 || estimatedOccupants > selectedVehicle.seating_capacity) {
      setError(`Estimated occupant count must be between 0 and ${selectedVehicle.seating_capacity}.`);
      return;
    }
    setError('');

    if (cacheBeforeSim) {
      await cacheVehicleCapsule(selectedVehicle.id);
    }

    const incidentId = createSimulatedIncident({
      vehicle_id: selectedVehicle.id,
      location,
      estimated_occupants: estimatedOccupants,
      incident_note: incidentNote,
      connectivity_status: connectivity,
      initial_located_seats: locatedSeats,
      initial_unaccounted_seats: unaccountedSeats,
    });

    navigate(`/responder/${selectedVehicle.id}?incident=${incidentId}`);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono-data uppercase tracking-wider text-red-700 font-semibold">
            Hackathon Demonstration Module
          </span>
          <StatusBadge tone="amber" label="Simulation Only" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
          Emergency Incident Simulation
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          This module triggers a simulated crash record for testing Sentra’s Responder View and offline capsule workflow. It is not real crash detection.
        </p>
      </div>

      <div className="rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <p>
          Submitting this simulation captures a frozen snapshot of the vehicle’s current Emergency Passport version, preserves all unknown/unverified fields, and links the incident directly to the Responder View.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <SectionCard title="Configure Simulated Crash Scenario">
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Registered Vehicle</label>
                <select
                  value={vehicleId}
                  onChange={(e) => handleVehicleChange(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  {db.vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.registration_number} — {v.manufacturer} {v.model} ({v.propulsion_type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Estimated Occupants Believed Present
                </label>
                <input
                  type="number"
                  min={0}
                  max={selectedVehicle?.seating_capacity ?? 8}
                  value={estimatedOccupants}
                  onChange={(e) => setEstimatedOccupants(Number(e.target.value))}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-mono-data"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Incident Location <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Highway, junction, or landmark"
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Short Incident Note</label>
              <textarea
                rows={3}
                value={incidentNote}
                onChange={(e) => setIncidentNote(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {/* Initial Occupant Reports */}
            <div>
              <p className="font-semibold text-slate-700 mb-2">
                Initial Incident Occupant Reports (optional seed)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {seats.map((seat) => {
                  const isLoc = locatedSeats.includes(seat.seat_position);
                  const isUnacc = unaccountedSeats.includes(seat.seat_position);
                  return (
                    <div
                      key={seat.seat_position}
                      className="rounded-md border border-slate-200 bg-slate-50 p-2.5 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-data font-bold text-slate-900">
                          {seat.seat_position}
                        </span>
                        <span className="text-[10px] text-slate-500 truncate max-w-[100px]">
                          {seat.seat_label}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        <button
                          type="button"
                          onClick={() => toggleSeat(seat.seat_position, 'located')}
                          className={`py-1 rounded text-[10px] font-semibold border transition ${
                            isLoc
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white text-slate-600 border-slate-300'
                          }`}
                        >
                          Located
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSeat(seat.seat_position, 'unaccounted')}
                          className={`py-1 rounded text-[10px] font-semibold border transition ${
                            isUnacc
                              ? 'bg-red-600 text-white border-red-600'
                              : 'bg-white text-slate-600 border-slate-300'
                          }`}
                        >
                          Unaccounted
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Connectivity Toggle */}
            <div>
              <p className="font-semibold text-slate-700 mb-2">
                Responder Connectivity Condition
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setConnectivity('online')}
                  className={`flex items-center gap-2.5 p-3 rounded-lg border text-left transition ${
                    connectivity === 'online'
                      ? 'bg-blue-50 border-blue-500 text-blue-950'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <Wifi className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <p className="font-bold">Internet Available (Online)</p>
                    <p className="text-[10.5px] opacity-80">Observations append directly to live state.</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setConnectivity('offline')}
                  className={`flex items-center gap-2.5 p-3 rounded-lg border text-left transition ${
                    connectivity === 'offline'
                      ? 'bg-amber-50 border-amber-500 text-amber-950'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
                  <div>
                    <p className="font-bold">No Connectivity (Simulated Offline)</p>
                    <p className="text-[10.5px] opacity-80">Demonstrates cached capsule + queued sync.</p>
                  </div>
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={cacheBeforeSim}
                onChange={(e) => setCacheBeforeSim(e.target.checked)}
                className="w-4 h-4 accent-blue-600"
              />
              Cache vehicle’s Emergency Rescue Capsule in IndexedDB prior to launching Responder View
            </label>

            {error && <p className="text-red-600 font-semibold">{error}</p>}

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition shadow-sm"
              >
                <Activity className="w-4 h-4" />
                Trigger Simulated Crash &amp; Open Responder View
              </button>
            </div>
          </div>
        </SectionCard>
      </form>

      <div className="rounded-lg border border-slate-200 bg-white p-4 text-xs text-slate-600 flex items-start gap-2.5">
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <p>
          <strong>Hackathon Walkthrough Tip:</strong> Try the default EV simulation above with{' '}
          <em>No Connectivity</em> selected, record an observation for seat <strong>RL</strong> in
          Responder View, then restore connectivity in the header bar and click{' '}
          <strong>Sync</strong> to verify conflict-safe append-only synchronisation.
        </p>
      </div>
    </div>
  );
}

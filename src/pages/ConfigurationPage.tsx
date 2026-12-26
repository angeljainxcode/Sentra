import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileUp,
  HelpCircle,
  Plus,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useSentra } from '../context/SentraContext';
import type {
  ModificationParameter,
  SupportingDocument,
  VehicleModification,
  VerificationStatus,
} from '../types/sentra';
import {
  computeConfigurationDelta,
  formatFileSize,
  formatTimestamp,
  getParameterLabel,
} from '../utils/sentraUtils';

const PARAMS: ModificationParameter[] = [
  'propulsion',
  'fuel_storage',
  'battery',
  'electrical',
  'seating',
  'structural',
  'restraint',
  'other',
];

function simpleStatus(status: VerificationStatus) {
  if (status === 'manufacturer_verified' || status === 'responder_confirmed') {
    return {
      label: 'Verified',
      cls: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300',
      icon: CheckCircle2,
    };
  }
  if (status === 'owner_reported' || status === 'incident_reported') {
    return {
      label: 'Unverified',
      cls: 'bg-amber-500/20 border-amber-400/60 text-amber-200',
      icon: AlertTriangle,
    };
  }
  return {
    label: 'Unknown',
    cls: 'bg-slate-700/60 border-slate-500/60 text-slate-300',
    icon: HelpCircle,
  };
}

export function ConfigurationPage() {
  const [searchParams] = useSearchParams();
  const {
    db,
    user,
    signInDemo,
    addModification,
    updateModificationVerification,
    attachModificationDocument,
  } = useSentra();

  const vehicle =
    db.vehicles.find((v) => v.id === searchParams.get('vehicle')) ?? db.vehicles[0];
  const mods = db.modifications.filter((m) => m.vehicle_id === vehicle?.id);

  const [selectedMod, setSelectedMod] = useState<VehicleModification | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    parameter: 'propulsion' as ModificationParameter,
    modification_type: '',
    baseline_value: '',
    declared_value: '',
    safety_relevant: true,
    safety_note: '',
  });
  const [fileMeta, setFileMeta] = useState<SupportingDocument | null>(null);
  const [error, setError] = useState('');

  const isAdmin = user?.role === 'admin';

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicle) return;
    if (!form.modification_type.trim() || !form.declared_value.trim()) {
      setError('Enter a name and what changed (or write "Unknown").');
      return;
    }
    setError('');
    addModification({
      vehicle_id: vehicle.id,
      parameter: form.parameter,
      modification_type: form.modification_type,
      baseline_value: form.baseline_value || vehicle.propulsion_type,
      declared_value: form.declared_value,
      safety_relevant: form.safety_relevant,
      safety_note: form.safety_note,
      supporting_document: fileMeta,
    });
    setForm({
      parameter: 'propulsion',
      modification_type: '',
      baseline_value: '',
      declared_value: '',
      safety_relevant: true,
      safety_note: '',
    });
    setFileMeta(null);
    setShowAdd(false);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-4">
      {/* Simple, Calm Header */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Vehicle Changes
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Factory baseline compared against owner declarations for{' '}
            <span className="font-mono-data text-cyan-300 font-semibold">
              {vehicle?.registration_number}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="sentra-3d-btn sentra-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-white text-xs font-extrabold"
        >
          <Plus className="w-4 h-4" /> Add Change
        </button>
      </div>

      {/* Distinct Horizontal Telemetry Comparison Strips (unique layout vs other tabs!) */}
      <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-y-auto pr-0.5">
        {mods.map((mod) => {
          const delta = computeConfigurationDelta(mod);
          const badge = simpleStatus(mod.verification_status);
          const Icon = badge.icon;

          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => setSelectedMod(mod)}
              className={`sentra-3d-btn text-left rounded-2xl border px-5 py-4 grid grid-cols-1 md:grid-cols-12 items-center gap-3 ${
                delta.requiresResponderWarning
                  ? 'border-amber-400/65 bg-gradient-to-r from-[#24180A]/95 via-[#13192B]/95 to-[#0B1730]/95'
                  : 'sentra-glass'
              }`}
            >
              {/* Left: Parameter + Status LED */}
              <div className="md:col-span-4 flex items-center gap-3 min-w-0">
                <span
                  className={`w-2.5 h-10 rounded-full shrink-0 ${
                    delta.requiresResponderWarning
                      ? 'bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.75)]'
                      : badge.label === 'Verified'
                        ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.7)]'
                        : 'bg-slate-500'
                  }`}
                />
                <div className="min-w-0">
                  <h2 className="text-base font-extrabold text-white truncate">
                    {getParameterLabel(mod.parameter)}
                  </h2>
                  <p className="text-xs text-slate-200 truncate">{mod.modification_type}</p>
                </div>
              </div>

              {/* Center: Visual Factory → Declared Track */}
              <div className="md:col-span-5 flex items-center gap-2.5 text-xs min-w-0">
                <div className="flex-1 rounded-xl bg-black/35 border border-white/15 px-3 py-2 min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-slate-300 font-semibold">Factory</p>
                  <p className="font-bold text-white truncate mt-0.5">{mod.baseline_value}</p>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0" style={{ color: 'var(--sentra-accent)' }} />
                <div
                  className={`flex-1 rounded-xl border px-3 py-2 min-w-0 ${
                    delta.hasDifference
                      ? 'bg-amber-500/20 border-amber-400/70'
                      : 'bg-black/35 border-white/15'
                  }`}
                >
                  <p className="text-[10px] uppercase tracking-wider text-slate-200 font-semibold">Declared</p>
                  <p className={`font-extrabold truncate mt-0.5 ${delta.hasDifference ? 'text-amber-200' : 'text-white'}`}>
                    {mod.declared_value}
                  </p>
                </div>
              </div>

              {/* Right: Status Pill + Inspect cue */}
              <div className="md:col-span-3 flex items-center md:justify-end gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-bold shrink-0 ${badge.cls}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {badge.label}
                </span>
                <span className="text-xs font-bold" style={{ color: 'var(--sentra-accent)' }}>
                  →
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Simple Modal: Card Details / Attach Doc / Admin Verify */}
      {selectedMod && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="max-w-md w-full rounded-2xl border border-blue-500/50 bg-[#0A162E] text-white p-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold">{getParameterLabel(selectedMod.parameter)}</h2>
                <p className="text-xs text-slate-400">{selectedMod.modification_type}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMod(null)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-slate-900/90 border border-slate-700 p-3.5 text-xs space-y-1.5">
              <p>
                <span className="text-slate-400">Factory:</span>{' '}
                <strong className="text-white">{selectedMod.baseline_value}</strong>
              </p>
              <p>
                <span className="text-slate-400">Declared:</span>{' '}
                <strong className="text-amber-300">{selectedMod.declared_value}</strong>
              </p>
              <p>
                <span className="text-slate-400">Source:</span> {selectedMod.source}
              </p>
              <p>
                <span className="text-slate-400">Updated:</span> {formatTimestamp(selectedMod.declared_at)}
              </p>
              <p className="text-slate-300 pt-1.5 border-t border-slate-800">
                {selectedMod.safety_note}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <label className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-slate-600 bg-slate-800 hover:bg-slate-700 font-semibold cursor-pointer">
                <FileUp className="w-4 h-4 text-cyan-400" />
                {selectedMod.supporting_document ? 'Replace Doc' : 'Attach Proof'}
                <input
                  type="file"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    attachModificationDocument(selectedMod.id, {
                      name: f.name,
                      size_bytes: f.size,
                      mime_type: f.type || 'application/octet-stream',
                      uploaded_at: new Date().toISOString(),
                    });
                    setSelectedMod(null);
                  }}
                />
              </label>

              {isAdmin ? (
                <button
                  type="button"
                  onClick={() => {
                    updateModificationVerification(selectedMod.id, 'manufacturer_verified');
                    setSelectedMod(null);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold"
                >
                  <ShieldCheck className="w-4 h-4" /> Mark Verified
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => signInDemo('admin')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 font-bold"
                >
                  <ShieldCheck className="w-4 h-4" /> Admin Verify
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Simple Modal: Add Change */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="max-w-md w-full rounded-2xl border border-blue-500/50 bg-[#0A162E] text-white p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">Report a Vehicle Change</h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="space-y-3 text-xs">
              <select
                value={form.parameter}
                onChange={(e) => setForm({ ...form, parameter: e.target.value as ModificationParameter })}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-white"
              >
                {PARAMS.map((p) => (
                  <option key={p} value={p}>
                    {getParameterLabel(p)}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={form.modification_type}
                onChange={(e) => setForm({ ...form, modification_type: e.target.value })}
                placeholder="What changed? (e.g. LPG Conversion Kit)"
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-white"
              />

              <input
                type="text"
                value={form.declared_value}
                onChange={(e) => setForm({ ...form, declared_value: e.target.value })}
                placeholder='New value (e.g. LPG cylinder or "Unknown")'
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-white"
              />

              <label className="inline-flex items-center gap-2 text-slate-300 cursor-pointer">
                <FileUp className="w-4 h-4 text-cyan-400" />
                {fileMeta ? `${fileMeta.name} (${formatFileSize(fileMeta.size_bytes)})` : 'Optional document (metadata only)'}
                <input
                  type="file"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setFileMeta({
                      name: f.name,
                      size_bytes: f.size,
                      mime_type: f.type || 'application/octet-stream',
                      uploaded_at: new Date().toISOString(),
                    });
                  }}
                />
              </label>

              {error && <p className="text-red-400 font-semibold">{error}</p>}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 font-bold text-sm"
              >
                Save as Unverified
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

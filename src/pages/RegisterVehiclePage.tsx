import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { useSentra } from '../context/SentraContext';
import type { PropulsionType, VehicleCategory } from '../types/sentra';
import { SectionCard } from '../components/ui/Primitives';

const PROPULSION_OPTIONS: PropulsionType[] = ['Petrol', 'Diesel', 'CNG', 'LPG', 'Hybrid', 'Electric'];
const CATEGORY_OPTIONS: VehicleCategory[] = [
  'Hatchback',
  'Sedan',
  'SUV / Crossover',
  'MPV / Van',
  'Commercial Light',
  'Two-Wheeler',
  'Other',
];

export function RegisterVehiclePage() {
  const { registerVehicle } = useSentra();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    registration_number: '',
    vin: '',
    manufacturer: '',
    model: '',
    variant: '',
    manufacturing_year: 2025,
    propulsion_type: 'Electric' as PropulsionType,
    seating_capacity: 5,
    vehicle_category: 'SUV / Crossover' as VehicleCategory,
    body_color: '',
    declared_occupant_count: 2,
    declared_propulsion_note: '',
  });

  const validateStep = (targetStep: number): boolean => {
    const nextErrors: Record<string, string> = {};
    if (targetStep === 1) {
      if (!form.registration_number.trim() || form.registration_number.trim().length < 4) {
        nextErrors.registration_number = 'Enter a valid registration number (at least 4 characters).';
      }
      if (form.vin.trim() && form.vin.trim().length < 8) {
        nextErrors.vin = 'VIN should be at least 8 characters if provided.';
      }
      if (!form.manufacturer.trim()) nextErrors.manufacturer = 'Manufacturer is required.';
      if (!form.model.trim()) nextErrors.model = 'Model name is required.';
    }
    if (targetStep === 2) {
      if (form.manufacturing_year < 1980 || form.manufacturing_year > 2027) {
        nextErrors.manufacturing_year = 'Enter a manufacturing year between 1980 and 2027.';
      }
      if (form.seating_capacity < 1 || form.seating_capacity > 8) {
        nextErrors.seating_capacity = 'Seating capacity must be between 1 and 8 for the seat diagram.';
      }
    }
    if (targetStep === 3) {
      if (form.declared_occupant_count < 0 || form.declared_occupant_count > form.seating_capacity) {
        nextErrors.declared_occupant_count = `Must be between 0 and ${form.seating_capacity}.`;
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) setStep((s) => Math.min(4, s + 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) return;
    const newId = registerVehicle(form);
    navigate(`/passport/${newId}`);
  };

  const steps = [
    { num: 1, title: 'Vehicle Identity' },
    { num: 2, title: 'Technical Specs' },
    { num: 3, title: 'Occupant Context' },
    { num: 4, title: 'Review & Create' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <p className="text-[11px] font-mono-data uppercase tracking-wider text-blue-700 font-semibold">
          Multi-Step Onboarding
        </p>
        <h1 className="text-2xl font-bold text-slate-900 mt-1">Register a Vehicle Emergency Passport</h1>
        <p className="text-sm text-slate-600 mt-1">
          New records are labelled as owner-reported demo entries until backed by verified source documents.
        </p>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {steps.map((s) => {
          const active = step === s.num;
          const done = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                if (s.num < step) setStep(s.num);
              }}
              className={`rounded-lg border px-3 py-2.5 text-left transition ${
                active
                  ? 'bg-[#090E1A] text-white border-[#090E1A]'
                  : done
                    ? 'bg-blue-50 text-blue-900 border-blue-200'
                    : 'bg-white text-slate-500 border-slate-200'
              }`}
            >
              <span className="text-[10px] font-mono-data uppercase flex items-center gap-1">
                {done && <CheckCircle2 className="w-3 h-3 text-blue-600" />}
                Step {s.num}
              </span>
              <p className="text-xs font-bold mt-0.5">{s.title}</p>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit}>
        <SectionCard>
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Registration Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.registration_number}
                    onChange={(e) => setForm({ ...form, registration_number: e.target.value })}
                    placeholder="e.g. DL-08-EV-2290 (Demo)"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-mono-data uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.registration_number && (
                    <p className="text-xs text-red-600 mt-1">{errors.registration_number}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    VIN <span className="text-slate-400 font-normal">(optional for demo)</span>
                  </label>
                  <input
                    type="text"
                    value={form.vin}
                    onChange={(e) => setForm({ ...form, vin: e.target.value })}
                    placeholder="e.g. MA3DEMO00012345"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm font-mono-data uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.vin && <p className="text-xs text-red-600 mt-1">{errors.vin}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Manufacturer <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.manufacturer}
                    onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
                    placeholder="e.g. NovaAuto (Demo)"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.manufacturer && (
                    <p className="text-xs text-red-600 mt-1">{errors.manufacturer}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Model <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                    placeholder="e.g. Meridian EV"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.model && <p className="text-xs text-red-600 mt-1">{errors.model}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Variant</label>
                  <input
                    type="text"
                    value={form.variant}
                    onChange={(e) => setForm({ ...form, variant: e.target.value })}
                    placeholder="e.g. Touring AWD"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Manufacturing Year <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1980}
                    max={2027}
                    value={form.manufacturing_year}
                    onChange={(e) =>
                      setForm({ ...form, manufacturing_year: Number(e.target.value) })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.manufacturing_year && (
                    <p className="text-xs text-red-600 mt-1">{errors.manufacturing_year}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Vehicle Category
                  </label>
                  <select
                    value={form.vehicle_category}
                    onChange={(e) =>
                      setForm({ ...form, vehicle_category: e.target.value as VehicleCategory })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Manufacturer Baseline Fuel / Propulsion Type
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PROPULSION_OPTIONS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setForm({ ...form, propulsion_type: p })}
                      className={`py-2.5 px-3 rounded-md border text-xs font-semibold transition ${
                        form.propulsion_type === p
                          ? 'bg-[#090E1A] text-cyan-300 border-[#090E1A]'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Seating Capacity (1–8)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={form.seating_capacity}
                    onChange={(e) =>
                      setForm({ ...form, seating_capacity: Number(e.target.value) })
                    }
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {errors.seating_capacity && (
                    <p className="text-xs text-red-600 mt-1">{errors.seating_capacity}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Body Colour <span className="text-slate-400 font-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={form.body_color}
                    onChange={(e) => setForm({ ...form, body_color: e.target.value })}
                    placeholder="e.g. Arctic Silver"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Typical Declared Occupants (optional context)
                </label>
                <input
                  type="number"
                  min={0}
                  max={form.seating_capacity}
                  value={form.declared_occupant_count}
                  onChange={(e) =>
                    setForm({ ...form, declared_occupant_count: Number(e.target.value) })
                  }
                  className="w-full sm:w-48 rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.declared_occupant_count && (
                  <p className="text-xs text-red-600 mt-1">{errors.declared_occupant_count}</p>
                )}
                <p className="text-xs text-slate-500 mt-1">
                  You can assign exact seats, child restraints, and privacy rules in the Occupant Map after creating the passport.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Any known propulsion modification? <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  value={form.declared_propulsion_note}
                  onChange={(e) =>
                    setForm({ ...form, declared_propulsion_note: e.target.value })
                  }
                  placeholder="Leave blank if unchanged, e.g. Aftermarket CNG kit installed"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-600" />
                <p className="leading-relaxed">
                  Sentra never fabricates manufacturer rescue specifications. Newly created passports
                  explicitly mark rescue component locations as{' '}
                  <strong>&ldquo;Not available in current verified source&rdquo;</strong> until an OEM
                  reference document is linked.
                </p>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Review Vehicle Passport Summary</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded border border-slate-200 bg-slate-50 p-3">
                  <p className="text-slate-500 uppercase text-[10px] font-semibold">Registration</p>
                  <p className="font-mono-data font-bold text-slate-900 mt-0.5">
                    {form.registration_number.toUpperCase()}
                  </p>
                </div>
                <div className="rounded border border-slate-200 bg-slate-50 p-3">
                  <p className="text-slate-500 uppercase text-[10px] font-semibold">Vehicle</p>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {form.manufacturer} {form.model} {form.variant} ({form.manufacturing_year})
                  </p>
                </div>
                <div className="rounded border border-slate-200 bg-slate-50 p-3">
                  <p className="text-slate-500 uppercase text-[10px] font-semibold">Baseline Propulsion</p>
                  <p className="font-bold text-slate-900 mt-0.5">{form.propulsion_type}</p>
                </div>
                <div className="rounded border border-slate-200 bg-slate-50 p-3">
                  <p className="text-slate-500 uppercase text-[10px] font-semibold">Seating / Declared</p>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {form.seating_capacity} seats · {form.declared_occupant_count} declared occupant(s)
                  </p>
                </div>
              </div>
              {form.declared_propulsion_note && (
                <div className="rounded border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                  <strong>Owner-reported propulsion delta:</strong> {form.declared_propulsion_note}{' '}
                  (will be flagged unverified for responders).
                </div>
              )}
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex items-center justify-between pt-5 mt-6 border-t border-slate-100">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
              >
                Continue <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#090E1A] hover:bg-slate-800 text-white text-xs font-semibold transition"
              >
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                Create Vehicle Emergency Passport
              </button>
            )}
          </div>
        </SectionCard>
      </form>
    </div>
  );
}

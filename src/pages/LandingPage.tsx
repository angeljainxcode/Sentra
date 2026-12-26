import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Car,
  CheckCircle2,
  Database,
  GitCompare,
  Lock,
  QrCode,
  ShieldCheck,
  Siren,
  Users,
  WifiOff,
} from 'lucide-react';
import { DisclaimerBanner, SentraLogo, StatusBadge } from '../components/ui/Primitives';

const FLOW_STEPS = [
  {
    step: '01',
    title: 'Vehicle Baseline & Passport',
    detail:
      'Owner registers vehicle identity, propulsion, and seating context. Source-backed manufacturer rescue entries remain separated from owner declarations.',
    tag: 'PASSPORT v2',
    tone: 'info' as const,
  },
  {
    step: '02',
    title: 'Configuration Delta Engine',
    detail:
      'Sentra compares manufacturer baseline against owner-declared modifications—flagging safety-relevant changes such as Petrol → LPG conversion as unverified.',
    tag: 'DELTA DETECTED',
    tone: 'amber' as const,
  },
  {
    step: '03',
    title: 'Occupant Uncertainty Engine',
    detail:
      'When 3 occupants are declared and only 2 are located, Sentra explicitly highlights 1 unaccounted for. It never assumes absence or safety.',
    tag: '1 UNACCOUNTED',
    tone: 'urgent' as const,
  },
  {
    step: '04',
    title: 'Opaque QR & Offline Capsule',
    detail:
      'First responders scan a zero-PII opaque token and open the prioritised Responder View—including locally cached capsules when network drops.',
    tag: 'OFFLINE READY',
    tone: 'info' as const,
  },
];

export function LandingPage() {
  const [activeStep, setActiveStep] = useState(1);

  return (
    <div className="min-h-screen bg-[#090E1A] text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#090E1A]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/">
            <SentraLogo dark />
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300">
            <a href="#problem" className="hover:text-white transition">
              Problem
            </a>
            <a href="#capabilities" className="hover:text-white transition">
              Capabilities
            </a>
            <a href="#how-it-works" className="hover:text-white transition">
              How It Works
            </a>
            <a href="#provenance" className="hover:text-white transition">
              Provenance
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link
              to="/auth"
              className="px-3 py-1.5 text-xs font-semibold text-slate-200 hover:text-white transition"
            >
              Sign In
            </Link>
            <Link
              to="/dashboard"
              className="px-3.5 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition"
            >
              Open Demo
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden grid-bg-dark border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-mono-data uppercase tracking-wider text-cyan-300">
              <span>Sentra</span>
              <span className="text-slate-500">·</span>
              <span>Emergency Care That Saves Crash Victims</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.07] text-white">
              When seconds matter,{' '}
              <span className="text-cyan-400">vehicle intelligence</span> matters.
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              Your vehicle has a story. Rescuers need to know it. Sentra creates a digital{' '}
              <strong className="text-white font-semibold">Vehicle Emergency Passport</strong> that
              surfaces configuration differences, occupant uncertainty, and data provenance—never
              pretending to know what cannot be verified.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition shadow-lg shadow-blue-950/50"
              >
                Create Vehicle Passport
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/responder"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-slate-600 bg-slate-900/70 hover:bg-slate-800 text-white text-sm font-semibold transition"
              >
                <Siren className="w-4 h-4 text-red-400" />
                Explore Responder View
              </Link>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" /> Software-only prototype
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-cyan-400" /> Zero-PII opaque QR tokens
              </span>
              <span className="inline-flex items-center gap-1.5">
                <WifiOff className="w-3.5 h-3.5 text-cyan-400" /> IndexedDB offline capsule
              </span>
            </div>
          </div>

          {/* Interactive Data Flow Card */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-slate-700/80 bg-[#0D1526] p-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div>
                  <p className="text-[10px] font-mono-data uppercase tracking-wider text-cyan-400">
                    Interactive Signal Pipeline
                  </p>
                  <h2 className="text-sm font-bold text-white mt-0.5">
                    How vehicle intelligence reaches responders
                  </h2>
                </div>
                <span className="text-[10px] font-mono-data text-slate-400">
                  {activeStep + 1}/4
                </span>
              </div>

              <div className="space-y-2.5">
                {FLOW_STEPS.map((s, idx) => {
                  const selected = activeStep === idx;
                  return (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      className={`w-full text-left rounded-lg border p-3 transition ${
                        selected
                          ? 'bg-slate-800/80 border-cyan-500/60'
                          : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2.5">
                          <span className="font-mono-data text-[11px] font-bold text-cyan-400">
                            {s.step}
                          </span>
                          <span className="text-xs font-bold text-white">{s.title}</span>
                        </span>
                        <StatusBadge tone={s.tone} label={s.tag} dark />
                      </div>
                      {selected && (
                        <p className="text-xs text-slate-300 mt-2 pl-6 leading-relaxed">
                          {s.detail}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Try the pre-seeded EV highway crash demo</span>
                <Link
                  to="/responder"
                  className="font-semibold text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1"
                >
                  Open <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem vs Solution */}
      <section id="problem" className="bg-[#F4F6FA] text-slate-900 py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-slate-200 bg-white p-7">
              <p className="text-[11px] font-mono-data uppercase tracking-wider text-red-600 font-semibold">
                The Problem
              </p>
              <h2 className="text-2xl font-bold text-slate-900 mt-2">
                Model-level rescue sheets do not describe an individual vehicle.
              </h2>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                Standard rescue guides tell responders how a vehicle left the factory. On the road,
                two cars of the same model can carry radically different hazards and occupant
                realities:
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  Aftermarket LPG/CNG conversions or auxiliary 12V wiring not listed on OEM sheets.
                </li>
                <li className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  Unknown or incomplete technical specifications silently replaced with guesses.
                </li>
                <li className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  Unclear occupant counts where an unlocated passenger could be mistaken as absent.
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-blue-200 bg-white p-7">
              <p className="text-[11px] font-mono-data uppercase tracking-wider text-blue-700 font-semibold">
                The Sentra Solution
              </p>
              <h2 className="text-2xl font-bold text-slate-900 mt-2">
                Configuration-aware intelligence with honest provenance.
              </h2>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                Sentra binds every critical data point to its source, timestamp, and verification
                level—making the gap between verified facts, reported information, and unknown
                values unmistakable in seconds.
              </p>
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-3">
                  <StatusBadge tone="info" label="OEM Verified" />
                  <p className="text-slate-600 mt-1.5">Backed by manufacturer reference document.</p>
                </div>
                <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-3">
                  <StatusBadge tone="amber" label="Owner Reported" />
                  <p className="text-slate-600 mt-1.5">Unverified declaration—confirm physically.</p>
                </div>
                <div className="rounded-lg border border-red-200 bg-red-50/60 p-3">
                  <StatusBadge tone="urgent" label="Unaccounted For" />
                  <p className="text-slate-600 mt-1.5">Not yet located. Never assumed absent.</p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-100 p-3">
                  <StatusBadge tone="unknown" label="Unknown" />
                  <p className="text-slate-600 mt-1.5">Preserved honestly instead of defaulted.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Core Capabilities */}
      <section id="capabilities" className="bg-white text-slate-900 py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <p className="text-[11px] font-mono-data uppercase tracking-wider text-blue-700 font-semibold">
              Core Capabilities
            </p>
            <h2 className="text-3xl font-bold text-slate-900 mt-1.5 tracking-tight">
              Built for operational clarity under uncertainty.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl border border-slate-200 p-6 flex flex-col justify-between bg-slate-50/40">
              <div>
                <div className="w-10 h-10 rounded-lg bg-[#090E1A] text-cyan-400 flex items-center justify-center mb-4">
                  <GitCompare className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Configuration Delta Engine</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Compares manufacturer baseline against individual vehicle declarations and
                  verified records. Flags unverified safety-relevant changes without claiming
                  physical detection.
                </p>
              </div>
              <Link
                to="/configuration"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 mt-5"
              >
                Inspect Delta Engine <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="rounded-xl border border-slate-200 p-6 flex flex-col justify-between bg-slate-50/40">
              <div>
                <div className="w-10 h-10 rounded-lg bg-[#090E1A] text-red-400 flex items-center justify-center mb-4">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Occupant Uncertainty Engine</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Dynamic seating layout that tracks declared occupants versus located reports.
                  Preserves unaccounted-for status, source attribution, and child-restraint context.
                </p>
              </div>
              <Link
                to="/occupants"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 mt-5"
              >
                Open Occupant Map <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="rounded-xl border border-slate-200 p-6 flex flex-col justify-between bg-slate-50/40">
              <div>
                <div className="w-10 h-10 rounded-lg bg-[#090E1A] text-emerald-400 flex items-center justify-center mb-4">
                  <WifiOff className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Offline Rescue Capsule</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Caches opened emergency profiles inside IndexedDB with an opaque QR reference.
                  Queues responder observations offline and synchronises append-only when connectivity
                  returns.
                </p>
              </div>
              <Link
                to="/qr"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-800 mt-5"
              >
                Explore QR Capsule <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-[#090E1A] text-white py-16 lg:py-20 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <p className="text-[11px] font-mono-data uppercase tracking-wider text-cyan-400 font-semibold">
              How It Works
            </p>
            <h2 className="text-3xl font-bold mt-1.5">Register → Configure → Activate → Respond</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: Car, num: '01', title: 'Register', desc: 'Create a Vehicle Emergency Passport with baseline propulsion and seating capacity.' },
              { icon: GitCompare, num: '02', title: 'Configure', desc: 'Declare modifications, attach document metadata, and map optional occupant seats.' },
              { icon: QrCode, num: '03', title: 'Activate', desc: 'Run a simulated crash or scan the vehicle’s zero-PII opaque Emergency QR code.' },
              { icon: Siren, num: '04', title: 'Respond', desc: 'Open prioritised Responder View, work offline from cache, and log observations append-only.' },
            ].map((item) => (
              <div key={item.num} className="rounded-xl border border-slate-800 bg-[#0D1526] p-5">
                <div className="flex items-center justify-between mb-3">
                  <item.icon className="w-5 h-5 text-cyan-400" />
                  <span className="font-mono-data text-xs text-slate-500">{item.num}</span>
                </div>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Responsible Use & Provenance */}
      <section id="provenance" className="bg-[#F4F6FA] text-slate-900 py-16 border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-mono-data uppercase tracking-wider text-slate-500 font-semibold">
                Responsible Use &amp; Data Provenance
              </p>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">
                Honesty is a safety feature.
              </h2>
            </div>
            <Link
              to="/audit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 self-start"
            >
              <Database className="w-3.5 h-3.5" /> View Rescue Trace
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="rounded-lg bg-white border border-slate-200 p-4">
              <ShieldCheck className="w-4 h-4 text-blue-600 mb-2" />
              <p className="font-bold text-slate-900">No fabricated OEM specs</p>
              <p className="text-slate-600 mt-1 leading-relaxed">
                Demo vehicle rescue cards are explicitly marked illustrative. Unavailable fields
                state &ldquo;Not available in current verified source.&rdquo;
              </p>
            </div>
            <div className="rounded-lg bg-white border border-slate-200 p-4">
              <Lock className="w-4 h-4 text-blue-600 mb-2" />
              <p className="font-bold text-slate-900">Privacy by minimisation</p>
              <p className="text-slate-600 mt-1 leading-relaxed">
                QR codes encode only an opaque token—never personal occupant names, phone numbers,
                or medical diagnoses.
              </p>
            </div>
            <div className="rounded-lg bg-white border border-slate-200 p-4">
              <Database className="w-4 h-4 text-blue-600 mb-2" />
              <p className="font-bold text-slate-900">Append-only audit trail</p>
              <p className="text-slate-600 mt-1 leading-relaxed">
                Original incident reports are never silently overwritten. Corrections and offline
                syncs are recorded as new timestamped events.
              </p>
            </div>
          </div>

          <DisclaimerBanner />
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#060A14] text-slate-400 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <SentraLogo dark />
            <p className="text-xs text-slate-500 max-w-md">
              Your vehicle has a story. Rescuers need to know it. Hackathon prototype demonstrating
              vehicle-first emergency intelligence using local-first persistence and simulated
              incidents.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs">
            <Link to="/dashboard" className="hover:text-white transition">Dashboard</Link>
            <Link to="/configuration" className="hover:text-white transition">Configuration Intel</Link>
            <Link to="/simulate" className="hover:text-white transition">Simulation</Link>
            <Link to="/responder" className="hover:text-white transition">Responder View</Link>
            <Link to="/qr" className="hover:text-white transition">QR Capsule</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

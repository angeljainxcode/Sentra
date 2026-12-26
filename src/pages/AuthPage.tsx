import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Car, Info, Shield, Siren, UserCheck } from 'lucide-react';
import { useSentra } from '../context/SentraContext';
import type { UserRole } from '../types/sentra';
import { SentraLogo } from '../components/ui/Primitives';

export function AuthPage() {
  const { signInDemo, signInLocal, user } = useSentra();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('owner');
  const [error, setError] = useState('');

  const handleDemo = (selectedRole: UserRole) => {
    signInDemo(selectedRole);
    navigate(selectedRole === 'responder' ? '/responder' : selectedRole === 'admin' ? '/configuration' : '/dashboard');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid email address for the local demo session.');
      return;
    }
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Enter your display name (at least 2 characters).');
      return;
    }
    setError('');
    signInLocal(email, name, role);
    navigate(role === 'responder' ? '/responder' : role === 'admin' ? '/configuration' : '/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#090E1A] grid-bg-dark flex flex-col">
      <header className="px-6 h-16 flex items-center justify-between border-b border-slate-800/80">
        <Link to="/">
          <SentraLogo dark />
        </Link>
        <Link to="/dashboard" className="text-xs font-semibold text-cyan-400 hover:text-cyan-300">
          Back to Demo Workspace
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 rounded-xl overflow-hidden border border-slate-700/80 shadow-2xl bg-white">
          {/* Left: One-Click Demo Access */}
          <div className="lg:col-span-6 bg-[#0D1526] text-white p-7 flex flex-col justify-between">
            <div>
              <p className="text-[11px] font-mono-data uppercase tracking-wider text-cyan-400">
                Hackathon Demo Access
              </p>
              <h1 className="text-2xl font-bold mt-2">Explore Sentra instantly by role.</h1>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Select a clearly labelled demo session below to evaluate role-based views without
                creating an account.
              </p>

              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleDemo('owner')}
                  className="w-full text-left p-3.5 rounded-lg border border-slate-700 bg-slate-900/70 hover:border-cyan-500/70 transition flex items-start gap-3"
                >
                  <Car className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-white flex items-center justify-between">
                      Vehicle Owner (Demo)
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Register vehicles, edit passports, declare modifications, manage occupant map.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleDemo('responder')}
                  className="w-full text-left p-3.5 rounded-lg border border-red-500/30 bg-red-950/20 hover:border-red-400 transition flex items-start gap-3"
                >
                  <Siren className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-white flex items-center justify-between">
                      Emergency Responder (Demo)
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    </p>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      Open prioritised Responder View, cached offline capsules, record observations.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleDemo('admin')}
                  className="w-full text-left p-3.5 rounded-lg border border-blue-500/30 bg-blue-950/20 hover:border-blue-400 transition flex items-start gap-3"
                >
                  <Shield className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-white flex items-center justify-between">
                      Administrator (Demo)
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    </p>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      Review declared configuration deltas and update verification statuses with audit trace.
                    </p>
                  </div>
                </button>
              </div>
            </div>

            <div className="mt-6 flex items-start gap-2 rounded-md border border-slate-700/80 bg-slate-900/80 p-3 text-[11px] text-slate-300">
              <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="leading-snug">
                <strong>Prototype Notice:</strong> Authentication in this demo runs locally in your
                browser and is not production-grade identity verification.
              </p>
            </div>
          </div>

          {/* Right: Local Sign In / Create Account */}
          <div className="lg:col-span-6 p-7 flex flex-col justify-center">
            <div className="flex rounded-md border border-slate-200 p-1 bg-slate-50 mb-6">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded transition ${
                  mode === 'signin' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded transition ${
                  mode === 'signup' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
                }`}
              >
                Create Account
              </button>
            </div>

            {user && (
              <div className="mb-4 rounded-md border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900 flex items-center gap-2">
                <UserCheck className="w-4 h-4 shrink-0" />
                <span>
                  Active demo session: <strong>{user.name}</strong> ({user.role})
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Kavya Sharma"
                    className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address (local demo session)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Workspace Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="owner">Vehicle Owner</option>
                  <option value="responder">Emergency Responder</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              {error && (
                <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition"
              >
                {mode === 'signin' ? 'Continue to Sentra' : 'Create Local Demo Account'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

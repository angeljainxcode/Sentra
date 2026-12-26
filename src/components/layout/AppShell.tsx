import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BatteryCharging,
  Car,
  CloudOff,
  Fan,
  Fuel,
  GitCompare,
  HeartPulse,
  MapPin,
  Minus,
  Music2,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Siren,
  SlidersHorizontal,
  User,
  Users,
  Wifi,
  WifiOff,
  Wind,
} from 'lucide-react';
import { useSentra } from '../../context/SentraContext';
import type { UserRole } from '../../types/sentra';
import { ConfirmDialog, SentraLogo, ToastContainer } from '../ui/Primitives';
import { CarControlsSheet } from './CarControlsSheet';

export type SentraTheme = 'cyber' | 'crimson' | 'emerald' | 'hyper';

const SENTRA_THEMES: { id: SentraTheme; label: string; dot: string }[] = [
  { id: 'cyber', label: 'Cyber', dot: '#22d3ee' },
  { id: 'crimson', label: 'Crimson', dot: '#fb7185' },
  { id: 'emerald', label: 'Emerald', dot: '#2dd4bf' },
  { id: 'hyper', label: 'Hyper', dot: '#c084fc' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    db,
    user,
    signInDemo,
    isEffectivelyOffline,
    isSimulatedOffline,
    setSimulatedOffline,
    pendingSync,
    syncPendingQueue,
    resetDemoData,
    toasts,
    dismissToast,
  } = useSentra();

  const [now, setNow] = useState(() => new Date());
  const [confirmReset, setConfirmReset] = useState(false);
  const [cabinTemp, setCabinTemp] = useState(21);
  const [defrostOn, setDefrostOn] = useState(false);
  const [fanSpeed, setFanSpeed] = useState(2);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [theme, setTheme] = useState<SentraTheme>(() => {
    try {
      return (localStorage.getItem('sentra_theme_v1') as SentraTheme) || 'cyber';
    } catch {
      return 'cyber';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('sentra_theme_v1', theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  const cycleTheme = () => {
    const idx = SENTRA_THEMES.findIndex((t) => t.id === theme);
    setTheme(SENTRA_THEMES[(idx + 1) % SENTRA_THEMES.length].id);
  };

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Rotary/keyboard shortcut UX (1-5 switch tabs, T cycles theme, C opens Crash Takeover)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const vid = activeVehicle?.id ?? '';
      if (e.key === '1') navigate(`/?vehicle=${vid}`);
      else if (e.key === '2') navigate(`/map?vehicle=${vid}`);
      else if (e.key === '3') navigate(`/configuration?vehicle=${vid}`);
      else if (e.key === '4') navigate(`/occupants?vehicle=${vid}`);
      else if (e.key === '5') navigate(`/assist?vehicle=${vid}`);
      else if (e.key === '6') navigate(`/responder/${vid}`);
      else if (e.key.toLowerCase() === 't') cycleTheme();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const pathParts = location.pathname.split('/').filter(Boolean);
  const urlVehicleId =
    (pathParts[0] === 'passport' || pathParts[0] === 'responder') && pathParts[1]
      ? pathParts[1]
      : new URLSearchParams(location.search).get('vehicle');

  const activeVehicle = db.vehicles.find((v) => v.id === urlVehicleId) ?? db.vehicles[0];
  const isHome = location.pathname === '/';
  const isDrivingMode = isHome;

  const timeString = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const handleSwitchVehicle = (vehId: string) => {
    if (location.pathname.startsWith('/configuration')) {
      navigate(`/configuration?vehicle=${vehId}`);
    } else if (location.pathname.startsWith('/occupants')) {
      navigate(`/occupants?vehicle=${vehId}`);
    } else if (location.pathname.startsWith('/assist')) {
      navigate(`/assist?vehicle=${vehId}`);
    } else if (location.pathname.startsWith('/map')) {
      navigate(`/map?vehicle=${vehId}`);
    } else if (location.pathname.startsWith('/responder')) {
      navigate(`/responder/${vehId}`);
    } else if (location.pathname.startsWith('/passport')) {
      navigate(`/passport/${vehId}`);
    } else {
      navigate(`/?vehicle=${vehId}`);
    }
  };

  const tabs = [
    { to: `/?vehicle=${activeVehicle?.id ?? ''}`, match: '/', label: 'Drive', icon: Car },
    { to: `/map?vehicle=${activeVehicle?.id ?? ''}`, match: '/map', label: 'Map', icon: MapPin },
    { to: `/configuration?vehicle=${activeVehicle?.id ?? ''}`, match: '/configuration', label: 'Config', icon: GitCompare },
    { to: `/occupants?vehicle=${activeVehicle?.id ?? ''}`, match: '/occupants', label: 'Seats', icon: Users },
    { to: `/assist?vehicle=${activeVehicle?.id ?? ''}`, match: '/assist', label: 'Help AI', icon: HeartPulse },
  ];

  const isRescueActive =
    location.pathname.startsWith('/responder') ||
    location.pathname.startsWith('/simulate') ||
    location.pathname.startsWith('/qr') ||
    location.pathname.startsWith('/scan') ||
    location.pathname.startsWith('/audit');

  return (
    <div className="h-dvh flex flex-col bg-[#05080F] text-slate-100 overflow-hidden">
      <div className="flex-1 min-h-0 flex flex-col lg:p-2">
        <div className="flex-1 min-h-0 flex flex-col bg-[#090F1D] lg:rounded-2xl lg:border lg:border-slate-700/70 lg:shadow-[0_24px_80px_rgba(0,0,0,0.7)] overflow-hidden">
          {/* ─── CLEAN AUTOMOTIVE HEAD UNIT STATUS BAR (hidden on / which has its own hero SENTRA header!) ─── */}
          {!isHome && (
          <header className="sticky top-0 z-30 h-14 bg-[#070B14]/95 backdrop-blur-md border-b border-slate-800 px-4 sm:px-5 flex items-center justify-between gap-3 no-print">
            {/* Left: Logo + Clock */}
            <div className="flex items-center gap-3 shrink-0">
              <Link to="/" className="hover:opacity-90 transition">
                <SentraLogo dark compact />
              </Link>
              <span className="font-mono-data text-lg font-bold text-white tracking-tight">
                {timeString}
              </span>
              <span className="hidden lg:inline text-xs font-semibold text-slate-400">
                24°C OUT
              </span>
            </div>

            {/* Center: Direct Vehicle Switcher Pills */}
            <div className="hidden md:flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-full">
              {db.vehicles.slice(0, 3).map((v) => {
                const selected = v.id === activeVehicle?.id;
                const isEv = v.propulsion_type === 'Electric' || v.propulsion_type === 'Hybrid';
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleSwitchVehicle(v.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono-data font-bold transition ${
                      selected
                        ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/50'
                        : 'text-slate-400 hover:text-white border border-transparent'
                    }`}
                  >
                    {isEv ? (
                      <BatteryCharging className="w-3.5 h-3.5 text-cyan-400" />
                    ) : (
                      <Fuel className="w-3.5 h-3.5 text-amber-400" />
                    )}
                    {v.registration_number}
                  </button>
                );
              })}
              <Link
                to="/register"
                title="Add Vehicle"
                className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <Plus className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Right: Connectivity + (Role ONLY when outside Driving Mode!) + Reset */}
            <div className="flex items-center gap-2 shrink-0">
              {pendingSync.length > 0 && !isEffectivelyOffline && (
                <button
                  type="button"
                  onClick={() => void syncPendingQueue()}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Sync ({pendingSync.length})
                </button>
              )}

              <button
                type="button"
                onClick={() => setSimulatedOffline(!isSimulatedOffline)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition ${
                  isEffectivelyOffline
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300'
                }`}
              >
                {isEffectivelyOffline ? (
                  <>
                    <WifiOff className="w-3.5 h-3.5" /> Offline
                  </>
                ) : (
                  <>
                    <Wifi className="w-3.5 h-3.5" /> 5G
                  </>
                )}
              </button>

              {/* Hide Admin/Role switcher on the primary Driving screen to avoid driver distraction! */}
              {!isDrivingMode && (
                <select
                  aria-label="Demo role"
                  value={user?.role ?? 'owner'}
                  onChange={(e) => signInDemo(e.target.value as UserRole)}
                  className="hidden sm:block rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="owner">Owner</option>
                  <option value="responder">Responder</option>
                  <option value="admin">Admin</option>
                </select>
              )}

              <Link
                to="/media"
                className="sentra-3d-btn sentra-btn-glass w-9 h-9 rounded-full flex items-center justify-center"
                title="Spotify & In-Car Call"
                aria-label="Spotify and Call"
              >
                <Music2 className="w-4 h-4 text-emerald-400" />
              </Link>
              <Link
                to="/profile"
                className="sentra-3d-btn sentra-btn-glass w-9 h-9 rounded-full flex items-center justify-center"
                title="Driver Profile & Emergency Contacts"
                aria-label="Driver Profile"
              >
                <User className="w-4 h-4" style={{ color: 'var(--sentra-accent)' }} />
              </Link>
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition"
                title="Reset Demo Data"
                aria-label="Reset Demo Data"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </header>
          )}

          {/* Mobile Vehicle Switcher */}
          {!isHome && (
          <div className="md:hidden flex items-center gap-1.5 px-3 py-2 bg-[#070B14] border-b border-slate-800 overflow-x-auto no-scrollbar no-print">
            {db.vehicles.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => handleSwitchVehicle(v.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-mono-data font-bold shrink-0 border ${
                  v.id === activeVehicle?.id
                    ? 'bg-cyan-500/20 text-cyan-200 border-cyan-500/50'
                    : 'bg-slate-900 text-slate-400 border-slate-800'
                }`}
              >
                {v.registration_number}
              </button>
            ))}
          </div>
          )}

          {isEffectivelyOffline && (
            <div className="bg-amber-500 text-slate-950 px-4 py-1.5 text-xs font-semibold flex flex-wrap items-center justify-between gap-2 no-print">
              <span className="inline-flex items-center gap-2">
                <CloudOff className="w-4 h-4 shrink-0" />
                Offline Mode — Using cached device capsule. Queued updates: {pendingSync.length}
              </span>
              {isSimulatedOffline && (
                <button type="button" onClick={() => setSimulatedOffline(false)} className="underline font-bold">
                  Restore 5G
                </button>
              )}
            </div>
          )}

          {/* ─── VIEWPORT (unified dynamic theme stage + smooth 3D transitions!) ──── */}
          <main
            className={`flex-1 min-h-0 flex flex-col sentra-stage sentra-grid-floor text-white ${
              isHome
                ? 'p-2.5 sm:p-3.5 overflow-y-auto lg:overflow-hidden'
                : 'px-4 py-3 sm:px-5 sm:py-3.5 overflow-y-auto'
            }`}
          >
            <div
              key={location.pathname}
              className="max-w-[1440px] w-full mx-auto flex-1 min-h-0 flex flex-col sentra-page-enter"
            >
              {children}
            </div>
          </main>

          {/* ─── TRUE AUTOMOTIVE BOTTOM DOCK (shrink-0, never overlaps content!) ─── */}
          <nav
            aria-label="Sentra Automotive Dock"
            className="shrink-0 z-30 h-[68px] bg-[#070B14]/95 backdrop-blur-xl border-t border-slate-800 px-3 sm:px-5 flex items-center justify-between gap-2 no-print"
          >
            {/* Left: Real HVAC / Climate Control (automotive essential!) */}
            <div className="hidden sm:flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setCabinTemp((t) => Math.max(16, t - 1))}
                className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 hover:bg-slate-800 flex items-center justify-center"
                aria-label="Decrease cabin temperature"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-12 text-center font-mono-data text-base font-bold text-white">
                {cabinTemp}°
              </span>
              <button
                type="button"
                onClick={() => setCabinTemp((t) => Math.min(28, t + 1))}
                className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 hover:bg-slate-800 flex items-center justify-center"
                aria-label="Increase cabin temperature"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDefrostOn((d) => !d)}
                className={`w-10 h-10 rounded-xl border flex items-center justify-center transition ${
                  defrostOn
                    ? 'bg-amber-500/25 border-amber-400 text-amber-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                }`}
                aria-label="Toggle front defrost"
                title="Front Defrost"
              >
                <Wind className="w-4 h-4" />
              </button>
            </div>

            {/* Center: 6 Large Touch Navigation Targets */}
            <div className="flex-1 max-w-3xl mx-auto grid grid-cols-6 gap-1 sm:gap-1.5">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active =
                  tab.match === '/'
                    ? location.pathname === '/' || location.pathname.startsWith('/passport')
                    : location.pathname.startsWith(tab.match);
                return (
                  <NavLink
                    key={tab.label}
                    to={tab.to}
                    className={`sentra-3d-btn relative h-12 sm:h-13 rounded-2xl flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 font-bold text-[10px] sm:text-xs border transition ${
                      active
                        ? 'sentra-dock-active text-white'
                        : 'sentra-btn-glass text-slate-300 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4.5 h-4.5 shrink-0" style={active ? { color: 'var(--sentra-accent)' } : undefined} />
                    <span className="leading-none">{tab.label}</span>
                    {active && (
                      <span
                        className="absolute bottom-1 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full"
                        style={{ backgroundColor: 'var(--sentra-accent)', boxShadow: '0 0 8px var(--sentra-accent)' }}
                      />
                    )}
                  </NavLink>
                );
              })}

              <Link
                to={`/responder/${activeVehicle?.id ?? ''}`}
                className={`sentra-3d-btn sentra-btn-danger relative h-12 sm:h-13 rounded-2xl flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 font-extrabold text-[10px] sm:text-xs text-white transition ${
                  isRescueActive ? 'ring-2 ring-red-300/80' : ''
                }`}
              >
                <Siren className="w-4.5 h-4.5 shrink-0" />
                <span className="leading-none">Rescue</span>
              </Link>
            </div>

            {/* Right: Controls Drawer + Theme Switcher + Fan / Takeover */}
            <div className="hidden lg:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setControlsOpen(true)}
                className="sentra-3d-btn sentra-btn-glass h-10 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                title="Open full car controls"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" style={{ color: 'var(--sentra-accent)' }} />
                <span className="text-white">Controls</span>
              </button>
              <button
                type="button"
                onClick={cycleTheme}
                className="sentra-3d-btn sentra-btn-glass h-10 px-3 rounded-xl text-xs font-bold inline-flex items-center gap-1.5"
                title="Switch automotive theme (T)"
              >
                <Palette className="w-3.5 h-3.5" style={{ color: 'var(--sentra-accent)' }} />
                <span className="capitalize text-white">{theme}</span>
              </button>
              <button
                type="button"
                onClick={() => setFanSpeed((s) => (s >= 3 ? 0 : s + 1))}
                className={`h-10 px-2.5 rounded-xl border inline-flex items-center gap-1 text-xs font-mono-data font-bold transition ${
                  fanSpeed > 0
                    ? 'bg-slate-900 border-cyan-500/40 text-cyan-300'
                    : 'bg-slate-900 border-slate-800 text-slate-500'
                }`}
                aria-label="Cycle cabin fan speed"
                title={`Cabin Fan: ${fanSpeed === 0 ? 'OFF' : `Level ${fanSpeed}`}`}
              >
                <Fan className={`w-4 h-4 ${fanSpeed > 0 ? 'animate-spin' : ''}`} style={{ animationDuration: fanSpeed === 3 ? '0.9s' : fanSpeed === 2 ? '1.6s' : '2.8s' }} />
                <span>{fanSpeed === 0 ? 'OFF' : fanSpeed}</span>
              </button>
              <Link
                to={`/crash-mode?vehicle=${activeVehicle?.id ?? ''}`}
                className="h-10 px-3 rounded-xl bg-red-950/80 hover:bg-red-900 border border-red-500/50 text-red-200 text-xs font-bold inline-flex items-center gap-1.5 transition"
                title="Preview Post-Crash Takeover"
              >
                <Siren className="w-3.5 h-3.5" /> Takeover
              </Link>
            </div>
          </nav>
        </div>
      </div>

      <CarControlsSheet
        open={controlsOpen}
        onClose={() => setControlsOpen(false)}
        isEv={
          activeVehicle?.propulsion_type === 'Electric' ||
          activeVehicle?.propulsion_type === 'Hybrid'
        }
        registration={activeVehicle?.registration_number ?? 'DEMO'}
      />

      <ConfirmDialog
        open={confirmReset}
        title="Reset demo data?"
        description="Restores the original demo EV (KA-05-EV-9042) and ICE/LPG (MH-12-DP-4418) vehicles, incidents, and offline cache."
        confirmLabel="Reset"
        destructive
        onCancel={() => setConfirmReset(false)}
        onConfirm={async () => {
          setConfirmReset(false);
          await resetDemoData();
        }}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

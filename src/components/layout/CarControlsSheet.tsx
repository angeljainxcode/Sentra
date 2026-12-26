import { useState } from 'react';
import {
  AlertTriangle,
  Baby,
  CarFront,
  CloudRain,
  Flame,
  Gauge,
  KeyRound,
  Lightbulb,
  Lock,
  RefreshCcw,
  Shield,
  SlidersHorizontal,
  Snowflake,
  Unlock,
  Volume2,
  VolumeX,
  Wind,
  X,
  Zap,
} from 'lucide-react';

interface CarControlsSheetProps {
  open: boolean;
  onClose: () => void;
  isEv: boolean;
  registration: string;
}

export function CarControlsSheet({
  open,
  onClose,
  isEv,
  registration,
}: CarControlsSheetProps) {
  const [doorsLocked, setDoorsLocked] = useState(true);
  const [trunkOpen, setTrunkOpen] = useState(false);
  const [flapOpen, setFlapOpen] = useState(false);
  const [childLock, setChildLock] = useState(true);
  const [lights, setLights] = useState<'off' | 'auto' | 'on'>('auto');
  const [fogLights, setFogLights] = useState(false);
  const [hazards, setHazards] = useState(false);
  const [acOn, setAcOn] = useState(true);
  const [recirc, setRecirc] = useState(true);
  const [rearDefrost, setRearDefrost] = useState(false);
  const [seatHeatL, setSeatHeatL] = useState(0);
  const [seatHeatR, setSeatHeatR] = useState(0);
  const [driveMode, setDriveMode] = useState<'eco' | 'comfort' | 'sport'>('comfort');
  const [regen, setRegen] = useState<'low' | 'std' | 'high'>('std');
  const [traction, setTraction] = useState(true);
  const [wipers, setWipers] = useState<'off' | 'int' | 'low' | 'high'>('off');
  const [volume, setVolume] = useState(45);
  const [muted, setMuted] = useState(false);

  if (!open) return null;

  const btnBase =
    'sentra-3d-btn rounded-xl px-3 py-2.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 border transition';
  const activeCyan =
    'bg-cyan-500/20 border-cyan-400/70 text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.22)]';
  const activeAmber =
    'bg-amber-500/20 border-amber-400/75 text-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.25)]';
  const activeRed =
    'bg-red-600/30 border-red-400 text-red-100 shadow-[0_0_18px_rgba(239,68,68,0.38)] animate-pulse';
  const idleGlass = 'sentra-btn-glass text-slate-200';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-sm no-print"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl rounded-3xl border sentra-glass p-4 sm:p-5 text-white shadow-[0_-12px_60px_rgba(0,0,0,0.8)] space-y-4 sentra-page-enter max-h-[82dvh] overflow-y-auto"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-slate-800 border border-white/20 flex items-center justify-center">
              <SlidersHorizontal className="w-4.5 h-4.5" style={{ color: 'var(--sentra-accent)' }} />
            </div>
            <div>
              <h2 className="text-base font-extrabold leading-tight">
                Vehicle Controls <span className="font-mono-data text-xs text-slate-300 ml-1">· {registration}</span>
              </h2>
              <p className="text-[11px] text-slate-300">
                Simulated in-cabin head unit controllers
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="sentra-3d-btn sentra-btn-glass w-9 h-9 rounded-xl flex items-center justify-center"
            aria-label="Close vehicle controls"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Clean Controller Groups */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
          {/* 1. Doors, Locks & Access */}
          <div className="rounded-2xl bg-black/30 border border-white/10 p-3.5 space-y-2.5">
            <p className="text-[10.5px] font-mono-data uppercase tracking-wider text-slate-300 font-bold">
              Locks &amp; Access
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDoorsLocked((v) => !v)}
                className={`${btnBase} ${doorsLocked ? activeCyan : idleGlass}`}
              >
                {doorsLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                {doorsLocked ? 'Locked' : 'Unlocked'}
              </button>
              <button
                type="button"
                onClick={() => setChildLock((v) => !v)}
                className={`${btnBase} ${childLock ? activeAmber : idleGlass}`}
              >
                <Baby className="w-4 h-4" /> Child Lock
              </button>
              <button
                type="button"
                onClick={() => setTrunkOpen((v) => !v)}
                className={`${btnBase} ${trunkOpen ? activeAmber : idleGlass}`}
              >
                <CarFront className="w-4 h-4" />
                {trunkOpen ? 'Boot Open' : 'Boot Closed'}
              </button>
              <button
                type="button"
                onClick={() => setFlapOpen((v) => !v)}
                className={`${btnBase} ${flapOpen ? activeCyan : idleGlass}`}
              >
                <KeyRound className="w-4 h-4" />
                {isEv ? (flapOpen ? 'Port Open' : 'Charge Port') : flapOpen ? 'Flap Open' : 'Fuel Flap'}
              </button>
            </div>
          </div>

          {/* 2. Exterior Lights & Hazards */}
          <div className="rounded-2xl bg-black/30 border border-white/10 p-3.5 space-y-2.5">
            <p className="text-[10.5px] font-mono-data uppercase tracking-wider text-slate-300 font-bold">
              Lights &amp; Safety
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {(['off', 'auto', 'on'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setLights(m)}
                  className={`${btnBase} px-2 uppercase text-[10.5px] ${lights === m ? activeCyan : idleGlass}`}
                >
                  {m}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFogLights((v) => !v)}
                className={`${btnBase} ${fogLights ? activeCyan : idleGlass}`}
              >
                <Lightbulb className="w-4 h-4" /> Fog
              </button>
              <button
                type="button"
                onClick={() => setHazards((v) => !v)}
                className={`${btnBase} ${hazards ? activeRed : idleGlass}`}
              >
                <AlertTriangle className="w-4 h-4" /> Hazards
              </button>
            </div>
            <button
              type="button"
              onClick={() =>
                setWipers((w) => (w === 'off' ? 'int' : w === 'int' ? 'low' : w === 'low' ? 'high' : 'off'))
              }
              className={`${btnBase} w-full ${wipers !== 'off' ? activeCyan : idleGlass}`}
            >
              <CloudRain className="w-4 h-4" /> Wipers: <span className="uppercase">{wipers}</span>
            </button>
          </div>

          {/* 3. Climate & Heated Seats */}
          <div className="rounded-2xl bg-black/30 border border-white/10 p-3.5 space-y-2.5">
            <p className="text-[10.5px] font-mono-data uppercase tracking-wider text-slate-300 font-bold">
              Climate &amp; Comfort
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAcOn((v) => !v)}
                className={`${btnBase} ${acOn ? activeCyan : idleGlass}`}
              >
                <Snowflake className="w-4 h-4" /> A/C {acOn ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => setRecirc((v) => !v)}
                className={`${btnBase} ${recirc ? activeCyan : idleGlass}`}
              >
                <RefreshCcw className="w-4 h-4" /> Recirc
              </button>
            </div>
            <button
              type="button"
              onClick={() => setRearDefrost((v) => !v)}
              className={`${btnBase} w-full ${rearDefrost ? activeAmber : idleGlass}`}
            >
              <Wind className="w-4 h-4" /> Rear Defroster {rearDefrost ? 'ON' : 'OFF'}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSeatHeatL((v) => (v >= 3 ? 0 : v + 1))}
                className={`${btnBase} ${seatHeatL > 0 ? activeAmber : idleGlass}`}
              >
                <Flame className="w-4 h-4" /> L Seat {seatHeatL > 0 ? seatHeatL : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => setSeatHeatR((v) => (v >= 3 ? 0 : v + 1))}
                className={`${btnBase} ${seatHeatR > 0 ? activeAmber : idleGlass}`}
              >
                <Flame className="w-4 h-4" /> R Seat {seatHeatR > 0 ? seatHeatR : 'OFF'}
              </button>
            </div>
          </div>

          {/* 4. Drive Mode, Regen & Audio */}
          <div className="rounded-2xl bg-black/30 border border-white/10 p-3.5 space-y-2.5">
            <p className="text-[10.5px] font-mono-data uppercase tracking-wider text-slate-300 font-bold">
              Drive &amp; Audio
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {(['eco', 'comfort', 'sport'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDriveMode(m)}
                  className={`${btnBase} px-1.5 capitalize text-[10.5px] ${
                    driveMode === m ? (m === 'sport' ? activeRed : activeCyan) : idleGlass
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTraction((v) => !v)}
                className={`${btnBase} ${traction ? activeCyan : activeAmber}`}
              >
                <Shield className="w-4 h-4" /> TCS {traction ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                onClick={() => setRegen((r) => (r === 'low' ? 'std' : r === 'std' ? 'high' : 'low'))}
                className={`${btnBase} ${activeCyan}`}
              >
                {isEv ? <Zap className="w-4 h-4" /> : <Gauge className="w-4 h-4" />}
                {isEv ? `Regen ${regen}` : 'Hold Auto'}
              </button>
            </div>

            {/* Volume slider */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="p-1.5 rounded-lg bg-slate-800 border border-white/15 text-slate-200 hover:text-white"
                aria-label="Toggle mute"
              >
                {muted || volume === 0 ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-cyan-300" />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  setMuted(false);
                  setVolume(Number(e.target.value));
                }}
                className="flex-1 accent-cyan-400 cursor-pointer"
                aria-label="Cabin audio volume"
              />
              <span className="font-mono-data text-[11px] font-bold w-8 text-right">
                {muted ? '0' : volume}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

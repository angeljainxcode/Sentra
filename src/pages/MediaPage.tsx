import { useEffect, useState } from 'react';
import {
  Delete,
  Music2,
  Phone,
  PhoneCall,
  PhoneOff,
  Radio,
  WifiOff,
} from 'lucide-react';
import { useSentra } from '../context/SentraContext';

interface SavedContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
}

const PLAYLISTS = [
  { label: 'Chill Drive', id: '37i9dQZF1DX4WYpdgoIcn6' },
  { label: 'Highway Hits', id: '37i9dQZF1DXcBWIGoYBM5M' },
  { label: 'Night Focus', id: '37i9dQZF1DX8Uebhn9wzrS' },
] as const;

const CONTACTS_KEY = 'sentra_emergency_contacts_v1';

export function MediaPage() {
  const { isEffectivelyOffline, pushToast } = useSentra();

  const [playlistId, setPlaylistId] = useState<string>(PLAYLISTS[0].id);
  const [customUrl, setCustomUrl] = useState('');
  const [dialed, setDialed] = useState('');
  const [activeCall, setActiveCall] = useState<{ label: string; number: string; sec: number } | null>(null);

  const [contacts] = useState<SavedContact[]>(() => {
    try {
      const raw = localStorage.getItem(CONTACTS_KEY);
      if (raw) return JSON.parse(raw) as SavedContact[];
    } catch {
      // Ignore
    }
    return [
      { id: 'c1', name: 'Meera Menon (Demo)', relation: 'Spouse', phone: '+91-98000-00001' },
      { id: 'c2', name: 'Rohan Menon (Demo)', relation: 'Brother', phone: '+91-98000-00002' },
    ];
  });

  useEffect(() => {
    if (!activeCall) return;
    const t = window.setInterval(() => {
      setActiveCall((c) => (c ? { ...c, sec: c.sec + 1 } : null));
    }, 1000);
    return () => window.clearInterval(t);
  }, [activeCall]);

  const handleLoadCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const match = customUrl.match(/playlist\/([a-zA-Z0-9]+)/);
    if (match?.[1]) {
      setPlaylistId(match[1]);
      setCustomUrl('');
      pushToast({ tone: 'success', title: 'Loaded custom Spotify playlist' });
    } else {
      pushToast({
        tone: 'info',
        title: 'Paste a Spotify playlist link',
        description: 'Example: https://open.spotify.com/playlist/...',
      });
    }
  };

  const startCall = (label: string, number: string) => {
    if (!number.trim()) return;
    setActiveCall({ label, number, sec: 0 });
    pushToast({
      tone: 'info',
      title: `Calling ${label} (Demo UI)`,
      description: 'Simulated in-car call screen — no real call placed.',
    });
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

  return (
    <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 text-white">
      {/* ─── LEFT (7 cols): SPOTIFY IN-CAR PLAYER ───────────────────────── */}
      <div className="lg:col-span-7 rounded-2xl border sentra-glass p-4 sm:p-5 flex flex-col gap-3 min-h-[380px]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center">
              <Music2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-base font-extrabold leading-tight">Spotify In-Car Player</h1>
              <p className="text-[11px] text-slate-200">Official dark embed · No API key required</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PLAYLISTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPlaylistId(p.id)}
                className={`sentra-3d-btn px-3 py-1.5 rounded-xl text-[11px] font-bold border ${
                  playlistId === p.id ? 'sentra-dock-active text-white' : 'sentra-btn-glass text-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Embedded Spotify Dark Player */}
        <div className="flex-1 min-h-[260px] rounded-2xl overflow-hidden bg-black/50 border border-white/10 relative">
          {isEffectivelyOffline ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 gap-2">
              <WifiOff className="w-8 h-8 text-amber-400" />
              <p className="text-sm font-bold">Offline Mode — Streaming Paused</p>
              <p className="text-xs text-slate-200">Switch back to 5G to stream from Spotify.</p>
            </div>
          ) : (
            <iframe
              key={playlistId}
              title="Spotify In-Car Player"
              src={`https://open.spotify.com/embed/playlist/${playlistId}?utm_source=generator&theme=0`}
              className="w-full h-full min-h-[280px] border-0"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              loading="lazy"
            />
          )}
        </div>

        <form onSubmit={handleLoadCustom} className="flex gap-2">
          <div className="relative flex-1">
            <Radio className="w-3.5 h-3.5 text-emerald-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="Paste any Spotify playlist URL..."
              className="w-full rounded-xl border border-slate-600 bg-slate-900/90 pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-400"
            />
          </div>
          <button
            type="submit"
            className="sentra-3d-btn px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-extrabold text-white shrink-0"
          >
            Load
          </button>
        </form>
      </div>

      {/* ─── RIGHT (5 cols): IN-CAR CALL & KEYPAD DIALER ─────────────────── */}
      <div className="lg:col-span-5 rounded-2xl border sentra-glass p-4 sm:p-5 flex flex-col justify-between gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-400/50 flex items-center justify-center">
              <Phone className="w-5 h-5" style={{ color: 'var(--sentra-accent)' }} />
            </div>
            <div>
              <h2 className="text-base font-extrabold leading-tight">In-Car Phone</h2>
              <p className="text-[11px] text-slate-200">Quick call &amp; hands-free keypad</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => startCall('Emergency 112 (India)', '112')}
            className="sentra-3d-btn sentra-btn-danger px-3 py-1.5 rounded-xl text-xs font-black inline-flex items-center gap-1"
          >
            <PhoneCall className="w-3.5 h-3.5" /> 112
          </button>
        </div>

        {activeCall ? (
          <div className="flex-1 rounded-2xl border border-emerald-400/60 bg-emerald-950/35 p-6 flex flex-col items-center justify-center text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/25 border-2 border-emerald-400 flex items-center justify-center animate-pulse">
              <PhoneCall className="w-7 h-7 text-emerald-300" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-white">{activeCall.label}</p>
              <p className="text-sm font-mono-data text-emerald-300 mt-0.5">{activeCall.number}</p>
              <p className="text-xs font-mono-data text-slate-200 mt-1">
                Simulated · {Math.floor(activeCall.sec / 60)}:
                {String(activeCall.sec % 60).padStart(2, '0')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveCall(null)}
              className="sentra-3d-btn sentra-btn-danger h-12 px-8 rounded-full text-sm font-extrabold inline-flex items-center gap-2"
            >
              <PhoneOff className="w-4 h-4" /> End Call
            </button>
          </div>
        ) : (
          <>
            {/* Saved Emergency Contacts Quick Chips */}
            <div className="space-y-1.5">
              {contacts.slice(0, 3).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => startCall(c.name, c.phone)}
                  className="sentra-3d-btn sentra-btn-glass w-full px-3.5 py-2 rounded-xl flex items-center justify-between text-xs"
                >
                  <span className="font-bold text-white truncate">
                    {c.name} <span className="text-slate-300 font-normal">· {c.relation}</span>
                  </span>
                  <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                </button>
              ))}
            </div>

            {/* Number Display */}
            <div className="rounded-xl bg-black/40 border border-white/15 px-3.5 py-2 flex items-center justify-between gap-2 min-h-[44px]">
              <span className="font-mono-data text-lg font-bold tracking-wider text-white truncate">
                {dialed || 'Enter number'}
              </span>
              {dialed && (
                <button
                  type="button"
                  onClick={() => setDialed((d) => d.slice(0, -1))}
                  className="p-1 text-slate-300 hover:text-white"
                  aria-label="Backspace"
                >
                  <Delete className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Tactile Keypad */}
            <div className="grid grid-cols-3 gap-2">
              {keys.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setDialed((d) => (d.length < 16 ? d + k : d))}
                  className="sentra-3d-btn sentra-btn-glass h-10 rounded-xl font-mono-data text-base font-bold text-white"
                >
                  {k}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => startCall(dialed || 'Emergency 112', dialed || '112')}
              className="sentra-3d-btn h-11 rounded-xl bg-gradient-to-b from-emerald-500 to-emerald-700 border border-emerald-300/50 text-white text-sm font-extrabold inline-flex items-center justify-center gap-2"
            >
              <PhoneCall className="w-4 h-4" /> Call {dialed || '112'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

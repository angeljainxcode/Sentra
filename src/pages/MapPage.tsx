import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Car,
  ExternalLink,
  Flame,
  Hospital,
  MapPin,
  Navigation,
  Search,
  WifiOff,
} from 'lucide-react';
import { useSentra } from '../context/SentraContext';

export function MapPage() {
  const [searchParams] = useSearchParams();
  const { db, isEffectivelyOffline, pushToast } = useSentra();

  const vehicle =
    db.vehicles.find((v) => v.id === searchParams.get('vehicle')) ?? db.vehicles[0];
  const latestIncident = db.incidents
    .filter((i) => i.vehicle_id === vehicle?.id)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];

  const defaultQuery =
    latestIncident?.location
      .replace(/\(.*?\)/g, '')
      .replace(/KM\s*[\d.]+/gi, '')
      .trim() || 'NH-44 Gwalior MP';

  const [queryInput, setQueryInput] = useState(defaultQuery);
  const [activeQuery, setActiveQuery] = useState(defaultQuery);
  const [layer, setLayer] = useState<'roadmap' | 'satellite'>('roadmap');
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const encoded = encodeURIComponent(activeQuery);
  const embedUrl = `https://maps.google.com/maps?q=${encoded}&t=${
    layer === 'satellite' ? 'k' : 'm'
  }&z=14&output=embed`;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryInput.trim()) return;
    setActiveQuery(queryInput.trim());
  };

  const handleUseGps = () => {
    if (isEffectivelyOffline) {
      pushToast({
        tone: 'warning',
        title: 'Offline mode active',
        description: 'Live GPS map requires connectivity.',
      });
      return;
    }
    if (!navigator.geolocation) {
      pushToast({ tone: 'error', title: 'Geolocation unavailable in this browser' });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = `${pos.coords.latitude.toFixed(5)},${pos.coords.longitude.toFixed(5)}`;
        setQueryInput(coords);
        setActiveQuery(coords);
        setGpsStatus(coords);
        pushToast({ tone: 'success', title: 'Centered on live GPS', description: coords });
      },
      () => {
        pushToast({
          tone: 'info',
          title: 'Location permission declined',
          description: 'Showing simulated incident location instead.',
        });
      }
    );
  };

  const quickSearch = (prefix: string) => {
    const q = `${prefix} near ${activeQuery}`;
    setActiveQuery(q);
    setQueryInput(q);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-3 text-white">
      {/* Compact Top Control Bar */}
      <div className="shrink-0 rounded-2xl border sentra-glass px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-red-600/90 flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-extrabold leading-tight">
              Google Maps · Live Locator
            </h1>
            <p className="text-[11px] text-slate-200 font-mono-data truncate max-w-[260px] sm:max-w-md">
              {gpsStatus ? `GPS: ${gpsStatus}` : `Incident Ref: ${vehicle?.registration_number}`}
            </p>
          </div>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="flex items-center gap-1.5 flex-1 min-w-[220px] max-w-md">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Search place, highway, or hospital..."
              className="w-full rounded-xl border border-slate-700 bg-slate-900/90 pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold shrink-0"
          >
            Go
          </button>
        </form>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUseGps}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-600 bg-slate-800 hover:bg-slate-700 text-xs font-bold"
          >
            <Navigation className="w-3.5 h-3.5 text-cyan-400" /> My GPS
          </button>
          <div className="inline-flex rounded-xl border border-slate-700 bg-slate-900 p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setLayer('roadmap')}
              className={`px-2 py-1 rounded-lg ${layer === 'roadmap' ? 'bg-cyan-600 text-white' : 'text-slate-300'}`}
            >
              Normal
            </button>
            <button
              type="button"
              onClick={() => setLayer('satellite')}
              className={`px-2 py-1 rounded-lg ${layer === 'satellite' ? 'bg-cyan-600 text-white' : 'text-slate-300'}`}
            >
              Satellite
            </button>
          </div>
        </div>
      </div>

      {/* Main Map Stage */}
      <div className="flex-1 min-h-[300px] relative rounded-2xl border sentra-glass overflow-hidden bg-[#060C1A]">
        {isEffectivelyOffline ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <img
              src="/images/accident-map.jpg"
              alt="Offline cached aerial map fallback"
              className="absolute inset-0 w-full h-full object-cover opacity-50"
            />
            <div className="relative z-10 max-w-md rounded-2xl border border-amber-400/70 bg-black/80 backdrop-blur p-5 space-y-2.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-bold">
                <WifiOff className="w-3.5 h-3.5" /> Offline Mode — Cached Preview
              </div>
              <p className="text-sm font-bold text-white">
                Live Google Maps requires internet connectivity.
              </p>
              <p className="text-xs text-slate-200">
                Showing Sentra’s illustrative offline aerial preview for{' '}
                <strong>{activeQuery}</strong>. Toggle <strong>5G</strong> in the top bar to load
                live Google Maps.
              </p>
            </div>
          </div>
        ) : (
          <iframe
            key={embedUrl}
            title="Sentra Google Maps view"
            src={embedUrl}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        )}
      </div>

      {/* Bottom Quick Emergency Map Actions */}
      <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <button
          type="button"
          onClick={() => quickSearch('hospital')}
          className="sentra-3d-btn h-11 rounded-xl border border-emerald-500/40 bg-emerald-950/50 hover:bg-emerald-900/60 font-bold text-emerald-200 inline-flex items-center justify-center gap-1.5"
        >
          <Hospital className="w-4 h-4" /> Nearby Hospitals
        </button>

        <button
          type="button"
          onClick={() => quickSearch('fire station')}
          className="sentra-3d-btn h-11 rounded-xl border border-amber-500/40 bg-amber-950/50 hover:bg-amber-900/60 font-bold text-amber-200 inline-flex items-center justify-center gap-1.5"
        >
          <Flame className="w-4 h-4" /> Fire &amp; Rescue
        </button>

        <button
          type="button"
          onClick={() => {
            setQueryInput(defaultQuery);
            setActiveQuery(defaultQuery);
          }}
          className="sentra-3d-btn h-11 rounded-xl border border-red-500/40 bg-red-950/50 hover:bg-red-900/60 font-bold text-red-200 inline-flex items-center justify-center gap-1.5"
        >
          <Car className="w-4 h-4" /> Reset to Incident
        </button>

        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encoded}`}
          target="_blank"
          rel="noreferrer"
          className="sentra-3d-btn h-11 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold inline-flex items-center justify-center gap-1.5"
        >
          <ExternalLink className="w-4 h-4" /> Open Google Maps
        </a>
      </div>

      {!isEffectivelyOffline && (
        <p className="shrink-0 text-[10.5px] text-slate-300 flex items-center gap-1.5 px-1">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          Embedded Google Maps view (no API key required). Simulated incident coordinates — confirm exact location on scene.
        </p>
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  CloudOff,
  Lock,
  Printer,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Siren,
} from 'lucide-react';
import { useSentra } from '../context/SentraContext';
import { getOfflineCapsuleByToken } from '../services/offlineCapsule';
import type { OfflineCapsule } from '../types/sentra';
import { formatTimestamp } from '../utils/sentraUtils';
import { DisclaimerBanner, SectionCard, StatusBadge } from '../components/ui/Primitives';

export function QrCapsulePage() {
  const { token: scannedToken } = useParams();
  const navigate = useNavigate();
  const {
    db,
    offlineCapsules,
    isEffectivelyOffline,
    rotateEmergencyToken,
    cacheVehicleCapsule,
    logQrAccess,
    pushToast,
  } = useSentra();

  const [selectedVehicleId, setSelectedVehicleId] = useState(db.vehicles[0]?.id ?? '');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [tab, setTab] = useState<'generate' | 'scan'>(scannedToken ? 'scan' : 'generate');
  const [manualToken, setManualToken] = useState(scannedToken ?? '');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [scanResultCapsule, setScanResultCapsule] = useState<OfflineCapsule | null>(null);
  const [scanLookupError, setScanLookupError] = useState('');

  const scannerRef = useRef<Html5Qrcode | null>(null);

  const vehicle = db.vehicles.find((v) => v.id === selectedVehicleId) ?? db.vehicles[0];
  const access = db.emergency_access.find((a) => a.vehicle_id === vehicle?.id && a.active);
  const encodedPayload = access ? `${window.location.origin}/#/scan/${access.opaque_token}` : '';

  useEffect(() => {
    if (!encodedPayload) return;
    QRCode.toDataURL(encodedPayload, {
      width: 280,
      margin: 2,
      color: { dark: '#090E1A', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [encodedPayload]);

  // Resolve scanned token (online lookup or IndexedDB offline capsule fallback)
  const resolveToken = async (rawInput: string) => {
    const cleaned = rawInput.includes('/scan/')
      ? rawInput.split('/scan/')[1].split('?')[0].trim()
      : rawInput.trim();

    if (!cleaned) {
      setScanLookupError('Enter or scan a valid opaque Sentra token (e.g. stk_...).');
      return;
    }

    setScanLookupError('');
    setScanResultCapsule(null);

    if (isEffectivelyOffline) {
      const cached = await getOfflineCapsuleByToken(cleaned);
      if (!cached) {
        setScanLookupError(
          `Offline: No cached Emergency Capsule matches token "${cleaned}" on this device. Web QR scans only work offline when previously cached locally.`
        );
        return;
      }
      setScanResultCapsule(cached);
      logQrAccess(cached.vehicle_id, cleaned, true);
      return;
    }

    const foundAccess = db.emergency_access.find((a) => a.opaque_token === cleaned && a.active);
    if (!foundAccess) {
      setScanLookupError('Token not found or revoked. Confirm the latest Emergency QR card.');
      return;
    }

    const veh = db.vehicles.find((v) => v.id === foundAccess.vehicle_id);
    const prof = db.profiles.find((p) => p.vehicle_id === foundAccess.vehicle_id);
    if (!veh || !prof) return;

    logQrAccess(veh.id, cleaned, false);
    navigate(`/responder/${veh.id}`);
  };

  useEffect(() => {
    if (scannedToken) {
      setTab('scan');
      setManualToken(scannedToken);
      void resolveToken(scannedToken);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scannedToken]);

  // Stop camera on unmount
  useEffect(() => {
    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(() => undefined);
      }
    };
  }, []);

  const startCamera = async () => {
    setCameraError('');
    try {
      const instance = new Html5Qrcode('sentra-qr-reader');
      scannerRef.current = instance;
      setCameraActive(true);
      await instance.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 210, height: 210 } },
        (decodedText) => {
          instance.stop().catch(() => undefined);
          setCameraActive(false);
          setManualToken(decodedText);
          pushToast({ tone: 'success', title: 'QR code detected' });
          void resolveToken(decodedText);
        },
        () => undefined
      );
    } catch {
      setCameraActive(false);
      setCameraError(
        'Camera access unavailable or denied. Use the manual token input or quick demo scan buttons below.'
      );
    }
  };

  const stopCamera = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      await scannerRef.current.stop().catch(() => undefined);
    }
    setCameraActive(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono-data uppercase tracking-wider text-blue-700 font-semibold">
            Zero-PII Emergency Access &amp; Offline Capsule
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Emergency QR Capsule
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            QR codes encode only an opaque non-guessable token—never personal occupant names or private notes.
          </p>
        </div>

        <div className="inline-flex rounded-md border border-slate-300 bg-white p-0.5 self-start">
          <button
            type="button"
            onClick={() => setTab('generate')}
            className={`px-3.5 py-1.5 rounded text-xs font-semibold transition ${
              tab === 'generate' ? 'bg-[#090E1A] text-white' : 'text-slate-600'
            }`}
          >
            Generate QR Card
          </button>
          <button
            type="button"
            onClick={() => setTab('scan')}
            className={`px-3.5 py-1.5 rounded text-xs font-semibold transition ${
              tab === 'scan' ? 'bg-[#090E1A] text-white' : 'text-slate-600'
            }`}
          >
            Scan / Access Token
          </button>
        </div>
      </div>

      {tab === 'generate' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5">
            <SectionCard
              title="Printable Rescue QR Card"
              subtitle="Place inside windscreen or glovebox for authorised responder access."
              action={
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 no-print"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
              }
            >
              <div className="mb-4 no-print">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Vehicle</label>
                <select
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs font-semibold bg-white"
                >
                  {db.vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.registration_number} — {v.manufacturer} {v.model}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl border-2 border-[#090E1A] p-5 text-center bg-white space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="font-display font-extrabold text-sm tracking-tight text-slate-900">
                    SENTRA RESCUE CARD
                  </span>
                  <span className="text-[10px] font-mono-data uppercase px-1.5 py-0.5 rounded bg-[#090E1A] text-cyan-300">
                    {vehicle?.propulsion_type}
                  </span>
                </div>

                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`Emergency QR for ${vehicle?.registration_number}`}
                    className="w-56 h-56 mx-auto"
                  />
                ) : (
                  <div className="w-56 h-56 mx-auto bg-slate-100 rounded flex items-center justify-center">
                    <QrCode className="w-10 h-10 text-slate-400" />
                  </div>
                )}

                <div>
                  <p className="font-mono-data text-lg font-extrabold text-slate-900">
                    {vehicle?.registration_number}
                  </p>
                  <p className="text-xs text-slate-600">
                    {vehicle?.manufacturer} {vehicle?.model} ({vehicle?.manufacturing_year})
                  </p>
                </div>

                <p className="text-[10px] text-slate-500 border-t border-slate-200 pt-2">
                  Demo Token · Contains zero personal occupant data. Requires authorised demo session.
                </p>
              </div>
            </SectionCard>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <SectionCard
              title="Encoded Payload Inspector (Zero-PII Verification)"
              subtitle="Exact string stored inside the QR matrix above."
            >
              <div className="rounded-lg bg-[#090E1A] text-cyan-300 p-4 font-mono-data text-xs break-all">
                {encodedPayload || 'No active token'}
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-emerald-900">Included inside QR</p>
                    <p className="text-emerald-800 mt-0.5">Opaque non-guessable token ID only.</p>
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 flex items-start gap-2">
                  <Lock className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-900">Excluded from QR</p>
                    <p className="text-slate-600 mt-0.5">Occupant names, medical notes, phone numbers, owner address.</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => vehicle && rotateEmergencyToken(vehicle.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Rotate Opaque Token
                </button>
                <button
                  type="button"
                  onClick={() => vehicle && void cacheVehicleCapsule(vehicle.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Cache for Offline Demo
                </button>
                {access && (
                  <button
                    type="button"
                    onClick={() => {
                      setTab('scan');
                      setManualToken(access.opaque_token);
                      void resolveToken(access.opaque_token);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#090E1A] hover:bg-slate-800 text-white text-xs font-semibold"
                  >
                    <Siren className="w-3.5 h-3.5 text-red-400" /> Simulate Responder Scan
                  </button>
                )}
              </div>
            </SectionCard>

            <SectionCard
              title="Locally Cached Offline Capsules (IndexedDB)"
              subtitle="Only vehicles cached on this device can be opened without internet."
            >
              {offlineCapsules.length === 0 ? (
                <p className="text-xs text-slate-500">No capsules cached yet.</p>
              ) : (
                <div className="space-y-2">
                  {offlineCapsules.map((cap) => (
                    <div
                      key={cap.vehicle_id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs"
                    >
                      <div>
                        <p className="font-mono-data font-bold text-slate-900">
                          {cap.vehicle.registration_number} · v{cap.profile_version}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          Token: <span className="font-mono-data">{cap.opaque_token}</span> · Cached{' '}
                          {formatTimestamp(cap.cached_at)}
                        </p>
                      </div>
                      <Link
                        to={`/responder/${cap.vehicle_id}`}
                        className="px-2.5 py-1 rounded bg-[#090E1A] text-white font-semibold"
                      >
                        Open
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </SectionCard>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6">
            <SectionCard
              title="Camera QR Scanner"
              subtitle="Scans Sentra opaque tokens directly inside the browser."
            >
              <div
                id="sentra-qr-reader"
                className="rounded-lg overflow-hidden bg-slate-950 min-h-[220px] flex items-center justify-center text-slate-400 text-xs"
              >
                {!cameraActive && <span>Camera inactive — tap Start Camera below</span>}
              </div>

              {cameraError && (
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded p-2.5 mt-3">
                  {cameraError}
                </p>
              )}

              <div className="mt-3 flex gap-2">
                {!cameraActive ? (
                  <button
                    type="button"
                    onClick={() => void startCamera()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                  >
                    <Camera className="w-4 h-4" /> Start Camera
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void stopCamera()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-slate-800 text-white text-xs font-semibold"
                  >
                    <CameraOff className="w-4 h-4" /> Stop Camera
                  </button>
                )}
              </div>
            </SectionCard>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <SectionCard
              title="Demo Token Lookup"
              subtitle={
                isEffectivelyOffline
                  ? 'Offline mode active: resolves against local IndexedDB cached capsules only.'
                  : 'Paste an opaque token or pick a seeded demo vehicle below.'
              }
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void resolveToken(manualToken);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={manualToken}
                  onChange={(e) => setManualToken(e.target.value)}
                  placeholder="stk_SentraEV9042DemoX7"
                  className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-xs font-mono-data"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-[#090E1A] text-white text-xs font-semibold"
                >
                  Open
                </button>
              </form>

              {scanLookupError && (
                <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900 flex items-start gap-2">
                  <CloudOff className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                  <span>{scanLookupError}</span>
                </div>
              )}

              {scanResultCapsule && (
                <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-xs space-y-2">
                  <StatusBadge tone="amber" label="Loaded from Offline Cache" />
                  <p className="font-bold text-slate-900 text-sm">
                    {scanResultCapsule.vehicle.registration_number} —{' '}
                    {scanResultCapsule.vehicle.manufacturer} {scanResultCapsule.vehicle.model}
                  </p>
                  <p className="text-slate-600">
                    Cached {formatTimestamp(scanResultCapsule.cached_at)} · Passport v
                    {scanResultCapsule.profile_version}
                  </p>
                  <Link
                    to={`/responder/${scanResultCapsule.vehicle_id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#090E1A] text-white font-semibold"
                  >
                    Open Full Responder View
                  </Link>
                </div>
              )}

              <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Quick Demo Tokens
                </p>
                {db.emergency_access
                  .filter((a) => a.active)
                  .map((acc) => {
                    const v = db.vehicles.find((veh) => veh.id === acc.vehicle_id);
                    const isCached = offlineCapsules.some((c) => c.vehicle_id === acc.vehicle_id);
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => {
                          setManualToken(acc.opaque_token);
                          void resolveToken(acc.opaque_token);
                        }}
                        className="w-full text-left flex items-center justify-between gap-2 p-2.5 rounded-md border border-slate-200 hover:border-blue-400 bg-slate-50 text-xs"
                      >
                        <span>
                          <strong className="font-mono-data text-slate-900">
                            {v?.registration_number}
                          </strong>{' '}
                          <span className="text-slate-500">({v?.propulsion_type})</span>
                        </span>
                        <span className={`text-[10px] font-semibold ${isCached ? 'text-emerald-700' : 'text-slate-400'}`}>
                          {isCached ? 'Offline cached' : 'Online only'}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </SectionCard>
          </div>
        </div>
      )}

      <DisclaimerBanner />
    </div>
  );
}

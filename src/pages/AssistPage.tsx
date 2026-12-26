import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Bandage,
  Bot,
  Check,
  ClipboardList,
  Copy,
  Download,
  Flame,
  HeartPulse,
  MapPin,
  Mic,
  MicOff,
  Pause,
  PhoneCall,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  UserCheck,
  UserX,
  Volume2,
  WifiOff,
} from 'lucide-react';
import { useSentra } from '../context/SentraContext';
import {
  FIRST_AID_PROTOCOLS,
  getLocalAssistantReply,
  type EmergencyTypeId,
} from '../data/firstAidProtocols';
import {
  computeConfigurationDelta,
  computeOccupantSummary,
  downloadJsonFile,
  formatTimestamp,
} from '../utils/sentraUtils';
import { FirstAidStepDoodle } from '../components/diagrams/FirstAidDoodles';

type AssistSubTab = 'guide' | 'scene' | 'victims' | 'handover';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

interface VictimEntry {
  id: string;
  label: string;
  status: 'located' | 'first_aid' | 'awaiting_help' | 'unaccounted';
  consciousness: 'responsive' | 'unresponsive' | 'unknown';
  breathing: 'normal' | 'abnormal' | 'unknown';
  note: string;
  reportedBy: string;
  reportedAt: string;
}

interface SceneChecklist {
  fireOrSmoke: 'yes' | 'no' | 'unsure';
  vehicleUnstable: 'yes' | 'no' | 'unsure';
  trafficApproaching: 'yes' | 'no' | 'unsure';
  electricalHazard: 'yes' | 'no' | 'unsure';
  peopleVisible: number;
  anyoneUnaccounted: 'yes' | 'no' | 'unsure';
}

const ICONS: Record<EmergencyTypeId, React.ComponentType<{ className?: string }>> = {
  bleeding: Bandage,
  unconscious: UserX,
  cpr: HeartPulse,
  fracture: AlertTriangle,
  burns: Flame,
  head_neck: ShieldAlert,
  ev_fire: Flame,
  gas_leak: AlertTriangle,
};

const ASSIST_STORAGE_KEY = 'sentra_assist_notes_v1';

interface SavedAssistState {
  scene: SceneChecklist;
  victims: VictimEntry[];
  spokenNotes: string[];
  firstAidGiven: string[];
}

function loadSavedAssist(): SavedAssistState {
  try {
    const raw = localStorage.getItem(ASSIST_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as SavedAssistState;
  } catch {
    // Ignore
  }
  return {
    scene: {
      fireOrSmoke: 'unsure',
      vehicleUnstable: 'unsure',
      trafficApproaching: 'unsure',
      electricalHazard: 'unsure',
      peopleVisible: 2,
      anyoneUnaccounted: 'yes',
    },
    victims: [
      {
        id: 'vic_1',
        label: 'Seat FL (Driver)',
        status: 'located',
        consciousness: 'responsive',
        breathing: 'normal',
        note: 'Initial demo report — confirm physically.',
        reportedBy: 'Bystander (Demo)',
        reportedAt: new Date().toISOString(),
      },
      {
        id: 'vic_2',
        label: 'Seat RL (Child Seat)',
        status: 'unaccounted',
        consciousness: 'unknown',
        breathing: 'unknown',
        note: 'Not yet confirmed located — never assume absent.',
        reportedBy: 'Incident Reporter (Demo)',
        reportedAt: new Date().toISOString(),
      },
    ],
    spokenNotes: [],
    firstAidGiven: [],
  };
}

export function AssistPage() {
  const [searchParams] = useSearchParams();
  const { db, isEffectivelyOffline, pushToast } = useSentra();

  const paramVeh = searchParams.get('vehicle');
  const vehicle = db.vehicles.find((v) => v.id === paramVeh) ?? db.vehicles[0];
  const mods = db.modifications.filter((m) => m.vehicle_id === vehicle?.id);
  const seats = db.occupant_seats.filter((s) => s.vehicle_id === vehicle?.id);
  const warningMods = mods.filter((m) => computeConfigurationDelta(m).requiresResponderWarning);

  const latestIncident = db.incidents
    .filter((i) => i.vehicle_id === vehicle?.id)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
  const incEvents = latestIncident
    ? db.incident_occupants.filter((io) => io.incident_id === latestIncident.id)
    : [];
  const occSummary = computeOccupantSummary(
    seats,
    latestIncident?.estimated_occupants ?? seats.filter((s) => s.has_declared_occupant).length,
    incEvents
  );

  const [subTab, setSubTab] = useState<AssistSubTab>('guide');
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const [selectedId, setSelectedId] = useState<EmergencyTypeId>('bleeding');
  const [sharedLocation, setSharedLocation] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const [saved, setSaved] = useState<SavedAssistState>(loadSavedAssist);
  useEffect(() => {
    try {
      localStorage.setItem(ASSIST_STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Ignore
    }
  }, [saved]);

  const protocol =
    FIRST_AID_PROTOCOLS.find((p) => p.id === selectedId) ?? FIRST_AID_PROTOCOLS[0];

  // Live 110 BPM CPR Pacer
  const [pacerActive, setPacerActive] = useState(false);
  const [beatCount, setBeatCount] = useState(0);
  const [pulseOn, setPulseOn] = useState(false);
  useEffect(() => {
    if (!pacerActive || selectedId !== 'cpr') return;
    const t = window.setInterval(() => {
      setBeatCount((c) => c + 1);
      setPulseOn(true);
      window.setTimeout(() => setPulseOn(false), 180);
    }, 545);
    return () => window.clearInterval(t);
  }, [pacerActive, selectedId]);

  useEffect(() => {
    if (selectedId !== 'cpr') setPacerActive(false);
  }, [selectedId]);

  // Text-to-Speech (Read Aloud / Repeat)
  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
      u.rate = 0.96;
      window.speechSynthesis.speak(u);
    } catch {
      // Ignore
    }
  };

  // Voice Recognition (Web Speech API)
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'w1',
      role: 'assistant',
      text: 'Describe what happened in your own words (type or tap the microphone). If anyone is in immediate danger, call 112 first.',
    },
  ]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendQuestion = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || !vehicle) return;
    const reply = getLocalAssistantReply(trimmed, lang, {
      vehicle,
      mods,
      declaredCount: occSummary.declaredCount,
      locatedCount: occSummary.located,
      unaccountedCount: occSummary.unaccountedFor,
    });
    const outText = lang === 'hi' ? reply.textHi : reply.text;
    setMessages((prev) => [
      ...prev,
      { id: `u_${Date.now()}`, role: 'user', text: trimmed },
      { id: `a_${Date.now() + 1}`, role: 'assistant', text: outText },
    ]);
    if (reply.suggestedProtocol) setSelectedId(reply.suggestedProtocol);
    if (reply.handoverTag) {
      setSaved((prev) => ({
        ...prev,
        spokenNotes: [reply.handoverTag!, ...prev.spokenNotes.slice(0, 5)],
      }));
    }
    setInput('');
  };

  const toggleMic = () => {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
      };
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      pushToast({
        tone: 'info',
        title: 'Voice input unavailable in this browser',
        description: 'Type your situation directly — the local guide still works offline.',
      });
      return;
    }
    try {
      const rec = new Rec();
      rec.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
      rec.interimResults = false;
      rec.onresult = (e) => {
        const transcript = e.results?.[0]?.[0]?.transcript ?? '';
        if (transcript) {
          setInput(transcript);
          sendQuestion(transcript);
        }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const handleShareLocation = () => {
    if (isEffectivelyOffline) {
      pushToast({
        tone: 'warning',
        title: 'Offline mode active',
        description: 'Live location sharing requires network connectivity.',
      });
      return;
    }
    if (!navigator.geolocation) {
      pushToast({ tone: 'error', title: 'Geolocation unavailable' });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coord = `${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
        setSharedLocation(coord);
        pushToast({ tone: 'success', title: 'Location added to Handover', description: coord });
      },
      () => {
        pushToast({
          tone: 'info',
          title: 'Location permission declined',
          description: 'Using simulated incident location instead.',
        });
      }
    );
  };

  const markFirstAidGiven = (label: string) => {
    const entry = `${label} (${formatTimestamp(new Date().toISOString())})`;
    setSaved((prev) => ({
      ...prev,
      firstAidGiven: prev.firstAidGiven.some((x) => x.startsWith(label))
        ? prev.firstAidGiven
        : [entry, ...prev.firstAidGiven],
    }));
    pushToast({ tone: 'success', title: `Logged for Responder Handover: ${label}` });
  };

  const vehicleTip = vehicle && protocol.vehicleTip ? protocol.vehicleTip(vehicle, mods) : null;
  const activeSteps = lang === 'hi' ? protocol.stepsHi : protocol.steps;
  const activeWarnings = lang === 'hi' ? protocol.warningsHi : protocol.warnings;

  const handoverText = [
    `SENTRA RESPONDER HANDOVER (DEMO)`,
    `Vehicle: ${vehicle?.registration_number} · ${vehicle?.manufacturer} ${vehicle?.model} (${vehicle?.propulsion_type})`,
    `Location: ${sharedLocation ?? latestIncident?.location ?? 'Not shared'}`,
    `Time: ${formatTimestamp(new Date().toISOString())}`,
    `Occupants (Passport/Sim): ${occSummary.declaredCount} declared | ${occSummary.located} located | ${occSummary.unaccountedFor} unaccounted for`,
    `Scene Check: Fire/Smoke=${saved.scene.fireOrSmoke}, Unstable=${saved.scene.vehicleUnstable}, Traffic=${saved.scene.trafficApproaching}, Electrical=${saved.scene.electricalHazard}, Visible=${saved.scene.peopleVisible}`,
    `Unverified Deltas: ${warningMods.length > 0 ? warningMods.map((m) => `${m.parameter}: ${m.baseline_value}→${m.declared_value} (${m.verification_status})`).join('; ') : 'None declared'}`,
    `First Aid Provided: ${saved.firstAidGiven.length > 0 ? saved.firstAidGiven.join(' | ') : 'None logged'}`,
    `Victim Observations: ${saved.victims.map((v) => `${v.label}: ${v.status} (Consc: ${v.consciousness}, Breath: ${v.breathing})`).join('; ')}`,
    `Spoken Bystander Notes: ${saved.spokenNotes.length > 0 ? saved.spokenNotes.join(' | ') : 'None'}`,
    `Note: Reported observations are NOT verified medical facts.`,
  ].join('\n');

  const copyHandover = () => {
    navigator.clipboard?.writeText(handoverText).catch(() => undefined);
    setCopied(true);
    pushToast({ tone: 'success', title: 'Handover summary copied' });
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
      {/* ─── TOP PRIORITY BAR: 112 + LOCATION + LANGUAGE + SUB-TABS ─────── */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 bg-[#08152E]/95 border border-blue-500/40 rounded-2xl px-3.5 py-2.5 text-white">
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="tel:112"
            onClick={() =>
              pushToast({
                tone: 'warning',
                title: 'Call Emergency Services — 112',
                description: 'Opening device dialer (no auto-call placed in browser demo).',
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-black tracking-wide transition shadow-sm"
          >
            <PhoneCall className="w-3.5 h-3.5" /> CALL 112 (INDIA)
          </a>

          <button
            type="button"
            onClick={handleShareLocation}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-600 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
          >
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            {sharedLocation ? 'GPS Shared' : 'Share Location'}
          </button>

          {isEffectivelyOffline && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[10.5px] font-bold">
              <WifiOff className="w-3 h-3" /> Cached Offline
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Sub-tabs */}
          <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 p-0.5 text-[11px] font-bold">
            {(
              [
                ['guide', 'Guide & Voice'],
                ['scene', 'Scene Check'],
                ['victims', 'Victims'],
                ['handover', 'Handover'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSubTab(id)}
                className={`px-2.5 py-1 rounded-md transition ${
                  subTab === id ? 'bg-cyan-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* English / Hindi toggle */}
          <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900 overflow-hidden text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-1 ${lang === 'en' ? 'bg-blue-600 text-white' : 'text-slate-300'}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('hi')}
              className={`px-2 py-1 ${lang === 'hi' ? 'bg-blue-600 text-white' : 'text-slate-300'}`}
            >
              हिन्दी
            </button>
          </div>
        </div>
      </div>

      {/* ─── TAB 1: AI FIRST AID GUIDE + VOICE ASSISTANT ─────────────────── */}
      {subTab === 'guide' && (
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 overflow-hidden">
          {/* Left: 6 Situation Cards + Steps */}
          <div className="lg:col-span-7 min-h-0 flex flex-col gap-2.5 overflow-hidden">
            <div className="shrink-0 grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {FIRST_AID_PROTOCOLS.map((p) => {
                const Icon = ICONS[p.id];
                const active = p.id === selectedId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    className={`rounded-xl border p-2 text-center transition flex flex-col items-center gap-1 ${
                      active
                        ? 'bg-red-600 text-white border-red-500 shadow'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-[10px] font-bold leading-tight">
                      {lang === 'hi' ? p.shortLabelHi : p.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl border border-blue-500/40 bg-[#08152E]/90 text-white p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-700/70 pb-2">
                <div>
                  <h2 className="text-base font-extrabold text-white">
                    {lang === 'hi' ? protocol.titleHi : protocol.title}
                  </h2>
                  <p className="text-[11px] text-slate-300">
                    {lang === 'hi' ? protocol.whenToUseHi : protocol.whenToUse}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => speakText(activeSteps.join('. '))}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white text-[11px] font-bold"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-cyan-400" /> Read
                  </button>
                  <button
                    type="button"
                    onClick={() => markFirstAidGiven(protocol.shortLabel)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold"
                  >
                    <Check className="w-3.5 h-3.5" /> Log Done
                  </button>
                </div>
              </div>

              {vehicleTip && (
                <div className="rounded-lg border border-amber-400/50 bg-amber-950/40 px-3 py-2 text-[11.5px] text-amber-100 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{vehicleTip}</span>
                </div>
              )}

              {protocol.hasCprPacer && (
                <div className="rounded-xl bg-[#090E1A] text-white px-4 py-2.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-transform duration-150 ${
                        pulseOn
                          ? 'scale-115 bg-red-500 border-red-200'
                          : 'bg-red-950/70 border-red-500/60'
                      }`}
                    >
                      <HeartPulse className="w-5 h-5" />
                    </div>
                    <div className="font-mono-data text-xs">
                      <p className="text-red-300 font-bold">110 BPM Pacer</p>
                      <p>{beatCount} compressions</p>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPacerActive((a) => !a)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 ${
                        pacerActive ? 'bg-amber-500 text-slate-950' : 'bg-red-600 text-white'
                      }`}
                    >
                      {pacerActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {pacerActive ? 'Pause' : 'Start'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPacerActive(false);
                        setBeatCount(0);
                      }}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700"
                      aria-label="Reset pacer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Visual Step-by-Step Doodle Storyboard Grid (fast glance under stress!) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {activeSteps.map((s, i) => (
                  <div
                    key={i}
                    title={s}
                    className="rounded-xl border border-slate-700/70 bg-[#08152E] text-white p-2 flex flex-col gap-1.5 hover:border-cyan-400/70 transition"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 font-mono-data text-[10px] font-black flex items-center justify-center">
                        {i + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakText(s)}
                        className="text-slate-400 hover:text-cyan-300"
                        aria-label={`Read step ${i + 1} aloud`}
                        title="Read step aloud"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <FirstAidStepDoodle protocolId={selectedId} stepIndex={i} />
                    <p className="text-[10.5px] font-semibold text-slate-100 leading-snug line-clamp-2">
                      {s}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-red-500/40 bg-red-950/35 px-3 py-2 text-[11px] text-red-200 space-y-0.5">
                {activeWarnings.map((w, i) => (
                  <p key={i}>• <strong>Caution:</strong> {w}</p>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Voice-Based Sentra Assist */}
          <div className="lg:col-span-5 min-h-0 rounded-xl border border-slate-700/80 bg-[#0A1324] text-white flex flex-col overflow-hidden">
            <div className="shrink-0 px-3.5 py-2.5 border-b border-slate-800 flex items-center justify-between bg-[#070C18]">
              <span className="inline-flex items-center gap-2 text-xs font-bold">
                <Bot className="w-4 h-4 text-cyan-400" />
                Sentra Assist (Offline Local Guide)
              </span>
              <span className="text-[10px] font-mono-data text-cyan-300">
                {lang === 'hi' ? 'हिन्दी' : 'EN'} · Voice Ready
              </span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2 text-xs">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[90%] rounded-xl px-3 py-2 leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 border border-slate-700 text-slate-100'
                    }`}
                  >
                    {m.text}
                    {m.role === 'assistant' && (
                      <button
                        type="button"
                        onClick={() => speakText(m.text)}
                        className="ml-2 inline-flex items-center text-cyan-300 hover:text-cyan-200 align-middle"
                        title="Repeat aloud"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            <div className="shrink-0 px-3 pb-2 flex flex-wrap gap-1">
              {['Heavy bleeding', 'Not breathing', 'Two people injured', 'LPG hazard?'].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendQuestion(q)}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full border border-slate-700 bg-slate-900 text-cyan-300 hover:border-cyan-500"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuestion(input);
              }}
              className="shrink-0 p-2.5 border-t border-slate-800 bg-[#070C18] flex items-center gap-2"
            >
              <button
                type="button"
                onClick={toggleMic}
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition ${
                  listening
                    ? 'bg-red-600 text-white animate-pulse'
                    : 'bg-slate-800 hover:bg-slate-700 text-cyan-300'
                }`}
                aria-label="Speak emergency description"
                title="Voice input"
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={lang === 'hi' ? 'अपनी स्थिति लिखें या बोलें...' : 'Speak or type what happened...'}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
              />
              <button
                type="submit"
                className="w-10 h-10 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white flex items-center justify-center shrink-0"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ─── TAB 2: CRASH SCENE ASSESSMENT ───────────────────────────────── */}
      {subTab === 'scene' && (
        <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs content-start">
            {(
              [
                ['fireOrSmoke', 'Is there fire or smoke?'],
                ['vehicleUnstable', 'Is the vehicle unstable / tilted?'],
                ['trafficApproaching', 'Is traffic approaching fast?'],
                ['electricalHazard', 'Suspected electrical / HV hazard?'],
                ['anyoneUnaccounted', 'Is anyone unaccounted for?'],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
                <p className="font-bold text-slate-800">{label}</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['yes', 'no', 'unsure'] as const).map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        setSaved((prev) => ({
                          ...prev,
                          scene: { ...prev.scene, [key]: val },
                        }))
                      }
                      className={`py-1.5 rounded font-bold uppercase text-[10.5px] border transition ${
                        saved.scene[key] === val
                          ? val === 'yes'
                            ? 'bg-red-600 text-white border-red-600'
                            : val === 'no'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-amber-500 text-slate-950 border-amber-500'
                          : 'bg-white text-slate-600 border-slate-300'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
              <p className="font-bold text-slate-800">How many people are visible?</p>
              <input
                type="number"
                min={0}
                max={12}
                value={saved.scene.peopleVisible}
                onChange={(e) =>
                  setSaved((prev) => ({
                    ...prev,
                    scene: { ...prev.scene, peopleVisible: Number(e.target.value) },
                  }))
                }
                className="w-24 rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono-data font-bold"
              />
            </div>
          </div>

          <div className="lg:col-span-4 rounded-xl border border-slate-700 bg-[#0A1324] text-white p-4 flex flex-col justify-between gap-3 text-xs">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-cyan-300 font-bold">
                <Sparkles className="w-4 h-4" /> Structured Scene Summary
              </span>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Converts bystander answers into a responder-ready note. Does not instruct untrained users to inspect dangerous components.
              </p>
              <div className="rounded-lg bg-slate-900 border border-slate-700 p-3 space-y-1 font-mono-data text-[11px]">
                <p>Fire/Smoke: <strong className="uppercase">{saved.scene.fireOrSmoke}</strong></p>
                <p>Unstable: <strong className="uppercase">{saved.scene.vehicleUnstable}</strong></p>
                <p>Traffic: <strong className="uppercase">{saved.scene.trafficApproaching}</strong></p>
                <p>Electrical: <strong className="uppercase">{saved.scene.electricalHazard}</strong></p>
                <p>Visible people: <strong>{saved.scene.peopleVisible}</strong></p>
                <p>Unaccounted: <strong className="uppercase">{saved.scene.anyoneUnaccounted}</strong></p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSubTab('handover')}
              className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold"
            >
              Open Responder Handover →
            </button>
          </div>
        </div>
      )}

      {/* ─── TAB 3: VICTIM STATUS TRACKER ────────────────────────────────── */}
      {subTab === 'victims' && (
        <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-3 content-start">
          {saved.victims.map((vic) => (
            <div key={vic.id} className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-bold text-slate-900 text-sm">
                  <UserCheck className="w-4 h-4 text-blue-600" />
                  {vic.label}
                </span>
                <select
                  value={vic.status}
                  onChange={(e) =>
                    setSaved((prev) => ({
                      ...prev,
                      victims: prev.victims.map((x) =>
                        x.id === vic.id
                          ? {
                              ...x,
                              status: e.target.value as VictimEntry['status'],
                              reportedAt: new Date().toISOString(),
                            }
                          : x
                      ),
                    }))
                  }
                  className="rounded border border-slate-300 px-2 py-1 text-[11px] font-bold bg-slate-50"
                >
                  <option value="located">Located</option>
                  <option value="first_aid">First Aid Provided</option>
                  <option value="awaiting_help">Awaiting Help</option>
                  <option value="unaccounted">Unaccounted For</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="text-[10px] uppercase font-semibold text-slate-500 block">
                    Consciousness (Reported)
                  </span>
                  <select
                    value={vic.consciousness}
                    onChange={(e) =>
                      setSaved((prev) => ({
                        ...prev,
                        victims: prev.victims.map((x) =>
                          x.id === vic.id
                            ? {
                                ...x,
                                consciousness: e.target.value as VictimEntry['consciousness'],
                                reportedAt: new Date().toISOString(),
                              }
                            : x
                        ),
                      }))
                    }
                    className="w-full rounded border border-slate-300 px-2 py-1 bg-white"
                  >
                    <option value="responsive">Responsive</option>
                    <option value="unresponsive">Unresponsive</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="text-[10px] uppercase font-semibold text-slate-500 block">
                    Breathing (Reported)
                  </span>
                  <select
                    value={vic.breathing}
                    onChange={(e) =>
                      setSaved((prev) => ({
                        ...prev,
                        victims: prev.victims.map((x) =>
                          x.id === vic.id
                            ? {
                                ...x,
                                breathing: e.target.value as VictimEntry['breathing'],
                                reportedAt: new Date().toISOString(),
                              }
                            : x
                        ),
                      }))
                    }
                    className="w-full rounded border border-slate-300 px-2 py-1 bg-white"
                  >
                    <option value="normal">Normal</option>
                    <option value="abnormal">Abnormal / None</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </label>
              </div>

              <p className="text-[10.5px] text-slate-500">
                Reported by <strong>{vic.reportedBy}</strong> · {formatTimestamp(vic.reportedAt)} (not verified medical fact)
              </p>
            </div>
          ))}
        </div>
      )}

      {/* ─── TAB 4: SMART RESPONDER HANDOVER ─────────────────────────────── */}
      {subTab === 'handover' && (
        <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
          <div className="flex-1 min-h-0 rounded-xl border border-slate-700 bg-[#0A1324] text-cyan-100 p-4 flex flex-col gap-3 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
                <ClipboardList className="w-4 h-4 text-cyan-400" />
                Smart Responder Handover Summary
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={copyHandover}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadJsonFile(`sentra-handover-${vehicle?.registration_number}.json`, {
                      vehicle: vehicle?.registration_number,
                      propulsion: vehicle?.propulsion_type,
                      location: sharedLocation ?? latestIncident?.location ?? null,
                      scene: saved.scene,
                      victims: saved.victims,
                      first_aid_given: saved.firstAidGiven,
                      spoken_notes: saved.spokenNotes,
                      unverified_deltas: warningMods.map((m) => ({
                        parameter: m.parameter,
                        baseline: m.baseline_value,
                        declared: m.declared_value,
                      })),
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
                >
                  <Download className="w-3.5 h-3.5" /> Export JSON
                </button>
              </div>
            </div>

            <pre className="flex-1 min-h-0 overflow-y-auto rounded-lg bg-slate-950 border border-slate-800 p-3.5 font-mono-data text-[11.5px] leading-relaxed whitespace-pre-wrap text-slate-200">
              {handoverText}
            </pre>
          </div>
        </div>
      )}

      {/* Slim Global Disclaimer */}
      <p className="shrink-0 text-[10.5px] text-slate-500 px-1 truncate">
        Vetted general reference only — offline local guide, not medical diagnosis or live cloud AI. Always follow 112 emergency dispatchers.
      </p>
    </div>
  );
}

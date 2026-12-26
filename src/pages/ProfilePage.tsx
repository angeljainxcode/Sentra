import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Car,
  Lock,
  Palette,
  Phone,
  Plus,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { useSentra } from '../context/SentraContext';
import type { UserRole } from '../types/sentra';

interface EmergencyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
}

const CONTACTS_KEY = 'sentra_emergency_contacts_v1';
const MED_KEY = 'sentra_profile_voluntary_v1';

const THEMES = [
  { id: 'cyber', label: 'Cyber', color: '#38bdf8' },
  { id: 'crimson', label: 'Crimson', color: '#fb7185' },
  { id: 'emerald', label: 'Emerald', color: '#2dd4bf' },
  { id: 'hyper', label: 'Hyper', color: '#c084fc' },
] as const;

export function ProfilePage() {
  const { db, user, signInDemo, toggleQrPrivacy, pushToast } = useSentra();

  const [contacts, setContacts] = useState<EmergencyContact[]>(() => {
    try {
      const raw = localStorage.getItem(CONTACTS_KEY);
      if (raw) return JSON.parse(raw) as EmergencyContact[];
    } catch {
      // Ignore
    }
    return [
      { id: 'c1', name: 'Meera Menon (Demo)', relation: 'Spouse', phone: '+91-98000-00001' },
      { id: 'c2', name: 'Rohan Menon (Demo)', relation: 'Brother', phone: '+91-98000-00002' },
    ];
  });

  const [newName, setNewName] = useState('');
  const [newRelation, setNewRelation] = useState('');
  const [newPhone, setNewPhone] = useState('');

  const [bloodGroup, setBloodGroup] = useState('');
  const [assistNote, setAssistNote] = useState('');
  const [theme, setTheme] = useState(() => localStorage.getItem('sentra_theme_v1') || 'cyber');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(MED_KEY);
      if (raw) {
        const p = JSON.parse(raw) as { bloodGroup: string; assistNote: string };
        setBloodGroup(p.bloodGroup || '');
        setAssistNote(p.assistNote || '');
      }
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
    } catch {
      // Ignore
    }
  }, [contacts]);

  const saveVoluntary = () => {
    try {
      localStorage.setItem(MED_KEY, JSON.stringify({ bloodGroup, assistNote }));
    } catch {
      // Ignore
    }
    pushToast({
      tone: 'success',
      title: 'Voluntary profile preferences saved locally',
      description: 'Never encoded inside the public QR token.',
    });
  };

  const addContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;
    setContacts((prev) => [
      ...prev,
      {
        id: `c_${Date.now()}`,
        name: newName.trim(),
        relation: newRelation.trim() || 'Contact',
        phone: newPhone.trim(),
      },
    ]);
    setNewName('');
    setNewRelation('');
    setNewPhone('');
    pushToast({ tone: 'success', title: 'Emergency contact added (local demo)' });
  };

  const switchTheme = (id: string) => {
    setTheme(id);
    document.documentElement.setAttribute('data-theme', id);
    try {
      localStorage.setItem('sentra_theme_v1', id);
    } catch {
      // Ignore
    }
  };

  const primaryVeh = db.vehicles[0];
  const primaryProf = db.profiles.find((p) => p.vehicle_id === primaryVeh?.id);

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-4 text-white overflow-y-auto pr-0.5">
      {/* Identity Header Card */}
      <div className="rounded-2xl border sentra-glass p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center border-2 text-white shadow-lg"
            style={{
              backgroundColor: 'rgba(15, 23, 42, 0.9)',
              borderColor: 'var(--sentra-accent)',
              boxShadow: '0 0 24px color-mix(in srgb, var(--sentra-accent) 35%, transparent)',
            }}
          >
            <User className="w-8 h-8" style={{ color: 'var(--sentra-accent)' }} />
          </div>
          <div>
            <p className="text-[11px] font-mono-data uppercase tracking-wider" style={{ color: 'var(--sentra-accent)' }}>
              {user ? `${user.role} · Demo Session` : 'Guest Explorer · Demo'}
            </p>
            <h1 className="text-2xl font-extrabold leading-tight">
              {user?.name ?? 'Arjun Menon (Demo)'}
            </h1>
            <p className="text-xs text-slate-200 mt-0.5">
              {user?.email ?? 'arjun.menon@demo.sentra.local'}
            </p>
          </div>
        </div>

        {/* Clean Demo Role Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {(['owner', 'responder', 'admin'] as UserRole[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => signInDemo(r)}
              className={`sentra-3d-btn px-3.5 py-2 rounded-xl text-xs font-bold capitalize border transition ${
                (user?.role ?? 'owner') === r ? 'sentra-dock-active text-white' : 'sentra-btn-glass text-slate-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Emergency Contacts */}
        <div className="lg:col-span-7 rounded-2xl border sentra-glass p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold flex items-center gap-2">
                <Phone className="w-4 h-4" style={{ color: 'var(--sentra-accent)' }} />
                Emergency Contacts
              </h2>
              <p className="text-xs text-slate-200 mt-0.5 flex items-center gap-1">
                <Lock className="w-3 h-3 text-emerald-400" /> Stored locally · Never encoded in public QR codes
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {contacts.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-white/15 bg-black/30 px-4 py-3 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-white">
                    {c.name}{' '}
                    <span className="text-[11px] font-semibold text-slate-300">· {c.relation}</span>
                  </p>
                  <p className="text-xs font-mono-data text-slate-200">{c.phone}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setContacts((prev) => prev.filter((x) => x.id !== c.id))}
                  className="p-2 rounded-lg text-slate-300 hover:text-red-400 hover:bg-red-950/40 transition"
                  aria-label="Remove contact"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={addContact} className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-white/10">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Name"
              className="rounded-xl border border-slate-600 bg-slate-900/90 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
            <input
              type="text"
              value={newRelation}
              onChange={(e) => setNewRelation(e.target.value)}
              placeholder="Relation"
              className="rounded-xl border border-slate-600 bg-slate-900/90 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="Phone"
                className="flex-1 min-w-0 rounded-xl border border-slate-600 bg-slate-900/90 px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                className="sentra-3d-btn sentra-btn-primary px-3 py-2 rounded-xl text-xs font-bold shrink-0"
                aria-label="Add contact"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>

        {/* Right: Preferences, Voluntary Info & Garage */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Theme & Privacy */}
          <div className="rounded-2xl border sentra-glass p-5 space-y-3.5">
            <h2 className="text-base font-extrabold flex items-center gap-2">
              <Palette className="w-4 h-4" style={{ color: 'var(--sentra-accent)' }} />
              Theme &amp; Privacy
            </h2>
            <div className="grid grid-cols-4 gap-2">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => switchTheme(t.id)}
                  className={`sentra-3d-btn rounded-xl py-2 px-1 text-[11px] font-bold flex flex-col items-center gap-1 border ${
                    theme === t.id ? 'sentra-dock-active text-white' : 'sentra-btn-glass text-slate-200'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: t.color, boxShadow: `0 0 10px ${t.color}` }}
                  />
                  {t.label}
                </button>
              ))}
            </div>

            {primaryVeh && primaryProf && (
              <label className="flex items-center justify-between gap-3 rounded-xl bg-black/30 border border-white/15 p-3 text-xs cursor-pointer">
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  Hide personal occupant labels in QR scope
                </span>
                <input
                  type="checkbox"
                  checked={primaryProf.privacy_hide_occupant_labels_in_qr}
                  onChange={(e) => toggleQrPrivacy(primaryVeh.id, e.target.checked)}
                  className="w-4 h-4 accent-cyan-400"
                />
              </label>
            )}
          </div>

          {/* Voluntary Assistance Note */}
          <div className="rounded-2xl border sentra-glass p-5 space-y-3">
            <h2 className="text-sm font-extrabold">Voluntary Assistance Info (Optional)</h2>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <input
                type="text"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                placeholder="Blood group"
                className="rounded-xl border border-slate-600 bg-slate-900/90 px-3 py-2 text-white"
              />
              <input
                type="text"
                value={assistNote}
                onChange={(e) => setAssistNote(e.target.value)}
                placeholder="Optional note (e.g. mobility)"
                className="col-span-2 rounded-xl border border-slate-600 bg-slate-900/90 px-3 py-2 text-white"
              />
            </div>
            <button
              type="button"
              onClick={saveVoluntary}
              className="sentra-3d-btn sentra-btn-primary w-full py-2 rounded-xl text-xs font-extrabold"
            >
              Save Locally
            </button>
          </div>

          {/* My Vehicles Shortcut */}
          <div className="rounded-2xl border sentra-glass p-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-xs">
              <Car className="w-5 h-5" style={{ color: 'var(--sentra-accent)' }} />
              <span>
                <strong>{db.vehicles.length}</strong> registered vehicle(s)
              </span>
            </div>
            <Link
              to="/register"
              className="sentra-3d-btn sentra-btn-glass px-3 py-1.5 rounded-xl text-xs font-bold text-white inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add Vehicle
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

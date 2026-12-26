import { useMemo, useState } from 'react';
import { Download, FileClock, Search } from 'lucide-react';
import { useSentra } from '../context/SentraContext';
import type { AuditCategory } from '../types/sentra';
import { downloadJsonFile, formatTimestamp } from '../utils/sentraUtils';
import { EmptyState, SectionCard, StatusBadge } from '../components/ui/Primitives';

const CATEGORIES: ('all' | AuditCategory)[] = [
  'all',
  'profile',
  'configuration',
  'verification',
  'document',
  'incident',
  'occupant',
  'access',
  'offline_sync',
];

export function AuditLogPage() {
  const { db } = useSentra();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | AuditCategory>('all');
  const [vehicleFilter, setVehicleFilter] = useState('all');

  const events = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...db.audit_events]
      .filter((ev) => (category === 'all' ? true : ev.category === category))
      .filter((ev) => (vehicleFilter === 'all' ? true : ev.vehicle_id === vehicleFilter))
      .filter((ev) => {
        if (!q) return true;
        return (
          ev.id.toLowerCase().includes(q) ||
          ev.action.toLowerCase().includes(q) ||
          ev.actor.toLowerCase().includes(q) ||
          (ev.new_value?.toLowerCase().includes(q) ?? false) ||
          (ev.incident_id?.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [db.audit_events, query, category, vehicleFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono-data uppercase tracking-wider text-blue-700 font-semibold">
            Immutable Event History
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Rescue Trace / Audit Log
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Append-only history of profile creation, configuration deltas, verifications, incidents, QR access, and offline sync events.
          </p>
        </div>

        <button
          type="button"
          onClick={() => downloadJsonFile('sentra-rescue-trace.json', events)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 self-start"
        >
          <Download className="w-3.5 h-3.5" /> Export JSON
        </button>
      </div>

      <SectionCard>
        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search event ID, actor, action, or incident ID..."
              className="w-full rounded-md border border-slate-300 pl-9 pr-3 py-2 text-xs"
            />
          </div>

          <select
            value={vehicleFilter}
            onChange={(e) => setVehicleFilter(e.target.value)}
            aria-label="Filter by vehicle"
            className="rounded-md border border-slate-300 px-3 py-2 text-xs bg-white font-semibold text-slate-700"
          >
            <option value="all">All Vehicles</option>
            {db.vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.registration_number}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as 'all' | AuditCategory)}
            aria-label="Filter by event category"
            className="rounded-md border border-slate-300 px-3 py-2 text-xs bg-white font-semibold text-slate-700 capitalize"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'all' ? 'All Categories' : c.replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>

        {events.length === 0 ? (
          <EmptyState
            icon={FileClock}
            title="No matching trace events"
            description="Adjust your search query or filters to view recorded audit history."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10.5px] uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-3 font-semibold">Event ID / Time</th>
                  <th className="py-2.5 px-3 font-semibold">Category</th>
                  <th className="py-2.5 px-3 font-semibold">Actor / Source</th>
                  <th className="py-2.5 px-3 font-semibold">Action</th>
                  <th className="py-2.5 px-3 font-semibold">Previous → New</th>
                  <th className="py-2.5 pl-3 font-semibold">Ref</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((ev) => {
                  const veh = db.vehicles.find((v) => v.id === ev.vehicle_id);
                  const tone =
                    ev.category === 'incident'
                      ? 'urgent'
                      : ev.category === 'configuration' || ev.category === 'offline_sync'
                        ? 'amber'
                        : ev.category === 'verification' || ev.category === 'profile'
                          ? 'info'
                          : 'unknown';

                  return (
                    <tr key={ev.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-3 align-top whitespace-nowrap">
                        <p className="font-mono-data font-bold text-slate-900">{ev.id}</p>
                        <p className="font-mono-data text-[10.5px] text-slate-500 mt-0.5">
                          {formatTimestamp(ev.timestamp)}
                        </p>
                      </td>
                      <td className="py-3 px-3 align-top">
                        <StatusBadge tone={tone} label={ev.category.replace('_', ' ')} />
                      </td>
                      <td className="py-3 px-3 align-top">
                        <p className="font-semibold text-slate-800">{ev.actor}</p>
                        <p className="text-[10.5px] text-slate-500 uppercase font-mono-data">
                          {ev.actor_role}
                        </p>
                      </td>
                      <td className="py-3 px-3 align-top font-semibold text-slate-900 max-w-xs">
                        {ev.action}
                      </td>
                      <td className="py-3 px-3 align-top text-[11px] max-w-xs">
                        {ev.previous_value && (
                          <p className="text-slate-400 line-through">{ev.previous_value}</p>
                        )}
                        {ev.new_value && (
                          <p className="text-slate-800 font-medium">{ev.new_value}</p>
                        )}
                      </td>
                      <td className="py-3 pl-3 align-top font-mono-data text-[10.5px] text-slate-600 whitespace-nowrap">
                        <p>{veh?.registration_number ?? ev.vehicle_id}</p>
                        {ev.incident_id && (
                          <p className="text-red-700 font-semibold">{ev.incident_id}</p>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}

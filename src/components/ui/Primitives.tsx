import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Info,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { PriorityLevel, VerificationStatus } from '../../types/sentra';
import { getVerificationMeta } from '../../utils/sentraUtils';

export function SentraLogo({ dark = true, compact = false }: { dark?: boolean; compact?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="30"
        height="30"
        viewBox="0 0 64 64"
        fill="none"
        className="shrink-0"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="14" fill={dark ? '#0D1526' : '#090E1A'} />
        <rect x="3" y="3" width="58" height="58" rx="11" stroke="#1E3A5F" strokeWidth="2.5" />
        <path
          d="M32 11L49 18.5V31C49 42 41.6 50.8 32 54C22.4 50.8 15 42 15 31V18.5L32 11Z"
          fill="#111F38"
          stroke="#06B6D4"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M24 31.5L29.5 37L40.5 25.5"
          stroke="#38BDF8"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-display text-[17px] font-extrabold tracking-tight ${
              dark ? 'text-white' : 'text-slate-900'
            }`}
          >
            SENTRA
          </span>
          <span
            className={`text-[10px] font-medium tracking-[0.14em] uppercase mt-0.5 ${
              dark ? 'text-cyan-400/90' : 'text-slate-500'
            }`}
          >
            Emergency Intel
          </span>
        </div>
      )}
    </div>
  );
}

const PRIORITY_STYLES: Record<PriorityLevel, string> = {
  urgent: 'bg-red-50 text-red-800 border-red-300',
  amber: 'bg-amber-50 text-amber-900 border-amber-300',
  info: 'bg-blue-50 text-blue-800 border-blue-300',
  unknown: 'bg-slate-100 text-slate-700 border-slate-300',
};

const PRIORITY_DARK_STYLES: Record<PriorityLevel, string> = {
  urgent: 'bg-red-500/15 text-red-300 border-red-500/40',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  info: 'bg-blue-500/15 text-blue-300 border-blue-500/40',
  unknown: 'bg-slate-700/50 text-slate-300 border-slate-600',
};

export function StatusBadge({
  tone,
  label,
  dark = false,
  className = '',
}: {
  tone: PriorityLevel;
  label: string;
  dark?: boolean;
  className?: string;
}) {
  const Icon =
    tone === 'urgent'
      ? ShieldAlert
      : tone === 'amber'
        ? AlertTriangle
        : tone === 'info'
          ? ShieldCheck
          : HelpCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase whitespace-nowrap ${
        dark ? PRIORITY_DARK_STYLES[tone] : PRIORITY_STYLES[tone]
      } ${className}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      {label}
    </span>
  );
}

export function VerificationBadge({
  status,
  dark = false,
  short = false,
}: {
  status: VerificationStatus;
  dark?: boolean;
  short?: boolean;
}) {
  const meta = getVerificationMeta(status);
  return (
    <span title={meta.description}>
      <StatusBadge tone={meta.tone} label={short ? meta.shortLabel : meta.label} dark={dark} />
    </span>
  );
}

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  className = '',
  id,
}: {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={`bg-white border border-slate-200 rounded-lg shadow-[0_1px_2px_rgba(15,23,42,0.04)] ${className}`}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-100">
          <div>
            {title && <h2 className="text-[15px] font-bold text-slate-900 tracking-tight">{title}</h2>}
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div className="flex items-center gap-2">{action}</div>}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function DisclaimerBanner({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-lg border border-slate-300 bg-slate-100/90 text-slate-700 ${
        compact ? 'px-3.5 py-2.5 text-[11px]' : 'px-4 py-3 text-xs'
      }`}
    >
      <Info className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
      <p className="leading-relaxed">
        <strong className="font-semibold text-slate-900">Information-Support Tool Notice:</strong>{' '}
        Sentra is an information-support tool. It does not replace responder training, physical assessment,
        manufacturer emergency response guidance, or official emergency procedures.
      </p>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]">
      <div className="bg-white border border-slate-200 rounded-lg max-w-md w-full shadow-xl p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-bold text-slate-900">{title}</h3>
          <button
            type="button"
            onClick={onCancel}
            className="text-slate-400 hover:text-slate-600 p-0.5 rounded"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">{description}</p>
        <div className="flex items-center justify-end gap-2 mt-5">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 text-xs font-semibold rounded border border-slate-300 text-slate-700 hover:bg-slate-50 transition"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-3.5 py-2 text-xs font-semibold rounded text-white transition ${
              destructive ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: { id: string; tone: 'success' | 'info' | 'warning' | 'error'; title: string; description?: string }[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 w-full max-w-sm px-4 sm:px-0 no-print">
      {toasts.map((t) => {
        const toneStyles =
          t.tone === 'success'
            ? 'border-emerald-300 bg-white text-slate-900'
            : t.tone === 'warning'
              ? 'border-amber-300 bg-white text-slate-900'
              : t.tone === 'error'
                ? 'border-red-300 bg-white text-slate-900'
                : 'border-blue-300 bg-white text-slate-900';
        const Icon =
          t.tone === 'success'
            ? CheckCircle2
            : t.tone === 'warning'
              ? AlertTriangle
              : t.tone === 'error'
                ? ShieldAlert
                : Info;
        const iconColor =
          t.tone === 'success'
            ? 'text-emerald-600'
            : t.tone === 'warning'
              ? 'text-amber-600'
              : t.tone === 'error'
                ? 'text-red-600'
                : 'text-blue-600';

        return (
          <div
            key={t.id}
            role="status"
            className={`flex items-start gap-2.5 rounded-lg border shadow-lg p-3.5 ${toneStyles}`}
          >
            <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900">{t.title}</p>
              {t.description && <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{t.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              className="text-slate-400 hover:text-slate-600 p-0.5"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4 border border-dashed border-slate-300 rounded-lg bg-slate-50/60">
      <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-500 mb-3">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-sm font-bold text-slate-800">{title}</h3>
      <p className="text-xs text-slate-500 mt-1 max-w-sm leading-relaxed">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

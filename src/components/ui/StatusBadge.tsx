import React from 'react';

const STATUS_STYLES: Record<string, string> = {
  present: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  processed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  connected: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',

  late: 'bg-amber-50 text-amber-700 border-amber-200',
  half_day: 'bg-amber-50 text-amber-700 border-amber-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  pending_verification: 'bg-amber-50 text-amber-700 border-amber-200',
  needs_review: 'bg-amber-50 text-amber-700 border-amber-200',
  on_notice: 'bg-amber-50 text-amber-700 border-amber-200',

  absent: 'bg-rose-50 text-rose-700 border-rose-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  failed: 'bg-rose-50 text-rose-700 border-rose-200',
  error: 'bg-rose-50 text-rose-700 border-rose-200',
  terminated: 'bg-rose-50 text-rose-700 border-rose-200',
  disconnected: 'bg-slate-100 text-slate-600 border-slate-200',
  inactive: 'bg-slate-100 text-slate-600 border-slate-200',
  cancelled: 'bg-slate-100 text-slate-600 border-slate-200',

  on_leave: 'bg-blue-50 text-blue-700 border-blue-200',
  work_from_home: 'bg-purple-50 text-purple-700 border-purple-200',
  unmatched: 'bg-orange-50 text-orange-700 border-orange-200',
  duplicate: 'bg-slate-100 text-slate-700 border-slate-300',
  weekly_off: 'bg-slate-100 text-slate-600 border-slate-200',
  holiday: 'bg-indigo-50 text-indigo-700 border-indigo-200',
};

export const StatusBadge: React.FC<{ status: string; className?: string }> = ({
  status,
  className = '',
}) => {
  const normalized = status.toLowerCase();
  const style = STATUS_STYLES[normalized] ?? 'bg-slate-100 text-slate-700 border-slate-200';
  const label = status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style} ${className}`}
    >
      {label}
    </span>
  );
};

import React from 'react';

interface StatusBadgeProps {
  status: string;
  id?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, id }) => {
  const normalized = status?.trim().toLowerCase() || 'pending';

  let classes = 'bg-slate-500/10 text-slate-400 border border-slate-500/20';

  if (['active', 'approved', 'verified', 'completed', 'verified supplier'].includes(normalized)) {
    classes = 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25';
  } else if (['new', 'open'].includes(normalized)) {
    classes = 'bg-blue-500/10 text-blue-400 border border-blue-500/25';
  } else if (['vip', 'starred', 'favorite', 'verified'].includes(normalized)) {
    classes = 'bg-amber-500/10 text-amber-400 border border-amber-500/25 font-bold';
  } else if (['pending', 'in-progress', 'tooling active'].includes(normalized)) {
    classes = 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/25';
  } else if (['inactive', 'closed', 'draft'].includes(normalized)) {
    classes = 'bg-slate-500/10 text-slate-400 border border-slate-500/25';
  } else if (['blacklisted', 'rejected', 'failed', 'delayed', 'red flags'].includes(normalized)) {
    classes = 'bg-rose-500/10 text-rose-400 border border-rose-500/25';
  }

  return (
    <span 
      id={id || `status-${normalized}`}
      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider ${classes}`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;

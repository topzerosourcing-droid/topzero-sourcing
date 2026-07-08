import React from 'react';
import { Calendar, AlertCircle, Clock } from 'lucide-react';

interface FollowUpBadgeProps {
  scheduledDate: string;
  status?: 'pending' | 'completed' | 'overdue';
}

export default function FollowUpBadge({ scheduledDate, status }: FollowUpBadgeProps) {
  if (status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
        Completed
      </span>
    );
  }

  const schDate = new Date(scheduledDate);
  const now = new Date();

  // Reset hours to compare dates easily
  const schDay = new Date(schDate.getFullYear(), schDate.getMonth(), schDate.getDate()).getTime();
  const todayDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  const isOverdue = schDate.getTime() < now.getTime();
  const isToday = schDay === todayDay;

  const formattedDate = schDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  if (isOverdue) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 animate-pulse" title="Overdue Follow-up">
        <AlertCircle size={10} />
        <span>{formattedDate}</span>
      </div>
    );
  }

  if (isToday) {
    return (
      <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20" title="Due Today">
        <Clock size={10} />
        <span>Today, {schDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20" title="Scheduled Follow-up">
      <Calendar size={10} />
      <span>{formattedDate}</span>
    </div>
  );
}

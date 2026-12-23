import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Clock, Send } from 'lucide-react';
import type { LoanStatus, ReminderStatus } from '../../types';
import { labelLoanStatus, labelReminderStatus } from '../../utils/formatters';

export function LoanStatusText({ status }: { status: LoanStatus }) {
  if (status === 'active') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {labelLoanStatus(status)}
      </span>
    );
  }
  if (status === 'overdue') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-red-700 whitespace-nowrap">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {labelLoanStatus(status)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 whitespace-nowrap">
      {labelLoanStatus(status)}
    </span>
  );
}

export function ReminderStatusText({ status }: { status: ReminderStatus }) {
  const iconMap: Record<ReminderStatus, ReactNode> = {
    upcoming: <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    sent: <Send className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    failed: <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
    overdue: <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />,
  };

  const colorMap: Record<ReminderStatus, string> = {
    upcoming: 'text-amber-700',
    sent: 'text-emerald-700',
    failed: 'text-red-700',
    overdue: 'text-red-700',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap ${colorMap[status]}`}>
      {iconMap[status]}
      {labelReminderStatus(status)}
    </span>
  );
}

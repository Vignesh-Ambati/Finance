import { AlertCircle } from 'lucide-react';
import type { CurrencyCode, Loan } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';

interface OverdueAlertsProps {
  loans: Loan[];
  currency: CurrencyCode;
  onViewLoan: (loanId: string) => void;
  onRecordRepayment: (loanId: string) => void;
}

export function OverdueAlerts({ loans, currency, onViewLoan, onRecordRepayment }: OverdueAlertsProps) {
  const overdue = loans
    .filter((l) => l.status === 'overdue')
    .sort((a, b) => (b.daysOverdue ?? 0) - (a.daysOverdue ?? 0));

  if (overdue.length === 0) return null;

  return (
    <section
      aria-label="Overdue payment alerts"
      className="rounded-xl border border-red-200 bg-white"
    >
      <div className="flex items-center justify-between gap-3 border-b border-red-100 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <h2 className="font-display text-sm font-semibold text-red-900">
            Overdue payments requiring follow-up ({overdue.length})
          </h2>
        </div>
        <span className="font-mono text-xs font-semibold text-red-700 tabular-nums">
          {formatCurrency(overdue.reduce((sum, l) => sum + l.nextDueAmount, 0), currency)} due
        </span>
      </div>

      <div className="divide-y divide-slate-100">
        {overdue.map((loan) => (
          <div key={loan.id} className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onViewLoan(loan.id)}
                  className="text-sm font-semibold text-slate-900 hover:text-blue-600"
                >
                  {loan.borrowerName}
                </button>
                <span className="font-mono text-xs text-slate-500">{loan.id}</span>
                <span className="text-slate-300" aria-hidden="true">·</span>
                <span className="text-xs font-medium text-red-700 tabular-nums">
                  {loan.daysOverdue ?? 1} days overdue (due {formatDate(loan.nextDueDate)})
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                Installment due: {formatCurrency(loan.nextDueAmount, currency)} · Outstanding principal:{' '}
                {formatCurrency(loan.outstandingPrincipal, currency)}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => onViewLoan(loan.id)}
                className="min-h-[36px] rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                View lend
              </button>
              <button
                type="button"
                onClick={() => onRecordRepayment(loan.id)}
                className="min-h-[36px] rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 whitespace-nowrap"
              >
                Record payment
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

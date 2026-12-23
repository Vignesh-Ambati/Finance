import { ArrowRight } from 'lucide-react';
import type { CurrencyCode, Loan } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';

interface UpcomingListProps {
  loans: Loan[];
  currency: CurrencyCode;
  onViewLoan: (loanId: string) => void;
  onRecordRepayment: (loanId: string) => void;
  onViewAll: () => void;
}

export function UpcomingList({
  loans,
  currency,
  onViewLoan,
  onRecordRepayment,
  onViewAll,
}: UpcomingListProps) {
  const upcoming = [...loans]
    .filter((l) => l.status === 'active')
    .sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate))
    .slice(0, 5);

  return (
    <section className="flex flex-col rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">Upcoming repayments</h2>
          <p className="text-xs text-slate-500">Sorted by earliest due date</p>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {upcoming.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-slate-500">No upcoming repayments scheduled for the selected filter.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {upcoming.map((loan) => {
            const initials = loan.borrowerName
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();
            return (
              <div key={loan.id} className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700"
                    aria-hidden="true"
                  >
                    {initials}
                  </span>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onViewLoan(loan.id)}
                      className="text-left text-sm font-semibold text-slate-900 hover:text-blue-600"
                    >
                      {loan.borrowerName}
                    </button>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Due {formatDate(loan.nextDueDate)}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span className="font-mono">{loan.id}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {loan.nextDueAmount > 0 ? formatCurrency(loan.nextDueAmount, currency) : 'Schedule pending'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRecordRepayment(loan.id)}
                    className="min-h-[34px] rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap"
                  >
                    Record
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

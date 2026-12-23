import { ArrowRight } from 'lucide-react';
import type { BorrowedLoan, CurrencyCode } from '../../types';
import { formatCurrency, formatDate, labelLoanCategory } from '../../utils/formatters';

interface LoanPayoffCardProps {
  borrowedLoans: BorrowedLoan[];
  currency: CurrencyCode;
  onViewAll: () => void;
}

export function LoanPayoffCard({ borrowedLoans, currency, onViewAll }: LoanPayoffCardProps) {
  const active = borrowedLoans.filter((l) => l.status !== 'closed');

  return (
    <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900">Loan payoff progress</h3>
          <p className="mt-0.5 text-sm text-slate-500">How much you have cleared on active loans</p>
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

      <div className="mt-5 space-y-4">
        {active.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">No active loans. You are debt-free!</p>
        ) : (
          active.map((loan) => {
            const paid = Math.max(0, loan.principal - loan.outstandingPrincipal);
            const pctPaid = loan.principal > 0 ? Math.min(100, Math.round((paid / loan.principal) * 100)) : 0;

            return (
              <div key={loan.id} className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{loan.lenderName}</p>
                    <p className="text-xs text-slate-500">
                      {labelLoanCategory(loan.loanCategory)} · Next EMI {formatDate(loan.nextDueDate)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right font-mono tabular-nums">
                    <p className="text-sm font-semibold text-slate-900">{pctPaid}% paid</p>
                    <p className="text-[11px] text-slate-500">
                      {formatCurrency(loan.outstandingPrincipal, currency)} left
                    </p>
                  </div>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/80" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-slate-900 transition-all"
                    style={{ width: `${pctPaid}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

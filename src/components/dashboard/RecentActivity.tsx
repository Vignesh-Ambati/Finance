import { ArrowRight } from 'lucide-react';
import type { CurrencyCode, Repayment } from '../../types';
import { formatCurrency, formatDate, labelPaymentMethod } from '../../utils/formatters';

interface RecentActivityProps {
  repayments: Repayment[];
  currency: CurrencyCode;
  onViewLoan: (loanId: string) => void;
  onViewAll: () => void;
}

export function RecentActivity({ repayments, currency, onViewLoan, onViewAll }: RecentActivityProps) {
  const recent = [...repayments]
    .sort((a, b) => b.repaymentDate.localeCompare(a.repaymentDate))
    .slice(0, 5);

  return (
    <section className="flex flex-col rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">Recent repayments</h2>
          <p className="text-xs text-slate-500">Explicit principal and interest split</p>
        </div>
        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap"
        >
          History
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {recent.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-slate-500">No repayments match the current date range.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {recent.map((rep) => {
            const initials = rep.borrowerName
              .split(' ')
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();
            return (
              <div key={rep.id} className="flex flex-col gap-1.5 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-xs font-semibold text-emerald-700"
                    aria-hidden="true"
                  >
                    {initials}
                  </span>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onViewLoan(rep.loanId)}
                      className="text-left text-sm font-semibold text-slate-900 hover:text-blue-600"
                    >
                      {rep.borrowerName}
                    </button>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatDate(rep.repaymentDate)}
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      {labelPaymentMethod(rep.paymentMethod)}
                    </p>
                  </div>
                </div>
                <div className="pl-12 text-left font-mono tabular-nums sm:pl-0 sm:text-right">
                  <p className="text-sm font-semibold text-slate-900">+{formatCurrency(rep.totalPayment, currency)}</p>
                  <p className="text-xs text-slate-500">
                    Principal {formatCurrency(rep.principalComponent, currency)} ·{' '}
                    <span className="text-emerald-700">Int {formatCurrency(rep.interestComponent, currency)}</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

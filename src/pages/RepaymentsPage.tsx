import { useMemo, useState } from 'react';
import { ArrowLeftRight, Plus, Search } from 'lucide-react';
import type { CurrencyCode, PaymentMethod, Repayment } from '../types';
import { formatCurrency, formatDate, labelPaymentMethod } from '../utils/formatters';
import { EmptyState } from '../components/common/EmptyState';

interface RepaymentsPageProps {
  repayments: Repayment[];
  currency: CurrencyCode;
  embedded?: boolean;
  onRecordRepayment: () => void;
  onViewLoan: (loanId: string) => void;
}

export function RepaymentsPage({
  repayments,
  currency,
  embedded = false,
  onRecordRepayment,
  onViewLoan,
}: RepaymentsPageProps) {
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState<PaymentMethod | 'all'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...repayments]
      .filter((rep) => {
        if (methodFilter !== 'all' && rep.paymentMethod !== methodFilter) return false;
        if (!q) return true;
        return (
          rep.id.toLowerCase().includes(q) ||
          rep.loanId.toLowerCase().includes(q) ||
          rep.borrowerName.toLowerCase().includes(q) ||
          rep.referenceNumber.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.repaymentDate.localeCompare(a.repaymentDate));
  }, [repayments, search, methodFilter]);

  const totals = useMemo(() => {
    const principal = filtered.reduce((sum, r) => sum + r.principalComponent, 0);
    const interest = filtered.reduce((sum, r) => sum + r.interestComponent, 0);
    return { principal, interest, total: principal + interest };
  }, [filtered]);

  return (
    <div className="space-y-5">
      {!embedded ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">Repayments</h2>
            <p className="mt-1 text-sm text-slate-500">
              Every entry separates principal repaid and interest collected
            </p>
          </div>
          <button
            type="button"
            onClick={onRecordRepayment}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Record repayment
          </button>
        </div>
      ) : null}

      {/* Explicit Component Summary */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total payment (filtered)</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {formatCurrency(totals.total, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">{filtered.length} entries</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Principal repaid</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {formatCurrency(totals.principal, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Reduces outstanding lend principal</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Interest collected</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
            {formatCurrency(totals.interest, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Separate interest component</p>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <label htmlFor="repayments-search" className="sr-only">
              Search repayments
            </label>
            <input
              id="repayments-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search lend ID, borrower, or reference..."
              className="min-h-[40px] w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <label htmlFor="repayments-method-filter" className="sr-only">
            Filter by payment method
          </label>
          <select
            id="repayments-method-filter"
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value as PaymentMethod | 'all')}
            className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All payment methods</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="upi">UPI</option>
            <option value="cash">Cash</option>
            <option value="cheque">Cheque</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={ArrowLeftRight}
            title="No repayments match your filter"
            description="Adjust your search criteria or record a new repayment."
            actionLabel="Record repayment"
            onAction={onRecordRepayment}
          />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Lend ID</th>
                    <th className="px-4 py-3">Borrower</th>
                    <th className="px-4 py-3">Method & Ref</th>
                    <th className="px-4 py-3 text-right">Principal</th>
                    <th className="px-4 py-3 text-right">Interest</th>
                    <th className="px-4 py-3 text-right">Total</th>
                    <th className="px-4 py-3 text-right">Remaining principal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((rep) => (
                    <tr key={rep.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-mono text-xs text-slate-700 whitespace-nowrap">
                        {formatDate(rep.repaymentDate)}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onViewLoan(rep.loanId)}
                          className="text-blue-700 hover:underline"
                        >
                          {rep.loanId}
                        </button>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap">
                        {rep.borrowerName}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                        <span>{labelPaymentMethod(rep.paymentMethod)}</span>
                        <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                        <span className="font-mono text-slate-500">{rep.referenceNumber}</span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-900 tabular-nums whitespace-nowrap">
                        {formatCurrency(rep.principalComponent, currency)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-emerald-700 tabular-nums whitespace-nowrap">
                        {formatCurrency(rep.interestComponent, currency)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatCurrency(rep.totalPayment, currency)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-700 tabular-nums whitespace-nowrap">
                        {formatCurrency(rep.remainingPrincipalAfter, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="divide-y divide-slate-100 md:hidden">
              {filtered.map((rep) => (
                <div key={rep.id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">{rep.borrowerName}</p>
                      <p className="text-xs text-slate-500">
                        <button
                          type="button"
                          onClick={() => onViewLoan(rep.loanId)}
                          className="font-mono text-blue-700 hover:underline"
                        >
                          {rep.loanId}
                        </button>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {formatDate(rep.repaymentDate)}
                      </p>
                    </div>
                    <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(rep.totalPayment, currency)}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
                    <div>
                      <span className="block font-sans text-slate-500">Principal</span>
                      <span className="font-medium text-slate-900">{formatCurrency(rep.principalComponent, currency)}</span>
                    </div>
                    <div>
                      <span className="block font-sans text-slate-500">Interest</span>
                      <span className="font-medium text-emerald-700">{formatCurrency(rep.interestComponent, currency)}</span>
                    </div>
                    <div className="text-right">
                      <span className="block font-sans text-slate-500">Bal. after</span>
                      <span className="font-medium text-slate-700">{formatCurrency(rep.remainingPrincipalAfter, currency)}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">
                    {labelPaymentMethod(rep.paymentMethod)} · <span className="font-mono">{rep.referenceNumber}</span>
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

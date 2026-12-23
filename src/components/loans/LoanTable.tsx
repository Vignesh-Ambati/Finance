import { ArrowUpDown, Eye, Lock, Pencil } from 'lucide-react';
import type { CurrencyCode, Loan } from '../../types';
import type { LoanSortField, SortDirection } from '../../utils/financeSelectors';
import { formatCurrency, formatDate, formatRate, labelInterestType } from '../../utils/formatters';
import { LoanStatusText } from '../common/StatusText';

interface LoanTableProps {
  loans: Loan[];
  currency: CurrencyCode;
  sortField: LoanSortField;
  sortDirection: SortDirection;
  onSort: (field: LoanSortField) => void;
  onViewLoan: (loanId: string) => void;
  onEditLoan: (loan: Loan) => void;
  onCloseLoan: (loan: Loan) => void;
}

export function LoanTable({
  loans,
  currency,
  sortField,
  sortDirection,
  onSort,
  onViewLoan,
  onEditLoan,
  onCloseLoan,
}: LoanTableProps) {
  const renderSortButton = (label: string, field: LoanSortField, align: 'left' | 'right' = 'left') => {
    const active = sortField === field;
    return (
      <button
        type="button"
        onClick={() => onSort(field)}
        aria-label={`Sort by ${label} (${active ? sortDirection : 'asc'})`}
        className={`inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-900 whitespace-nowrap ${
          align === 'right' ? 'ml-auto' : ''
        }`}
      >
        {label}
        <ArrowUpDown className={`h-3 w-3 ${active ? 'text-blue-600' : 'text-slate-400'}`} aria-hidden="true" />
      </button>
    );
  };

  return (
    <>
      {/* Desktop / Tablet Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70">
              <th className="px-3 py-3">{renderSortButton('Loan ID', 'id')}</th>
              <th className="px-3 py-3">{renderSortButton('Borrower', 'borrowerName')}</th>
              <th className="px-3 py-3 text-right">{renderSortButton('Principal', 'principal', 'right')}</th>
              <th className="px-3 py-3 text-right">{renderSortButton('Rate', 'interestRate', 'right')}</th>
              <th className="px-3 py-3 text-xs font-semibold text-slate-600 whitespace-nowrap">Method</th>
              <th className="px-3 py-3">{renderSortButton('Loan date', 'loanDate')}</th>
              <th className="px-3 py-3">{renderSortButton('Next due', 'nextDueDate')}</th>
              <th className="px-3 py-3 text-right">{renderSortButton('Outstanding', 'outstandingPrincipal', 'right')}</th>
              <th className="px-3 py-3">{renderSortButton('Status', 'status')}</th>
              <th className="px-3 py-3 text-right text-xs font-semibold text-slate-600 whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loans.map((loan) => {
              const shortMethod =
                loan.interestType === 'reducing_balance'
                  ? 'Reducing'
                  : loan.interestType === 'compound'
                    ? 'Compound'
                    : 'Simple';
              return (
                <tr key={loan.id} className="transition-colors hover:bg-slate-50/80">
                  <td className="px-3 py-3 font-mono text-xs font-medium text-slate-700 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onViewLoan(loan.id)}
                      className="hover:text-blue-600 hover:underline"
                    >
                      {loan.id}
                    </button>
                  </td>
                  <td className="px-3 py-3 font-medium text-slate-900 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onViewLoan(loan.id)}
                      className="text-left hover:text-blue-600"
                    >
                      {loan.borrowerName}
                    </button>
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-xs text-slate-900 tabular-nums whitespace-nowrap">
                    {formatCurrency(loan.principal, currency)}
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                    {loan.interestRate.toFixed(1)}%
                  </td>
                  <td
                    className="px-3 py-3 text-xs text-slate-600 whitespace-nowrap"
                    title={labelInterestType(loan.interestType)}
                  >
                    {shortMethod}
                  </td>
                  <td className="px-3 py-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                    {formatDate(loan.loanDate)}
                  </td>
                  <td className="px-3 py-3 font-mono text-xs text-slate-700 whitespace-nowrap">
                    {loan.status === 'closed' ? '—' : formatDate(loan.nextDueDate)}
                  </td>
                  <td className="px-3 py-3 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    {formatCurrency(loan.outstandingPrincipal, currency)}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <LoanStatusText status={loan.status} />
                  </td>
                  <td className="px-3 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => onViewLoan(loan.id)}
                        aria-label={`View lend ${loan.id}`}
                        title="View details"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditLoan(loan)}
                        aria-label={`Edit loan ${loan.id}`}
                        title="Edit loan"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                      </button>
                      {loan.status !== 'closed' ? (
                        <button
                          type="button"
                          onClick={() => onCloseLoan(loan)}
                          aria-label={`Close loan ${loan.id}`}
                          title="Close loan"
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700"
                        >
                          <Lock className="h-4 w-4" aria-hidden="true" />
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Card List */}
      <div className="divide-y divide-slate-100 md:hidden">
        {loans.map((loan) => (
          <div key={loan.id} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => onViewLoan(loan.id)}
                  className="text-left text-base font-semibold text-slate-900"
                >
                  {loan.borrowerName}
                </button>
                <p className="mt-0.5 text-xs text-slate-500">
                  <span className="font-mono">{loan.id}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {labelInterestType(loan.interestType)}
                </p>
              </div>
              <LoanStatusText status={loan.status} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-slate-500">Principal</p>
                <p className="font-mono font-medium text-slate-900 tabular-nums">
                  {formatCurrency(loan.principal, currency)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Outstanding</p>
                <p className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatCurrency(loan.outstandingPrincipal, currency)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Rate</p>
                <p className="font-mono text-xs text-slate-700 tabular-nums">{formatRate(loan.interestRate)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Next due</p>
                <p className="font-mono text-xs text-slate-700">
                  {loan.status === 'closed' ? '—' : formatDate(loan.nextDueDate)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onViewLoan(loan.id)}
                className="min-h-[40px] flex-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white"
              >
                View details
              </button>
              <button
                type="button"
                onClick={() => onEditLoan(loan)}
                aria-label={`Edit loan ${loan.id}`}
                className="min-h-[40px] rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700"
              >
                Edit
              </button>
              {loan.status !== 'closed' ? (
                <button
                  type="button"
                  onClick={() => onCloseLoan(loan)}
                  aria-label={`Close loan ${loan.id}`}
                  className="min-h-[40px] rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-red-700"
                >
                  Close
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

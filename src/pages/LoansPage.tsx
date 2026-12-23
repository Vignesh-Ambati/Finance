import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Search, Wallet } from 'lucide-react';
import type { CurrencyCode, InterestType, Loan, LoanStatus } from '../types';
import {
  filterAndSortLoans,
  paginateItems,
  type LoanSortField,
  type SortDirection,
} from '../utils/financeSelectors';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { LoanTable } from '../components/loans/LoanTable';

interface LoansPageProps {
  loans: Loan[];
  currency: CurrencyCode;
  embedded?: boolean;
  onAddLoan: () => void;
  onViewLoan: (loanId: string) => void;
  onEditLoan: (loan: Loan) => void;
  onConfirmCloseLoan: (loanId: string) => Promise<void>;
}

const PAGE_SIZE = 8;

export function LoansPage({
  loans,
  currency,
  embedded = false,
  onAddLoan,
  onViewLoan,
  onEditLoan,
  onConfirmCloseLoan,
}: LoansPageProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<LoanStatus | 'all'>('all');
  const [interestFilter, setInterestFilter] = useState<InterestType | 'all'>('all');
  const [sortField, setSortField] = useState<LoanSortField>('nextDueDate');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [page, setPage] = useState(1);
  const [loanToClose, setLoanToClose] = useState<Loan | null>(null);
  const [closing, setClosing] = useState(false);

  const filteredLoans = useMemo(
    () =>
      filterAndSortLoans(loans, {
        search,
        status: statusFilter,
        interestType: interestFilter,
        sortField,
        sortDirection,
      }),
    [loans, search, statusFilter, interestFilter, sortField, sortDirection]
  );

  const pagination = useMemo(
    () => paginateItems(filteredLoans, page, PAGE_SIZE),
    [filteredLoans, page]
  );

  const handleSort = (field: LoanSortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setPage(1);
  };

  const handleCloseConfirm = async () => {
    if (!loanToClose) return;
    setClosing(true);
    try {
      await onConfirmCloseLoan(loanToClose.id);
      setLoanToClose(null);
    } finally {
      setClosing(false);
    }
  };

  return (
    <div className="space-y-5">
      {!embedded ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">Lends</h2>
            <p className="mt-1 text-sm text-slate-500">
              {loans.length} total lends · Search, filter by interest method, and inspect individual ledgers
            </p>
          </div>
          <button
            type="button"
            onClick={onAddLoan}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 sm:hidden whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add lend
          </button>
        </div>
      ) : null}

      <section className="rounded-xl border border-slate-200 bg-white">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <label htmlFor="loans-search" className="sr-only">
              Search lends
            </label>
            <input
              id="loans-search"
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search lend ID, borrower, or notes..."
              className="min-h-[40px] w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="loans-status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="loans-status-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as LoanStatus | 'all');
                setPage(1);
              }}
              className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="overdue">Overdue</option>
              <option value="closed">Closed</option>
            </select>

            <label htmlFor="loans-interest-filter" className="sr-only">
              Filter by interest type
            </label>
            <select
              id="loans-interest-filter"
              value={interestFilter}
              onChange={(e) => {
                setInterestFilter(e.target.value as InterestType | 'all');
                setPage(1);
              }}
              className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All interest methods</option>
              <option value="simple">Simple interest</option>
              <option value="reducing_balance">Reducing balance</option>
              <option value="compound">Compound interest</option>
            </select>
          </div>
        </div>

        {/* Table or Empty */}
        {pagination.items.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="No lends match your filters"
            description="Adjust your search query or status filters, or register a new lend."
            actionLabel={search || statusFilter !== 'all' || interestFilter !== 'all' ? 'Clear filters' : 'Add lend'}
            onAction={() => {
              if (search || statusFilter !== 'all' || interestFilter !== 'all') {
                setSearch('');
                setStatusFilter('all');
                setInterestFilter('all');
                setPage(1);
              } else {
                onAddLoan();
              }
            }}
          />
        ) : (
          <LoanTable
            loans={pagination.items}
            currency={currency}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
            onViewLoan={onViewLoan}
            onEditLoan={onEditLoan}
            onCloseLoan={setLoanToClose}
          />
        )}

        {/* Pagination */}
        {filteredLoans.length > 0 ? (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-sm text-slate-600 sm:flex-row">
            <span className="tabular-nums">
              Showing {pagination.startIndex}–{pagination.endIndex} of {filteredLoans.length} lends
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Previous
              </button>
              <span className="px-2 font-mono text-xs tabular-nums">
                {pagination.page} / {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}
      </section>

      <ConfirmDialog
        isOpen={Boolean(loanToClose)}
        onClose={() => setLoanToClose(null)}
        onConfirm={handleCloseConfirm}
        title={loanToClose ? `Close lend ${loanToClose.id}?` : 'Close lend?'}
        description={
          loanToClose
            ? `This marks ${loanToClose.borrowerName}'s lend as closed. Outstanding principal currently stands at ${loanToClose.outstandingPrincipal}.`
            : ''
        }
        confirmLabel="Close lend"
        destructive
        isBusy={closing}
      />
    </div>
  );
}

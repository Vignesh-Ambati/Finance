import { useMemo, useState } from 'react';
import { Eye, Pencil, Plus, Search, Users } from 'lucide-react';
import type { Borrower, CreateBorrowerPayload, CurrencyCode, Loan } from '../types';
import { formatCurrency } from '../utils/formatters';
import { BorrowerDetailModal } from '../components/borrowers/BorrowerDetailModal';
import { BorrowerFormModal } from '../components/borrowers/BorrowerFormModal';
import { EmptyState } from '../components/common/EmptyState';

interface BorrowersPageProps {
  borrowers: Borrower[];
  loans: Loan[];
  currency: CurrencyCode;
  embedded?: boolean;
  onSaveBorrower: (payload: CreateBorrowerPayload, borrowerId?: string) => Promise<void>;
  onViewLoan: (loanId: string) => void;
}

export function BorrowersPage({
  borrowers,
  loans,
  currency,
  embedded = false,
  onSaveBorrower,
  onViewLoan,
}: BorrowersPageProps) {
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingBorrower, setEditingBorrower] = useState<Borrower | null>(null);
  const [viewingBorrower, setViewingBorrower] = useState<Borrower | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return borrowers;
    return borrowers.filter(
      (b) =>
        b.fullName.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        (b.address ?? '').toLowerCase().includes(q)
    );
  }, [borrowers, search]);

  const openAdd = () => {
    setEditingBorrower(null);
    setFormOpen(true);
  };

  const openEdit = (borrower: Borrower) => {
    setEditingBorrower(borrower);
    setFormOpen(true);
  };

  return (
    <div className="space-y-5">
      {!embedded ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">Borrowers</h2>
            <p className="mt-1 text-sm text-slate-500">
              {borrowers.length} borrower profiles · Active lend counts and outstanding balances
            </p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add borrower
          </button>
        </div>
      ) : null}

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <label htmlFor="borrowers-search" className="sr-only">
              Search borrowers
            </label>
            <input
              id="borrowers-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, email..."
              className="min-h-[40px] w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
          {embedded ? (
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add borrower
            </button>
          ) : null}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No borrowers found"
            description="Try a different search or add a new borrower profile."
            actionLabel={search ? 'Clear search' : 'Add borrower'}
            onAction={() => (search ? setSearch('') : openAdd())}
          />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="px-4 py-3">Borrower</th>
                    <th className="px-4 py-3">Phone</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3 text-right">Active lends</th>
                    <th className="px-4 py-3 text-right">Outstanding balance</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setViewingBorrower(b)}
                          className="text-left font-medium text-slate-900 hover:text-blue-600"
                        >
                          {b.fullName}
                        </button>
                        {b.notes ? <p className="mt-0.5 max-w-xs truncate text-xs text-slate-500">{b.notes}</p> : null}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700 whitespace-nowrap">{b.phone}</td>
                      <td className="px-4 py-3 text-sm text-slate-600 whitespace-nowrap">{b.email}</td>
                      <td className="px-4 py-3 text-right font-mono text-slate-900 tabular-nums">{b.activeLoanCount}</td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatCurrency(b.outstandingBalance, currency)}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingBorrower(b)}
                            aria-label={`View borrower ${b.fullName}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-blue-600"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(b)}
                            aria-label={`Edit borrower ${b.fullName}`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-slate-100 md:hidden">
              {filtered.map((b) => (
                <div key={b.id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setViewingBorrower(b)}
                        className="text-left text-base font-semibold text-slate-900"
                      >
                        {b.fullName}
                      </button>
                      <p className="font-mono text-xs text-slate-500">{b.phone}</p>
                      <p className="truncate text-xs text-slate-500">{b.email}</p>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <p className="text-sm font-semibold text-slate-900">
                        {formatCurrency(b.outstandingBalance, currency)}
                      </p>
                      <p className="text-xs text-slate-500">{b.activeLoanCount} active</p>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setViewingBorrower(b)}
                      className="min-h-[40px] flex-1 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white"
                    >
                      View profile
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(b)}
                      className="min-h-[40px] rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <BorrowerFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        editingBorrower={editingBorrower}
        onSubmit={onSaveBorrower}
      />

      <BorrowerDetailModal
        borrower={viewingBorrower}
        loans={loans}
        currency={currency}
        onClose={() => setViewingBorrower(null)}
        onEdit={openEdit}
        onViewLoan={onViewLoan}
      />
    </div>
  );
}

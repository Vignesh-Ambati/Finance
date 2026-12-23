import { useMemo, useState, type FormEvent } from 'react';
import { Landmark, Plus, Search } from 'lucide-react';
import type {
  BorrowedLoan,
  CreateBorrowedLoanPayload,
  CurrencyCode,
  InterestType,
  LoanStatus,
} from '../types';
import {
  formatCurrency,
  formatDate,
  labelInterestType,
  labelLoanCategory,
} from '../utils/formatters';
import { EmptyState } from '../components/common/EmptyState';
import { Modal } from '../components/common/Modal';
import { LoanStatusText } from '../components/common/StatusText';

interface BorrowedLoansPageProps {
  borrowedLoans: BorrowedLoan[];
  currency: CurrencyCode;
  onAddBorrowedLoan: (payload: CreateBorrowedLoanPayload) => Promise<void>;
  onRecordEmi: (id: string, principalPaid: number) => Promise<void>;
}

export function BorrowedLoansPage({
  borrowedLoans,
  currency,
  onAddBorrowedLoan,
  onRecordEmi,
}: BorrowedLoansPageProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<LoanStatus | 'all'>('all');
  const [addOpen, setAddOpen] = useState(false);
  const [emiLoan, setEmiLoan] = useState<BorrowedLoan | null>(null);
  const [emiPrincipal, setEmiPrincipal] = useState('');
  const [emiError, setEmiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Add form fields
  const [lenderName, setLenderName] = useState('');
  const [loanCategory, setLoanCategory] = useState<BorrowedLoan['loanCategory']>('personal');
  const [principal, setPrincipal] = useState('');
  const [outstandingPrincipal, setOutstandingPrincipal] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [interestType, setInterestType] = useState<InterestType>('reducing_balance');
  const [emiAmount, setEmiAmount] = useState('');
  const [startDate, setStartDate] = useState('2026-12-22');
  const [nextDueDate, setNextDueDate] = useState('2027-01-22');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return borrowedLoans.filter((loan) => {
      if (statusFilter !== 'all' && loan.status !== statusFilter) return false;
      if (!q) return true;
      return (
        loan.id.toLowerCase().includes(q) ||
        loan.lenderName.toLowerCase().includes(q) ||
        labelLoanCategory(loan.loanCategory).toLowerCase().includes(q) ||
        (loan.notes ?? '').toLowerCase().includes(q)
      );
    });
  }, [borrowedLoans, search, statusFilter]);

  const summary = useMemo(() => {
    const active = borrowedLoans.filter((l) => l.status !== 'closed');
    return {
      totalOriginal: borrowedLoans.reduce((s, l) => s + l.principal, 0),
      totalOutstanding: active.reduce((s, l) => s + l.outstandingPrincipal, 0),
      monthlyEmi: active.reduce((s, l) => s + l.emiAmount, 0),
      activeCount: active.length,
    };
  }, [borrowedLoans]);

  const handleAddSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const p = Number(principal);
    const out = outstandingPrincipal.trim() ? Number(outstandingPrincipal) : p;
    const rate = Number(interestRate);
    const emi = Number(emiAmount) || 0;
    if (!lenderName.trim()) {
      setFormError('Enter the lender or bank name.');
      return;
    }
    if (!Number.isFinite(p) || p <= 0) {
      setFormError('Enter a valid loan amount greater than zero.');
      return;
    }
    if (!Number.isFinite(out) || out < 0 || out > p) {
      setFormError('Remaining principal must be between 0 and the original loan amount.');
      return;
    }
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
      setFormError('Enter an annual interest rate between 0 and 100.');
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      await onAddBorrowedLoan({
        lenderName: lenderName.trim(),
        loanCategory,
        principal: p,
        outstandingPrincipal: out,
        interestRate: rate,
        interestType,
        emiAmount: emi,
        startDate,
        nextDueDate,
        notes: notes.trim(),
      });
      setAddOpen(false);
      setLenderName('');
      setPrincipal('');
      setOutstandingPrincipal('');
      setInterestRate('');
      setEmiAmount('');
      setNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmiSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!emiLoan) return;
    const amount = Number(emiPrincipal);
    if (!Number.isFinite(amount) || amount <= 0 || amount > emiLoan.outstandingPrincipal) {
      setEmiError(`Enter a principal amount between 1 and ${formatCurrency(emiLoan.outstandingPrincipal, currency)}.`);
      return;
    }
    setEmiError(null);
    setSubmitting(true);
    try {
      await onRecordEmi(emiLoan.id, amount);
      setEmiLoan(null);
      setEmiPrincipal('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">My Loans</h2>
          <p className="mt-1 text-sm text-slate-500">
            Track money you borrowed, remaining balances, and monthly EMI commitments
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setFormError(null);
            setAddOpen(true);
          }}
          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add loan
        </button>
      </div>

      {/* Summary Strip */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 sm:px-5 sm:py-4">
          <p className="text-xs font-medium text-slate-500 sm:text-sm">Total borrowed</p>
          <p className="mt-1.5 font-mono text-lg font-semibold text-slate-900 tabular-nums sm:text-2xl">
            {formatCurrency(summary.totalOriginal, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500">{borrowedLoans.length} total accounts</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 sm:px-5 sm:py-4">
          <p className="text-xs font-medium text-slate-500 sm:text-sm">Remaining principal</p>
          <p className="mt-1.5 font-mono text-lg font-semibold text-slate-900 tabular-nums sm:text-2xl">
            {formatCurrency(summary.totalOutstanding, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Current liabilities</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 sm:px-5 sm:py-4">
          <p className="text-xs font-medium text-slate-500 sm:text-sm">Monthly EMI</p>
          <p className="mt-1.5 font-mono text-lg font-semibold text-blue-700 tabular-nums sm:text-2xl">
            {formatCurrency(summary.monthlyEmi, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Across active loans</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 sm:px-5 sm:py-4">
          <p className="text-xs font-medium text-slate-500 sm:text-sm">Active loans</p>
          <p className="mt-1.5 font-mono text-lg font-semibold text-slate-900 tabular-nums sm:text-2xl">
            {summary.activeCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {borrowedLoans.length - summary.activeCount} closed
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <label htmlFor="borrowed-loans-search" className="sr-only">
              Search loans
            </label>
            <input
              id="borrowed-loans-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search lender, category, or ID..."
              className="min-h-[40px] w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <label htmlFor="borrowed-loans-status" className="sr-only">
            Filter by status
          </label>
          <select
            id="borrowed-loans-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as LoanStatus | 'all')}
            className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Landmark}
            title="No loans found"
            description="Add a home, vehicle, personal, or business loan to monitor balances and EMIs."
            actionLabel="Add loan"
            onAction={() => setAddOpen(true)}
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="px-4 py-3">Lender</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3 text-right">Principal</th>
                    <th className="px-4 py-3 text-right">Rate</th>
                    <th className="px-4 py-3 text-right">EMI</th>
                    <th className="px-4 py-3">Next due</th>
                    <th className="px-4 py-3 text-right">Remaining</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((loan) => (
                    <tr key={loan.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{loan.lenderName}</p>
                        <p className="font-mono text-xs text-slate-500">{loan.id}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                        <p>{labelLoanCategory(loan.loanCategory)}</p>
                        <p className="text-slate-400">{labelInterestType(loan.interestType)}</p>
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-900 tabular-nums whitespace-nowrap">
                        {formatCurrency(loan.principal, currency)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        {loan.interestRate.toFixed(2)}%
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-900 tabular-nums whitespace-nowrap">
                        {loan.emiAmount > 0 ? formatCurrency(loan.emiAmount, currency) : '—'}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700 whitespace-nowrap">
                        {loan.status === 'closed' ? '—' : formatDate(loan.nextDueDate)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatCurrency(loan.outstandingPrincipal, currency)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <LoanStatusText status={loan.status} />
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {loan.status !== 'closed' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setEmiLoan(loan);
                              setEmiPrincipal('');
                              setEmiError(null);
                            }}
                            className="min-h-[34px] rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                          >
                            Log EMI
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">Settled</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-100 md:hidden">
              {filtered.map((loan) => (
                <div key={loan.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">{loan.lenderName}</p>
                      <p className="text-xs text-slate-500">
                        {labelLoanCategory(loan.loanCategory)} · {loan.interestRate.toFixed(2)}% p.a.
                      </p>
                    </div>
                    <LoanStatusText status={loan.status} />
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-slate-500">Remaining</p>
                      <p className="font-mono font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(loan.outstandingPrincipal, currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Monthly EMI</p>
                      <p className="font-mono font-medium text-blue-700 tabular-nums">
                        {loan.emiAmount > 0 ? formatCurrency(loan.emiAmount, currency) : '—'}
                      </p>
                    </div>
                  </div>
                  {loan.status !== 'closed' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setEmiLoan(loan);
                        setEmiPrincipal('');
                        setEmiError(null);
                      }}
                      className="min-h-[40px] w-full rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white"
                    >
                      Log EMI payment
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Add Borrowed Loan Modal */}
      <Modal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add loan"
        subtitle="Record a loan account you owe to a bank, institution, or individual."
        maxWidth="lg"
      >
        <form onSubmit={handleAddSubmit} noValidate className="space-y-4">
          {formError ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {formError}
            </p>
          ) : null}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bl-lender" className="block text-sm font-medium text-slate-700">
                Lender name
              </label>
              <input
                id="bl-lender"
                type="text"
                value={lenderName}
                onChange={(e) => setLenderName(e.target.value)}
                placeholder="e.g. HDFC Bank"
                className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="bl-category" className="block text-sm font-medium text-slate-700">
                Loan category
              </label>
              <select
                id="bl-category"
                value={loanCategory}
                onChange={(e) => setLoanCategory(e.target.value as BorrowedLoan['loanCategory'])}
                className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="home">Home Loan</option>
                <option value="vehicle">Vehicle Loan</option>
                <option value="personal">Personal Loan</option>
                <option value="education">Education Loan</option>
                <option value="business">Business Loan</option>
                <option value="credit">Credit Line</option>
              </select>
            </div>
            <div>
              <label htmlFor="bl-principal" className="block text-sm font-medium text-slate-700">
                Original principal
              </label>
              <input
                id="bl-principal"
                type="number"
                min="1"
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
                placeholder="500000"
                className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm tabular-nums focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="bl-remaining" className="block text-sm font-medium text-slate-700">
                Remaining principal
              </label>
              <input
                id="bl-remaining"
                type="number"
                min="0"
                value={outstandingPrincipal}
                onChange={(e) => setOutstandingPrincipal(e.target.value)}
                placeholder="Defaults to original"
                className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm tabular-nums focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="bl-rate" className="block text-sm font-medium text-slate-700">
                Annual interest rate (%)
              </label>
              <input
                id="bl-rate"
                type="number"
                min="0"
                max="100"
                step="0.05"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
                placeholder="9.25"
                className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm tabular-nums focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="bl-type" className="block text-sm font-medium text-slate-700">
                Interest method
              </label>
              <select
                id="bl-type"
                value={interestType}
                onChange={(e) => setInterestType(e.target.value as InterestType)}
                className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="reducing_balance">Reducing balance</option>
                <option value="simple">Simple interest</option>
                <option value="compound">Compound interest</option>
              </select>
            </div>
            <div>
              <label htmlFor="bl-emi" className="block text-sm font-medium text-slate-700">
                Monthly EMI
              </label>
              <input
                id="bl-emi"
                type="number"
                min="0"
                value={emiAmount}
                onChange={(e) => setEmiAmount(e.target.value)}
                placeholder="15000"
                className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm tabular-nums focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="bl-due" className="block text-sm font-medium text-slate-700">
                Next due date
              </label>
              <input
                id="bl-due"
                type="date"
                value={nextDueDate}
                onChange={(e) => setNextDueDate(e.target.value)}
                className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="bl-start" className="block text-sm font-medium text-slate-700">
                Start date
              </label>
              <input
                id="bl-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="bl-notes" className="block text-sm font-medium text-slate-700">
                Notes (optional)
              </label>
              <textarea
                id="bl-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[42px] rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save loan'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Log EMI Payment Modal */}
      <Modal
        isOpen={Boolean(emiLoan)}
        onClose={() => setEmiLoan(null)}
        title={emiLoan ? `Log EMI — ${emiLoan.lenderName}` : 'Log EMI'}
        subtitle={
          emiLoan
            ? `Remaining principal: ${formatCurrency(emiLoan.outstandingPrincipal, currency)}`
            : undefined
        }
        maxWidth="sm"
      >
        <form onSubmit={handleEmiSubmit} noValidate className="space-y-4">
          {emiError ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {emiError}
            </p>
          ) : null}
          <div>
            <label htmlFor="emi-principal-paid" className="block text-sm font-medium text-slate-700">
              Principal portion paid
            </label>
            <input
              id="emi-principal-paid"
              type="number"
              min="1"
              value={emiPrincipal}
              onChange={(e) => setEmiPrincipal(e.target.value)}
              placeholder={emiLoan ? String(Math.min(emiLoan.emiAmount || 10000, emiLoan.outstandingPrincipal)) : '10000'}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm tabular-nums focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setEmiLoan(null)}
              className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[42px] rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting ? 'Updating...' : 'Record payment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

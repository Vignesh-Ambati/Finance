import { useMemo, useState, type FormEvent } from 'react';
import { CreditCard, Plus, Search, Trash2 } from 'lucide-react';
import type { CreateSpendPayload, CurrencyCode, Spend, SpendCategory } from '../types';
import {
  formatCurrency,
  formatDate,
  labelSpendCategory,
  labelSpendPaymentMethod,
} from '../utils/formatters';
import { EmptyState } from '../components/common/EmptyState';
import { Modal } from '../components/common/Modal';

interface SpendsPageProps {
  spends: Spend[];
  monthlyBudget: number;
  currency: CurrencyCode;
  onAddSpend: (payload: CreateSpendPayload) => Promise<void>;
  onDeleteSpend: (id: string) => Promise<void>;
}

const CATEGORIES: SpendCategory[] = [
  'housing',
  'groceries',
  'utilities',
  'transport',
  'dining',
  'healthcare',
  'subscriptions',
  'shopping',
  'other',
];

export function SpendsPage({
  spends,
  monthlyBudget,
  currency,
  onAddSpend,
  onDeleteSpend,
}: SpendsPageProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<SpendCategory | 'all'>('all');
  const [addOpen, setAddOpen] = useState(false);

  // Add form state
  const [date, setDate] = useState('2026-12-22');
  const [merchant, setMerchant] = useState('');
  const [category, setCategory] = useState<SpendCategory>('groceries');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<Spend['paymentMethod']>('upi');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...spends]
      .filter((item) => {
        if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
        if (!q) return true;
        return (
          item.merchant.toLowerCase().includes(q) ||
          labelSpendCategory(item.category).toLowerCase().includes(q) ||
          (item.notes ?? '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [spends, search, categoryFilter]);

  const decemberSpends = useMemo(
    () => spends.filter((s) => s.date.startsWith('2026-12')),
    [spends]
  );

  const decemberTotal = useMemo(
    () => decemberSpends.reduce((sum, s) => sum + s.amount, 0),
    [decemberSpends]
  );

  const budgetRemaining = monthlyBudget - decemberTotal;
  const utilization = monthlyBudget > 0 ? Math.min(100, Math.round((decemberTotal / monthlyBudget) * 100)) : 0;

  const categoryTotals = useMemo(() => {
    const map = new Map<SpendCategory, number>();
    for (const s of decemberSpends) {
      map.set(s.category, (map.get(s.category) ?? 0) + s.amount);
    }
    return Array.from(map.entries())
      .map(([cat, total]) => ({ category: cat, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [decemberSpends]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!merchant.trim()) {
      setError('Enter a merchant or expense description.');
      return;
    }
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError('Enter an amount greater than zero.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onAddSpend({
        date,
        merchant: merchant.trim(),
        category,
        amount: numeric,
        paymentMethod,
        notes: notes.trim(),
      });
      setAddOpen(false);
      setMerchant('');
      setAmount('');
      setNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">Spends</h2>
          <p className="mt-1 text-sm text-slate-500">
            Track daily expenses, payment channels, and monthly spending limits
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setAddOpen(true);
          }}
          className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add expense
        </button>
      </div>

      {/* Budget & Breakdown */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <p className="text-sm font-medium text-slate-500">December 2026 spend</p>
          <p className="mt-2 font-mono text-3xl font-semibold text-slate-900 tabular-nums">
            {formatCurrency(decemberTotal, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            Budget: {formatCurrency(monthlyBudget, currency)} · {utilization}% used
          </p>
          <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
            <div
              className={`h-full rounded-full ${
                budgetRemaining < 0 ? 'bg-red-600' : utilization >= 80 ? 'bg-amber-600' : 'bg-blue-600'
              }`}
              style={{ width: `${utilization}%` }}
            />
          </div>
          <p
            className={`mt-3 text-xs font-medium tabular-nums ${
              budgetRemaining < 0 ? 'text-red-700' : 'text-emerald-700'
            }`}
          >
            {budgetRemaining < 0
              ? `${formatCurrency(Math.abs(budgetRemaining), currency)} over monthly budget`
              : `${formatCurrency(budgetRemaining, currency)} remaining this month`}
          </p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 xl:col-span-2">
          <h3 className="font-display text-base font-semibold text-slate-900">Top spending categories</h3>
          <p className="mt-0.5 text-xs text-slate-500">December 2026 distribution</p>
          <div className="mt-4 space-y-3.5">
            {categoryTotals.map((row) => {
              const pct = decemberTotal > 0 ? Math.round((row.total / decemberTotal) * 100) : 0;
              return (
                <div key={row.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-800">{labelSpendCategory(row.category)}</span>
                    <span className="font-mono text-xs text-slate-700 tabular-nums">
                      {formatCurrency(row.total, currency)} · {pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-slate-800" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Expense Ledger */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <label htmlFor="spends-search" className="sr-only">
              Search expenses
            </label>
            <input
              id="spends-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search merchant, category, or notes..."
              className="min-h-[40px] w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <label htmlFor="spends-category-filter" className="sr-only">
            Filter by category
          </label>
          <select
            id="spends-category-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as SpendCategory | 'all')}
            className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {labelSpendCategory(cat)}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="No expenses found"
            description="Record an expense or adjust your category filter."
            actionLabel="Add expense"
            onAction={() => setAddOpen(true)}
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Merchant</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Payment method</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                        {formatDate(item.date)}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{item.merchant}</p>
                        {item.notes ? <p className="text-xs text-slate-500">{item.notes}</p> : null}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                        {labelSpendCategory(item.category)}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">
                        {labelSpendPaymentMethod(item.paymentMethod)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatCurrency(item.amount, currency)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteSpend(item.id)}
                          aria-label={`Delete expense ${item.merchant}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-100 md:hidden">
              {filtered.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{item.merchant}</p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {labelSpendCategory(item.category)} · {formatDate(item.date)} ·{' '}
                      {labelSpendPaymentMethod(item.paymentMethod)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(item.amount, currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteSpend(item.id)}
                      aria-label={`Delete expense ${item.merchant}`}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      <Modal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add expense"
        subtitle="Log an expense to update your monthly spend summary."
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {error ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {error}
            </p>
          ) : null}
          <div>
            <label htmlFor="spend-merchant" className="block text-sm font-medium text-slate-700">
              Merchant or description
            </label>
            <input
              id="spend-merchant"
              type="text"
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
              placeholder="e.g. Grocery Store"
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="spend-amount" className="block text-sm font-medium text-slate-700">
                Amount
              </label>
              <input
                id="spend-amount"
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="2500"
                className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm tabular-nums focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="spend-date" className="block text-sm font-medium text-slate-700">
                Date
              </label>
              <input
                id="spend-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="spend-category" className="block text-sm font-medium text-slate-700">
                Category
              </label>
              <select
                id="spend-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SpendCategory)}
                className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {labelSpendCategory(cat)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="spend-method" className="block text-sm font-medium text-slate-700">
                Payment method
              </label>
              <select
                id="spend-method"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as Spend['paymentMethod'])}
                className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                <option value="upi">UPI</option>
                <option value="credit_card">Credit Card</option>
                <option value="debit_card">Debit Card</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="cash">Cash</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="spend-notes" className="block text-sm font-medium text-slate-700">
              Notes (optional)
            </label>
            <textarea
              id="spend-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[42px] rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save expense'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

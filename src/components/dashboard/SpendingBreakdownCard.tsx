import { ArrowRight } from 'lucide-react';
import type { CurrencyCode, Spend, SpendCategory } from '../../types';
import { formatCurrency, labelSpendCategory } from '../../utils/formatters';

interface SpendingBreakdownCardProps {
  spends: Spend[];
  monthlyBudget: number;
  currency: CurrencyCode;
  onViewAll: () => void;
}

const BAR_COLORS = [
  'bg-blue-600',
  'bg-indigo-500',
  'bg-sky-500',
  'bg-emerald-500',
  'bg-slate-400',
];

export function SpendingBreakdownCard({
  spends,
  monthlyBudget,
  currency,
  onViewAll,
}: SpendingBreakdownCardProps) {
  const decemberSpends = spends.filter((s) => s.date.startsWith('2026-12'));
  const total = decemberSpends.reduce((sum, s) => sum + s.amount, 0);

  const byCategory = new Map<SpendCategory, number>();
  for (const item of decemberSpends) {
    byCategory.set(item.category, (byCategory.get(item.category) ?? 0) + item.amount);
  }

  const rows = Array.from(byCategory.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  const budgetUsed = monthlyBudget > 0 ? Math.min(100, Math.round((total / monthlyBudget) * 100)) : 0;

  return (
    <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900">Where you spend</h3>
          <p className="mt-0.5 text-sm text-slate-500">Top categories · December 2026</p>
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

      {/* Stacked proportion bar */}
      <div className="mt-5">
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
          {rows.map((row, idx) => {
            const widthPct = total > 0 ? (row.amount / total) * 100 : 0;
            return (
              <div
                key={row.category}
                className={`h-full first:rounded-l-full last:rounded-r-full ${BAR_COLORS[idx % BAR_COLORS.length]}`}
                style={{ width: `${widthPct}%` }}
              />
            );
          })}
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500 tabular-nums">
          <span>{formatCurrency(total, currency)} spent this month</span>
          <span>{budgetUsed}% of {formatCurrency(monthlyBudget, currency)} budget</span>
        </div>
      </div>

      <div className="mt-5 space-y-3.5">
        {rows.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">No expenses logged this month.</p>
        ) : (
          rows.map((row, idx) => {
            const pct = total > 0 ? Math.round((row.amount / total) * 100) : 0;
            return (
              <div key={row.category} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="flex items-center gap-2 font-medium text-slate-800">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-sm ${BAR_COLORS[idx % BAR_COLORS.length]}`}
                      aria-hidden="true"
                    />
                    {labelSpendCategory(row.category)}
                  </span>
                  <span className="font-mono text-xs text-slate-700 tabular-nums">
                    {formatCurrency(row.amount, currency)}
                    <span className="ml-1.5 text-slate-400">({pct}%)</span>
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                  <div
                    className={`h-full rounded-full ${BAR_COLORS[idx % BAR_COLORS.length]}`}
                    style={{ width: `${pct}%` }}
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

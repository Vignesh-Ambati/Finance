import { useMemo, useState } from 'react';
import { ArrowRight, CreditCard, HandCoins, Landmark } from 'lucide-react';
import type {
  BorrowedLoan,
  CurrencyCode,
  DateRangeFilter,
  Loan,
  Repayment,
  Spend,
} from '../types';
import {
  aggregateDashboardSummary,
  buildMonthlyCollectionsSeries,
  filterLoansByDateRange,
  filterRepaymentsByDateRange,
} from '../utils/financeSelectors';
import { formatCurrency } from '../utils/formatters';
import { LoanPayoffCard } from '../components/dashboard/LoanPayoffCard';
import { MonthlyCollectionsChart } from '../components/dashboard/MonthlyCollectionsChart';
import { OverdueAlerts } from '../components/dashboard/OverdueAlerts';
import { RecentActivity } from '../components/dashboard/RecentActivity';
import { SpendingBreakdownCard } from '../components/dashboard/SpendingBreakdownCard';
import { StatusDistributionChart } from '../components/dashboard/StatusDistributionChart';
import { UpcomingList } from '../components/dashboard/UpcomingList';

interface DashboardPageProps {
  loans: Loan[];
  borrowedLoans: BorrowedLoan[];
  spends: Spend[];
  monthlyBudget: number;
  repayments: Repayment[];
  currency: CurrencyCode;
  onAddLoan: () => void;
  onViewLoan: (loanId: string) => void;
  onRecordRepayment: (loanId?: string) => void;
  onNavigateLoans: () => void;
  onNavigateBorrowedLoans: () => void;
  onNavigateSpends: () => void;
  onNavigateRepayments: () => void;
}

const DATE_RANGES: Array<{ value: DateRangeFilter; label: string }> = [
  { value: 'all', label: 'All time' },
  { value: '2026', label: 'Year 2026' },
  { value: '90d', label: 'Last 90 days' },
  { value: '30d', label: 'Last 30 days' },
];

export function DashboardPage({
  loans,
  borrowedLoans,
  spends,
  monthlyBudget,
  repayments,
  currency,
  onViewLoan,
  onRecordRepayment,
  onNavigateLoans,
  onNavigateBorrowedLoans,
  onNavigateSpends,
  onNavigateRepayments,
}: DashboardPageProps) {
  const [dateRange, setDateRange] = useState<DateRangeFilter>('all');

  const scopedLoans = useMemo(() => filterLoansByDateRange(loans, dateRange), [loans, dateRange]);
  const scopedRepayments = useMemo(
    () => filterRepaymentsByDateRange(repayments, dateRange),
    [repayments, dateRange]
  );

  const summary = useMemo(
    () => aggregateDashboardSummary(scopedLoans, scopedRepayments, 'all'),
    [scopedLoans, scopedRepayments]
  );

  const monthlySeries = useMemo(() => buildMonthlyCollectionsSeries(repayments), [repayments]);

  // Lends repayment progress
  const lendsProgressPct =
    summary.totalLent > 0
      ? Math.min(100, Math.round((summary.totalPrincipalRepaid / summary.totalLent) * 100))
      : 0;

  // Borrowed loans payoff progress
  const activeBorrowed = borrowedLoans.filter((l) => l.status !== 'closed');
  const totalBorrowedPrincipal = borrowedLoans.reduce((sum, l) => sum + l.principal, 0);
  const totalBorrowedRemaining = activeBorrowed.reduce((sum, l) => sum + l.outstandingPrincipal, 0);
  const totalBorrowedPaid = Math.max(0, totalBorrowedPrincipal - totalBorrowedRemaining);
  const loansPaidPct =
    totalBorrowedPrincipal > 0
      ? Math.min(100, Math.round((totalBorrowedPaid / totalBorrowedPrincipal) * 100))
      : 0;
  const monthlyEmiTotal = activeBorrowed.reduce((sum, l) => sum + l.emiAmount, 0);

  // Spends budget progress
  const decemberSpendTotal = spends
    .filter((s) => s.date.startsWith('2026-12'))
    .reduce((sum, s) => sum + s.amount, 0);
  const budgetPct = monthlyBudget > 0 ? Math.min(100, Math.round((decemberSpendTotal / monthlyBudget) * 100)) : 0;
  const budgetRemaining = monthlyBudget - decemberSpendTotal;

  return (
    <div className="space-y-6">
      {/* Clean Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">Financial overview</h2>
          <p className="mt-1 text-sm text-slate-500">
            Your money at a glance across lends, loans, and monthly spends
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="dashboard-date-filter">
            Date range
          </label>
          <select
            id="dashboard-date-filter"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as DateRangeFilter)}
            className="min-h-[40px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            {DATE_RANGES.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Three Visual Pillar Cards */}
      <section aria-label="Accounts overview" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Lends */}
        <button
          type="button"
          onClick={onNavigateLoans}
          className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-emerald-300"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-900">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <HandCoins className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block leading-tight">Lends</span>
                  <span className="block text-xs font-normal text-slate-500">Owed to you</span>
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-700" aria-hidden="true" />
            </div>

            <p className="mt-4 font-mono text-2xl font-semibold text-slate-900 tabular-nums sm:text-[26px]">
              {formatCurrency(summary.totalOutstandingPrincipal, currency)}
            </p>
          </div>

          <div className="mt-4 space-y-2">
            <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-50" aria-hidden="true">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all"
                style={{ width: `${lendsProgressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
              <span>{lendsProgressPct}% repaid so far</span>
              <span className="font-medium text-emerald-700">
                {formatCurrency(summary.totalInterestCollected, currency)} earned
              </span>
            </div>
          </div>
        </button>

        {/* Loans */}
        <button
          type="button"
          onClick={onNavigateBorrowedLoans}
          className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-400"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-900">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                  <Landmark className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block leading-tight">Loans</span>
                  <span className="block text-xs font-normal text-slate-500">Money you owe</span>
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-900" aria-hidden="true" />
            </div>

            <p className="mt-4 font-mono text-2xl font-semibold text-slate-900 tabular-nums sm:text-[26px]">
              {formatCurrency(totalBorrowedRemaining, currency)}
            </p>
          </div>

          <div className="mt-4 space-y-2">
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
              <div
                className="h-full rounded-full bg-slate-800 transition-all"
                style={{ width: `${loansPaidPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
              <span>{loansPaidPct}% paid off</span>
              <span>{formatCurrency(monthlyEmiTotal, currency)} / mo EMI</span>
            </div>
          </div>
        </button>

        {/* Spends */}
        <button
          type="button"
          onClick={onNavigateSpends}
          className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-blue-300"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-900">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                  <CreditCard className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block leading-tight">Spends</span>
                  <span className="block text-xs font-normal text-slate-500">December 2026</span>
                </span>
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-700" aria-hidden="true" />
            </div>

            <p className="mt-4 font-mono text-2xl font-semibold text-slate-900 tabular-nums sm:text-[26px]">
              {formatCurrency(decemberSpendTotal, currency)}
            </p>
          </div>

          <div className="mt-4 space-y-2">
            <div className="h-2 w-full overflow-hidden rounded-full bg-blue-50" aria-hidden="true">
              <div
                className={`h-full rounded-full transition-all ${
                  budgetRemaining < 0 ? 'bg-red-600' : budgetPct >= 80 ? 'bg-amber-500' : 'bg-blue-600'
                }`}
                style={{ width: `${budgetPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
              <span>{budgetPct}% of budget used</span>
              <span className={budgetRemaining < 0 ? 'font-medium text-red-700' : 'text-slate-600'}>
                {budgetRemaining < 0
                  ? `${formatCurrency(Math.abs(budgetRemaining), currency)} over`
                  : `${formatCurrency(budgetRemaining, currency)} left`}
              </span>
            </div>
          </div>
        </button>
      </section>

      {/* Primary Visual Charts (Above the fold on desktop) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <MonthlyCollectionsChart data={monthlySeries} currency={currency} />
        </div>
        <StatusDistributionChart loans={scopedLoans} currency={currency} />
      </div>

      {/* Visual Spending & Loan Payoff Insights */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <SpendingBreakdownCard
          spends={spends}
          monthlyBudget={monthlyBudget}
          currency={currency}
          onViewAll={onNavigateSpends}
        />
        <LoanPayoffCard
          borrowedLoans={borrowedLoans}
          currency={currency}
          onViewAll={onNavigateBorrowedLoans}
        />
      </div>

      {/* Overdue Payment Follow-Ups (actionable only when needed) */}
      <OverdueAlerts
        loans={scopedLoans}
        currency={currency}
        onViewLoan={onViewLoan}
        onRecordRepayment={(loanId) => onRecordRepayment(loanId)}
      />

      {/* Clean Activity Lists with Monogram Avatars */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <UpcomingList
          loans={scopedLoans}
          currency={currency}
          onViewLoan={onViewLoan}
          onRecordRepayment={(loanId) => onRecordRepayment(loanId)}
          onViewAll={onNavigateLoans}
        />
        <RecentActivity
          repayments={scopedRepayments}
          currency={currency}
          onViewLoan={onViewLoan}
          onViewAll={onNavigateRepayments}
        />
      </div>
    </div>
  );
}

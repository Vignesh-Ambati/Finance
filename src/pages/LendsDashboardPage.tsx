import { useMemo } from 'react';
import { Plus } from 'lucide-react';
import type {
  Borrower,
  CreateBorrowerPayload,
  CurrencyCode,
  Loan,
  Reminder,
  ReminderChannel,
  ReminderPreferences,
  Repayment,
} from '../types';
import { aggregateDashboardSummary } from '../utils/financeSelectors';
import { formatCurrency } from '../utils/formatters';
import { BorrowersPage } from './BorrowersPage';
import { LoansPage } from './LoansPage';
import { RemindersPage } from './RemindersPage';
import { RepaymentsPage } from './RepaymentsPage';

export type LendsTab = 'accounts' | 'borrowers' | 'repayments' | 'reminders';

interface LendsDashboardPageProps {
  activeTab: LendsTab;
  onTabChange: (tab: LendsTab) => void;
  loans: Loan[];
  borrowers: Borrower[];
  repayments: Repayment[];
  reminders: Reminder[];
  reminderPreferences: ReminderPreferences;
  currency: CurrencyCode;
  onAddLoan: () => void;
  onViewLoan: (loanId: string) => void;
  onEditLoan: (loan: Loan) => void;
  onConfirmCloseLoan: (loanId: string) => Promise<void>;
  onSaveBorrower: (payload: CreateBorrowerPayload, borrowerId?: string) => Promise<void>;
  onRecordRepayment: () => void;
  onUpdateReminderPreferences: (prefs: ReminderPreferences) => Promise<void>;
  onMarkReminderSent: (id: string) => Promise<void>;
  onToggleReminderChannel: (id: string, channel: ReminderChannel) => Promise<void>;
}

export function LendsDashboardPage({
  activeTab,
  onTabChange,
  loans,
  borrowers,
  repayments,
  reminders,
  reminderPreferences,
  currency,
  onAddLoan,
  onViewLoan,
  onEditLoan,
  onConfirmCloseLoan,
  onSaveBorrower,
  onRecordRepayment,
  onUpdateReminderPreferences,
  onMarkReminderSent,
  onToggleReminderChannel,
}: LendsDashboardPageProps) {
  const summary = useMemo(
    () => aggregateDashboardSummary(loans, repayments, 'all'),
    [loans, repayments]
  );

  const overdueRemindersCount = useMemo(
    () => reminders.filter((r) => r.status === 'overdue').length,
    [reminders]
  );

  const tabs: Array<{ id: LendsTab; label: string; count?: number; isAlert?: boolean }> = [
    { id: 'accounts', label: 'All Lends', count: loans.length },
    { id: 'borrowers', label: 'Borrowers', count: borrowers.length },
    { id: 'repayments', label: 'Repayments', count: repayments.length },
    {
      id: 'reminders',
      label: 'Reminders',
      count: overdueRemindersCount > 0 ? overdueRemindersCount : undefined,
      isAlert: overdueRemindersCount > 0,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">Lends</h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage money you lent, borrowers, repayments, and payment reminders in one place
          </p>
        </div>

        {activeTab === 'accounts' ? (
          <button
            type="button"
            onClick={onAddLoan}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add lend
          </button>
        ) : null}

        {activeTab === 'repayments' ? (
          <button
            type="button"
            onClick={onRecordRepayment}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Record repayment
          </button>
        ) : null}
      </div>

      {/* Unified Lends Summary Strip */}
      <section aria-label="Lends summary" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 sm:px-5 sm:py-4">
          <p className="text-xs font-medium text-slate-500 sm:text-sm">Total lent</p>
          <p className="mt-1.5 font-mono text-lg font-semibold text-slate-900 tabular-nums sm:text-2xl">
            {formatCurrency(summary.totalLent, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">{loans.length} accounts</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 sm:px-5 sm:py-4">
          <p className="text-xs font-medium text-slate-500 sm:text-sm">Still owed to you</p>
          <p className="mt-1.5 font-mono text-lg font-semibold text-slate-900 tabular-nums sm:text-2xl">
            {formatCurrency(summary.totalOutstandingPrincipal, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">{summary.activeLoansCount} active</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 sm:px-5 sm:py-4">
          <p className="text-xs font-medium text-slate-500 sm:text-sm">Interest collected</p>
          <p className="mt-1.5 font-mono text-lg font-semibold text-emerald-700 tabular-nums sm:text-2xl">
            {formatCurrency(summary.totalInterestCollected, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">{repayments.length} payments</p>
        </div>

        <button
          type="button"
          onClick={() => onTabChange('reminders')}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-left transition-colors hover:border-slate-300 sm:px-5 sm:py-4"
        >
          <p className="text-xs font-medium text-slate-500 sm:text-sm">Overdue</p>
          <p
            className={`mt-1.5 font-mono text-lg font-semibold tabular-nums sm:text-2xl ${
              summary.overdueLoansCount > 0 ? 'text-red-700' : 'text-slate-900'
            }`}
          >
            {summary.overdueLoansCount}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {summary.overdueLoansCount > 0
              ? `${formatCurrency(summary.overdueAmount, currency)} past due`
              : 'All on schedule'}
          </p>
        </button>
      </section>

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="Lends sections"
        className="flex gap-1 overflow-x-auto border-b border-slate-200"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTabChange(tab.id)}
              className={`border-b-2 px-2.5 py-3 text-[13px] font-medium transition-colors whitespace-nowrap sm:px-4 sm:text-sm ${
                active
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
              {tab.count !== undefined ? (
                <span
                  className={`ml-1 font-mono text-[11px] tabular-nums sm:ml-1.5 sm:text-xs ${
                    tab.isAlert ? 'font-semibold text-red-600' : active ? 'text-blue-600' : 'text-slate-400'
                  } ${tab.isAlert ? 'inline' : 'hidden sm:inline'}`}
                >
                  {tab.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Embedded Section Content */}
      {activeTab === 'accounts' ? (
        <LoansPage
          embedded
          loans={loans}
          currency={currency}
          onAddLoan={onAddLoan}
          onViewLoan={onViewLoan}
          onEditLoan={onEditLoan}
          onConfirmCloseLoan={onConfirmCloseLoan}
        />
      ) : null}

      {activeTab === 'borrowers' ? (
        <BorrowersPage
          embedded
          borrowers={borrowers}
          loans={loans}
          currency={currency}
          onSaveBorrower={onSaveBorrower}
          onViewLoan={onViewLoan}
        />
      ) : null}

      {activeTab === 'repayments' ? (
        <RepaymentsPage
          embedded
          repayments={repayments}
          currency={currency}
          onRecordRepayment={onRecordRepayment}
          onViewLoan={onViewLoan}
        />
      ) : null}

      {activeTab === 'reminders' ? (
        <RemindersPage
          embedded
          reminders={reminders}
          preferences={reminderPreferences}
          currency={currency}
          onUpdatePreferences={onUpdateReminderPreferences}
          onMarkSent={onMarkReminderSent}
          onToggleChannel={onToggleReminderChannel}
          onViewLoan={onViewLoan}
        />
      ) : null}
    </div>
  );
}

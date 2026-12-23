import { useState } from 'react';
import { ArrowLeft, Calendar, CheckCircle2, Mail, Pencil, Phone, Plus } from 'lucide-react';
import type {
  ActivityItem,
  Borrower,
  CurrencyCode,
  Loan,
  LoanSchedule,
  Repayment,
} from '../types';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatRate,
  labelInterestFrequency,
  labelInterestType,
  labelPaymentMethod,
  labelRepaymentFrequency,
} from '../utils/formatters';
import { EmptyState } from '../components/common/EmptyState';
import { LoanStatusText } from '../components/common/StatusText';

interface LoanDetailsPageProps {
  loan: Loan;
  borrower?: Borrower;
  repayments: Repayment[];
  schedules: LoanSchedule[];
  activities: ActivityItem[];
  currency: CurrencyCode;
  onBack: () => void;
  onEditLoan: (loan: Loan) => void;
  onRecordRepayment: (loanId: string) => void;
}

type DetailTab = 'overview' | 'history' | 'schedule' | 'activity';

export function LoanDetailsPage({
  loan,
  borrower,
  repayments,
  schedules,
  activities,
  currency,
  onBack,
  onEditLoan,
  onRecordRepayment,
}: LoanDetailsPageProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');

  const loanRepayments = repayments
    .filter((r) => r.loanId === loan.id)
    .sort((a, b) => b.repaymentDate.localeCompare(a.repaymentDate));
  const loanSchedules = schedules
    .filter((s) => s.loanId === loan.id)
    .sort((a, b) => a.installmentNumber - b.installmentNumber);
  const loanActivities = activities
    .filter((a) => a.loanId === loan.id)
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  const tabs: Array<{ id: DetailTab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'history', label: `Repayment history (${loanRepayments.length})` },
    { id: 'schedule', label: `Schedule (${loanSchedules.length})` },
    { id: 'activity', label: 'Activity' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to lends
          </button>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              {loan.borrowerName}
            </h2>
            <span className="font-mono text-sm text-slate-500">{loan.id}</span>
            <LoanStatusText status={loan.status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {labelInterestType(loan.interestType)} · {formatRate(loan.interestRate)} · {labelRepaymentFrequency(loan.repaymentFrequency)} repayments
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onEditLoan(loan)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit lend
          </button>
          {loan.status !== 'closed' ? (
            <button
              type="button"
              onClick={() => onRecordRepayment(loan.id)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Record repayment
            </button>
          ) : null}
        </div>
      </div>

      {/* Key Figures Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Original principal</p>
          <p className="mt-1.5 font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {formatCurrency(loan.principal, currency)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Outstanding principal</p>
          <p className="mt-1.5 font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {formatCurrency(loan.outstandingPrincipal, currency)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Interest collected</p>
          <p className="mt-1.5 font-mono text-lg font-semibold text-emerald-700 tabular-nums">
            {formatCurrency(loan.interestCollected, currency)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total received</p>
          <p className="mt-1.5 font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {formatCurrency(loan.totalRepaymentReceived, currency)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
            P {formatCurrency(loan.principalRepaid, currency)} · I {formatCurrency(loan.interestCollected, currency)}
          </p>
        </div>
        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-4 lg:col-span-1">
          <p className="text-xs font-medium text-slate-500">Next repayment due</p>
          <p className={`mt-1.5 font-mono text-lg font-semibold tabular-nums ${loan.status === 'overdue' ? 'text-red-700' : 'text-slate-900'}`}>
            {loan.status === 'closed'
              ? 'Closed'
              : loan.nextDueAmount > 0
                ? formatCurrency(loan.nextDueAmount, currency)
                : 'Pending'}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {loan.status === 'closed' ? 'Fully settled' : formatDate(loan.nextDueDate)}
          </p>
        </div>
      </section>

      {/* Tabs Container */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div role="tablist" aria-label="Loan details tabs" className="flex gap-1 overflow-x-auto border-b border-slate-200 px-4 pt-2">
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 px-3 py-3 text-sm font-medium transition-colors whitespace-nowrap ${
                  selected
                    ? 'border-blue-600 text-blue-700'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-5 sm:p-6">
          {activeTab === 'overview' ? (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">Lend terms</h3>
                <dl className="mt-4 divide-y divide-slate-100 text-sm">
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-500">Interest method</dt>
                    <dd className="font-medium text-slate-900">{labelInterestType(loan.interestType)}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-500">Interest rate</dt>
                    <dd className="font-mono font-medium text-slate-900 tabular-nums">{formatRate(loan.interestRate)}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-500">Interest frequency</dt>
                    <dd className="font-medium text-slate-900">{labelInterestFrequency(loan.interestFrequency)}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-500">Repayment frequency</dt>
                    <dd className="font-medium text-slate-900">{labelRepaymentFrequency(loan.repaymentFrequency)}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-500">Disbursement date</dt>
                    <dd className="font-mono text-slate-900">{formatDate(loan.loanDate)}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="text-slate-500">First repayment date</dt>
                    <dd className="font-mono text-slate-900">{formatDate(loan.firstRepaymentDate)}</dd>
                  </div>
                </dl>
                {loan.notes ? (
                  <div className="mt-5">
                    <p className="text-xs font-semibold text-slate-500">Notes</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-700">{loan.notes}</p>
                  </div>
                ) : null}
              </div>

              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">Borrower details</h3>
                {borrower ? (
                  <div className="mt-4 space-y-3 text-sm">
                    <p className="text-base font-semibold text-slate-900">{borrower.fullName}</p>
                    <div className="space-y-2 text-slate-600">
                      <p className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-slate-400" aria-hidden="true" />
                        <span className="font-mono">{borrower.phone}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-slate-400" aria-hidden="true" />
                        <span>{borrower.email}</span>
                      </p>
                    </div>
                    {borrower.address ? <p className="text-slate-600">{borrower.address}</p> : null}
                    <div className="border-t border-slate-100 pt-3 text-xs text-slate-500 tabular-nums">
                      Active loans: {borrower.activeLoanCount} · Total borrower exposure:{' '}
                      {formatCurrency(borrower.outstandingBalance, currency)}
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-slate-500">Borrower profile unavailable.</p>
                )}
              </div>
            </div>
          ) : null}

          {activeTab === 'history' ? (
            loanRepayments.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="No repayments recorded yet"
                description="Record the first partial or full repayment to track principal and interest separately."
                actionLabel="Record repayment"
                onAction={() => onRecordRepayment(loan.id)}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-2.5 pr-4">Date</th>
                      <th className="py-2.5 pr-4">Reference</th>
                      <th className="py-2.5 pr-4">Method</th>
                      <th className="py-2.5 pr-4 text-right">Principal</th>
                      <th className="py-2.5 pr-4 text-right">Interest</th>
                      <th className="py-2.5 pr-4 text-right">Total</th>
                      <th className="py-2.5 text-right">Remaining principal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loanRepayments.map((rep) => (
                      <tr key={rep.id}>
                        <td className="py-3 pr-4 font-mono text-xs text-slate-700 whitespace-nowrap">
                          {formatDate(rep.repaymentDate)}
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                          {rep.referenceNumber}
                        </td>
                        <td className="py-3 pr-4 text-slate-700 whitespace-nowrap">
                          {labelPaymentMethod(rep.paymentMethod)}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-900 whitespace-nowrap">
                          {formatCurrency(rep.principalComponent, currency)}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums text-emerald-700 whitespace-nowrap">
                          {formatCurrency(rep.interestComponent, currency)}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                          {formatCurrency(rep.totalPayment, currency)}
                        </td>
                        <td className="py-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                          {formatCurrency(rep.remainingPrincipalAfter, currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : null}

          {activeTab === 'schedule' ? (
            loanSchedules.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No schedule available yet"
                description="Installment schedules for simple, reducing balance, and compound lends will appear here once generated."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-2.5 pr-4">#</th>
                      <th className="py-2.5 pr-4">Due date</th>
                      <th className="py-2.5 pr-4 text-right">Principal due</th>
                      <th className="py-2.5 pr-4 text-right">Interest due</th>
                      <th className="py-2.5 pr-4 text-right">Total due</th>
                      <th className="py-2.5 pr-4 text-right">Balance after</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loanSchedules.map((sch) => (
                      <tr key={sch.id}>
                        <td className="py-3 pr-4 font-mono text-xs text-slate-500">{sch.installmentNumber}</td>
                        <td className="py-3 pr-4 font-mono text-xs text-slate-700 whitespace-nowrap">
                          {formatDate(sch.dueDate)}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums whitespace-nowrap">
                          {formatCurrency(sch.principalDue, currency)}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums text-emerald-700 whitespace-nowrap">
                          {formatCurrency(sch.interestDue, currency)}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono font-semibold tabular-nums whitespace-nowrap">
                          {formatCurrency(sch.totalDue, currency)}
                        </td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                          {formatCurrency(sch.remainingPrincipal, currency)}
                        </td>
                        <td className="py-3 whitespace-nowrap text-xs font-medium">
                          {sch.status === 'paid' ? (
                            <span className="text-emerald-700">Paid {sch.paidDate ? `· ${formatDate(sch.paidDate)}` : ''}</span>
                          ) : sch.status === 'overdue' ? (
                            <span className="text-red-700">Overdue</span>
                          ) : (
                            <span className="text-slate-600">Upcoming</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : null}

          {activeTab === 'activity' ? (
            loanActivities.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">No activity recorded for this loan yet.</p>
            ) : (
              <ol className="divide-y divide-slate-100">
                {loanActivities.map((item) => (
                  <li key={item.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{item.title}</p>
                      <p className="text-xs text-slate-500">{item.description}</p>
                    </div>
                    <span className="font-mono text-xs text-slate-400 whitespace-nowrap">
                      {formatDateTime(item.timestamp)}
                    </span>
                  </li>
                ))}
              </ol>
            )
          ) : null}
        </div>
      </section>
    </div>
  );
}

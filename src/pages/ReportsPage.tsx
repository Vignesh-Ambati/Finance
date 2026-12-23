import { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import type {
  BorrowedLoan,
  Borrower,
  CurrencyCode,
  Loan,
  Repayment,
  ReportType,
  Spend,
} from '../types';
import { buildMonthlyCollectionsSeries } from '../utils/financeSelectors';
import {
  downloadCsv,
  formatCurrency,
  formatDate,
  formatRate,
  labelInterestType,
  labelLoanCategory,
  labelPaymentMethod,
  labelSpendCategory,
  labelSpendPaymentMethod,
} from '../utils/formatters';

interface ReportsPageProps {
  loans: Loan[];
  borrowedLoans: BorrowedLoan[];
  spends: Spend[];
  borrowers: Borrower[];
  repayments: Repayment[];
  currency: CurrencyCode;
  onExportRequest: (reportType: ReportType, format: 'pdf' | 'xlsx') => Promise<void>;
}

const REPORT_DEFS: Array<{ id: ReportType; title: string; description: string }> = [
  {
    id: 'outstanding_loans',
    title: 'Outstanding lends report',
    description: 'Active and overdue lends with remaining principal balances.',
  },
  {
    id: 'borrower_wise',
    title: 'Borrower-wise report',
    description: 'Total lent, open account count, and exposure grouped per borrower.',
  },
  {
    id: 'monthly_repayments',
    title: 'Monthly repayment report',
    description: 'Monthly collection totals split into principal and interest.',
  },
  {
    id: 'interest_collection',
    title: 'Interest collection report',
    description: 'Cumulative interest collected per lend and interest method.',
  },
  {
    id: 'overdue_loans',
    title: 'Overdue lends report',
    description: 'Past-due installments requiring follow-up and collection.',
  },
  {
    id: 'complete_history',
    title: 'Complete repayment history',
    description: 'Chronological ledger of every recorded repayment entry.',
  },
  {
    id: 'my_loans',
    title: 'My loans report',
    description: 'Personal borrowed accounts, monthly EMIs, and remaining balances.',
  },
  {
    id: 'spends_summary',
    title: 'Spends ledger report',
    description: 'Recorded expenses across categories and payment channels.',
  },
];

export function ReportsPage({
  loans,
  borrowedLoans,
  spends,
  borrowers,
  repayments,
  currency,
  onExportRequest,
}: ReportsPageProps) {
  const [selectedReport, setSelectedReport] = useState<ReportType>('outstanding_loans');
  const [exporting, setExporting] = useState<'pdf' | 'xlsx' | null>(null);

  const reportData = useMemo((): {
    headers: string[];
    rows: Array<Array<string | number>>;
    numericCols: Set<number>;
  } => {
    switch (selectedReport) {
      case 'outstanding_loans': {
        const list = loans.filter((l) => l.status !== 'closed');
        return {
          headers: ['Loan ID', 'Borrower', 'Method', 'Rate', 'Principal', 'Outstanding', 'Next Due'],
          rows: list.map((l) => [
            l.id,
            l.borrowerName,
            labelInterestType(l.interestType),
            formatRate(l.interestRate),
            formatCurrency(l.principal, currency),
            formatCurrency(l.outstandingPrincipal, currency),
            formatDate(l.nextDueDate),
          ]),
          numericCols: new Set([4, 5]),
        };
      }
      case 'borrower_wise': {
        return {
          headers: ['Borrower', 'Phone', 'Active Loans', 'Total Lent', 'Outstanding'],
          rows: borrowers.map((b) => [
            b.fullName,
            b.phone,
            b.activeLoanCount,
            formatCurrency(b.totalLent, currency),
            formatCurrency(b.outstandingBalance, currency),
          ]),
          numericCols: new Set([2, 3, 4]),
        };
      }
      case 'monthly_repayments': {
        const series = buildMonthlyCollectionsSeries(repayments);
        return {
          headers: ['Month', 'Principal Repaid', 'Interest Collected', 'Total Collected'],
          rows: series.map((p) => [
            `${p.label} 2026`,
            formatCurrency(p.principal, currency),
            formatCurrency(p.interest, currency),
            formatCurrency(p.total, currency),
          ]),
          numericCols: new Set([1, 2, 3]),
        };
      }
      case 'interest_collection': {
        return {
          headers: ['Loan ID', 'Borrower', 'Interest Method', 'Rate', 'Interest Collected'],
          rows: loans.map((l) => [
            l.id,
            l.borrowerName,
            labelInterestType(l.interestType),
            formatRate(l.interestRate),
            formatCurrency(l.interestCollected, currency),
          ]),
          numericCols: new Set([4]),
        };
      }
      case 'overdue_loans': {
        const overdue = loans.filter((l) => l.status === 'overdue');
        return {
          headers: ['Loan ID', 'Borrower', 'Due Date', 'Days Overdue', 'Installment Due', 'Outstanding Principal'],
          rows: overdue.map((l) => [
            l.id,
            l.borrowerName,
            formatDate(l.nextDueDate),
            l.daysOverdue ?? 1,
            formatCurrency(l.nextDueAmount, currency),
            formatCurrency(l.outstandingPrincipal, currency),
          ]),
          numericCols: new Set([3, 4, 5]),
        };
      }
      case 'complete_history': {
        const sorted = [...repayments].sort((a, b) => b.repaymentDate.localeCompare(a.repaymentDate));
        return {
          headers: ['Date', 'Lend ID', 'Borrower', 'Method', 'Principal', 'Interest', 'Total'],
          rows: sorted.map((r) => [
            formatDate(r.repaymentDate),
            r.loanId,
            r.borrowerName,
            labelPaymentMethod(r.paymentMethod),
            formatCurrency(r.principalComponent, currency),
            formatCurrency(r.interestComponent, currency),
            formatCurrency(r.totalPayment, currency),
          ]),
          numericCols: new Set([4, 5, 6]),
        };
      }
      case 'my_loans': {
        return {
          headers: ['Loan ID', 'Lender', 'Category', 'Rate', 'Original', 'Remaining', 'Monthly EMI', 'Status'],
          rows: borrowedLoans.map((l) => [
            l.id,
            l.lenderName,
            labelLoanCategory(l.loanCategory),
            formatRate(l.interestRate),
            formatCurrency(l.principal, currency),
            formatCurrency(l.outstandingPrincipal, currency),
            l.emiAmount > 0 ? formatCurrency(l.emiAmount, currency) : '—',
            l.status.charAt(0).toUpperCase() + l.status.slice(1),
          ]),
          numericCols: new Set([4, 5, 6]),
        };
      }
      case 'spends_summary': {
        const sorted = [...spends].sort((a, b) => b.date.localeCompare(a.date));
        return {
          headers: ['Date', 'Merchant', 'Category', 'Payment Method', 'Amount'],
          rows: sorted.map((s) => [
            formatDate(s.date),
            s.merchant,
            labelSpendCategory(s.category),
            labelSpendPaymentMethod(s.paymentMethod),
            formatCurrency(s.amount, currency),
          ]),
          numericCols: new Set([4]),
        };
      }
    }
  }, [selectedReport, loans, borrowedLoans, spends, borrowers, repayments, currency]);

  const currentMeta = REPORT_DEFS.find((d) => d.id === selectedReport)!;

  const handleExport = async (format: 'pdf' | 'xlsx') => {
    setExporting(format);
    try {
      await onExportRequest(selectedReport, format);
      if (format === 'xlsx') {
        downloadCsv(`finance-${selectedReport}.csv`, reportData.headers, reportData.rows);
      } else {
        window.print();
      }
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">Reports</h2>
          <p className="mt-1 text-sm text-slate-500">
            Review financial summaries across lends, loans, and spends, then export to PDF or Excel
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={exporting !== null}
            onClick={() => handleExport('pdf')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap"
          >
            <FileText className="h-4 w-4 text-red-600" aria-hidden="true" />
            {exporting === 'pdf' ? 'Preparing PDF...' : 'Export PDF'}
          </button>
          <button
            type="button"
            disabled={exporting !== null}
            onClick={() => handleExport('xlsx')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            {exporting === 'xlsx' ? 'Exporting...' : 'Export Excel'}
          </button>
        </div>
      </div>

      {/* Report Selector Grid */}
      <div className="no-print grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {REPORT_DEFS.map((def) => {
          const active = selectedReport === def.id;
          return (
            <button
              key={def.id}
              type="button"
              onClick={() => setSelectedReport(def.id)}
              className={`rounded-xl border p-4 text-left transition-colors ${
                active
                  ? 'border-blue-600 bg-blue-50/60'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className={`text-sm font-semibold ${active ? 'text-blue-900' : 'text-slate-900'}`}>
                {def.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{def.description}</p>
            </button>
          );
        })}
      </div>

      {/* Preview Table */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">{currentMeta.title}</h3>
            <p className="text-xs text-slate-500 tabular-nums">
              {reportData.rows.length} rows · Currency: {currency}
            </p>
          </div>
          <button
            type="button"
            onClick={() => downloadCsv(`finance-${selectedReport}.csv`, reportData.headers, reportData.rows)}
            className="no-print inline-flex min-h-[36px] items-center gap-1.5 self-start text-xs font-medium text-blue-700 hover:underline sm:self-auto"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                {reportData.headers.map((header, idx) => (
                  <th
                    key={header}
                    className={`px-4 py-3 whitespace-nowrap ${reportData.numericCols.has(idx) ? 'text-right' : ''}`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reportData.rows.length === 0 ? (
                <tr>
                  <td colSpan={reportData.headers.length} className="px-4 py-10 text-center text-sm text-slate-500">
                    No records available for this report.
                  </td>
                </tr>
              ) : (
                reportData.rows.map((row, rowIdx) => (
                  <tr key={rowIdx} className="hover:bg-slate-50/60">
                    {row.map((cell, cellIdx) => (
                      <td
                        key={cellIdx}
                        className={`px-4 py-3 whitespace-nowrap ${
                          reportData.numericCols.has(cellIdx)
                            ? 'text-right font-mono tabular-nums text-slate-900'
                            : 'text-slate-700'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

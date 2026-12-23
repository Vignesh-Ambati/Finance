import type { CurrencyCode, FinancialSummary } from '../../types';
import { formatCurrency } from '../../utils/formatters';

interface SummaryCardsProps {
  summary: FinancialSummary;
  currency: CurrencyCode;
}

export function SummaryCards({ summary, currency }: SummaryCardsProps) {
  const cards = [
    {
      label: 'Total lent',
      value: formatCurrency(summary.totalLent, currency),
      caption: `${summary.activeLoansCount + summary.overdueLoansCount + summary.closedLoansCount} registered lends`,
      accent: 'text-slate-900',
    },
    {
      label: 'Outstanding principal',
      value: formatCurrency(summary.totalOutstandingPrincipal, currency),
      caption: `${formatCurrency(summary.totalPrincipalRepaid, currency)} principal repaid`,
      accent: 'text-slate-900',
    },
    {
      label: 'Interest collected',
      value: formatCurrency(summary.totalInterestCollected, currency),
      caption: 'Recorded interest component',
      accent: 'text-emerald-700',
    },
    {
      label: 'Active lends',
      value: String(summary.activeLoansCount),
      caption: `${summary.closedLoansCount} closed to date`,
      accent: 'text-slate-900',
    },
    {
      label: 'Overdue lends',
      value: String(summary.overdueLoansCount),
      caption: summary.overdueLoansCount > 0 ? `${formatCurrency(summary.overdueAmount, currency)} past due` : 'All current',
      accent: summary.overdueLoansCount > 0 ? 'text-red-700' : 'text-slate-900',
    },
    {
      label: 'Upcoming collections',
      value: formatCurrency(summary.upcomingCollectionsAmount, currency),
      caption: `${summary.upcomingCollectionsCount} scheduled installments`,
      accent: 'text-blue-700',
    },
  ];

  return (
    <section aria-label="Financial summary" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 transition-colors hover:border-slate-300 sm:px-5 sm:py-4"
        >
          <p className="text-xs font-medium text-slate-500 sm:text-sm">{card.label}</p>
          <p className={`mt-1.5 font-mono text-lg font-semibold tracking-tight tabular-nums sm:mt-2 sm:text-2xl ${card.accent}`}>
            {card.value}
          </p>
          <p className="mt-1 truncate text-[11px] text-slate-500 tabular-nums sm:mt-1.5 sm:text-xs">{card.caption}</p>
        </div>
      ))}
    </section>
  );
}

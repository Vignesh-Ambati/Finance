import type { CurrencyCode, Loan } from '../../types';
import { formatCurrency } from '../../utils/formatters';

interface StatusDistributionChartProps {
  loans: Loan[];
  currency: CurrencyCode;
}

export function StatusDistributionChart({ loans, currency }: StatusDistributionChartProps) {
  const active = loans.filter((l) => l.status === 'active');
  const overdue = loans.filter((l) => l.status === 'overdue');
  const closed = loans.filter((l) => l.status === 'closed');
  const totalCount = Math.max(loans.length, 1);

  const segments = [
    {
      label: 'Active',
      count: active.length,
      amount: active.reduce((sum, l) => sum + l.outstandingPrincipal, 0),
      color: '#16A34A',
      textClass: 'text-emerald-700',
    },
    {
      label: 'Overdue',
      count: overdue.length,
      amount: overdue.reduce((sum, l) => sum + l.outstandingPrincipal, 0),
      color: '#DC2626',
      textClass: 'text-red-700',
    },
    {
      label: 'Closed',
      count: closed.length,
      amount: closed.reduce((sum, l) => sum + l.principal, 0),
      color: '#94A3B8',
      textClass: 'text-slate-600',
    },
  ];

  // SVG Donut math
  const radius = 64;
  const strokeWidth = 20;
  const circumference = 2 * Math.PI * radius;
  let cumulativeOffset = 0;

  return (
    <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <div>
        <h2 className="font-display text-base font-semibold text-slate-900">Lends health</h2>
        <p className="mt-0.5 text-sm text-slate-500">Breakdown by repayment status</p>
      </div>

      <div className="my-5 flex items-center justify-center">
        <div className="relative h-44 w-44">
          <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90" role="img" aria-label="Lends status donut chart">
            <circle cx="90" cy="90" r={radius} fill="none" stroke="#F1F5F9" strokeWidth={strokeWidth} />
            {segments.map((seg) => {
              const fraction = seg.count / totalCount;
              const dash = fraction * circumference;
              const dashOffset = -cumulativeOffset;
              cumulativeOffset += dash;
              if (seg.count === 0) return null;
              return (
                <circle
                  key={seg.label}
                  cx="90"
                  cy="90"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${Math.max(0, dash - 2)} ${circumference}`}
                  strokeDashoffset={dashOffset}
                />
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono text-3xl font-semibold text-slate-900 tabular-nums">{loans.length}</span>
            <span className="text-xs text-slate-500">Total lends</span>
          </div>
        </div>
      </div>

      <div className="divide-y divide-slate-100 border-t border-slate-100">
        {segments.map((seg) => (
          <div key={seg.label} className="flex items-center justify-between gap-3 py-3 text-sm">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: seg.color }} aria-hidden="true" />
              <span className="font-medium text-slate-800">{seg.label}</span>
              <span className="text-xs text-slate-500 tabular-nums">
                {Math.round((seg.count / totalCount) * 100)}%
              </span>
            </div>
            <div className="inline-flex items-baseline gap-2 text-right font-mono tabular-nums">
              <span className={`font-semibold ${seg.textClass}`}>{seg.count}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-xs text-slate-500">{formatCurrency(seg.amount, currency)}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

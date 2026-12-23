import { useState } from 'react';
import type { CurrencyCode, MonthlyCollectionPoint } from '../../types';
import { formatCompactCurrency, formatCurrency } from '../../utils/formatters';

interface MonthlyCollectionsChartProps {
  data: MonthlyCollectionPoint[];
  currency: CurrencyCode;
}

export function MonthlyCollectionsChart({ data, currency }: MonthlyCollectionsChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const maxVal = Math.max(...data.map((d) => d.total), 1);
  const niceMax = Math.ceil(maxVal / 25000) * 25000;

  const totalCollected = data.reduce((sum, d) => sum + d.total, 0);
  const totalPrincipal = data.reduce((sum, d) => sum + d.principal, 0);
  const totalInterest = data.reduce((sum, d) => sum + d.interest, 0);

  const ticks = [0, niceMax * 0.25, niceMax * 0.5, niceMax * 0.75, niceMax];
  const chartHeight = 220;
  const chartWidth = 640;
  const padLeft = 58;
  const padRight = 18;
  const padTop = 14;
  const padBottom = 34;
  const plotW = chartWidth - padLeft - padRight;
  const plotH = chartHeight - padTop - padBottom;
  const slotW = plotW / Math.max(data.length, 1);
  const barW = Math.min(44, slotW * 0.54);

  const activePoint = hoveredIndex !== null ? data[hoveredIndex] : null;

  return (
    <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">Monthly collections</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Principal and interest received · Jul–Dec 2026
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" aria-hidden="true" />
            Principal ({formatCompactCurrency(totalPrincipal, currency)})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" aria-hidden="true" />
            Interest ({formatCompactCurrency(totalInterest, currency)})
          </span>
        </div>
      </div>

      <div className="relative mt-5 w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="h-[220px] w-full min-w-[300px]"
          role="img"
          aria-label={`Monthly collections bar chart totaling ${formatCurrency(totalCollected, currency)}`}
        >
          {ticks.map((tick) => {
            const y = padTop + plotH - (tick / niceMax) * plotH;
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  x2={chartWidth - padRight}
                  y1={y}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth={1}
                  strokeDasharray={tick === 0 ? undefined : '3 3'}
                />
                <text
                  x={padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 font-mono text-[11px] tabular-nums"
                >
                  {tick === 0 ? '0' : formatCompactCurrency(tick, currency)}
                </text>
              </g>
            );
          })}

          {data.map((point, index) => {
            const xCenter = padLeft + slotW * index + slotW / 2;
            const x = xCenter - barW / 2;
            const principalH = (point.principal / niceMax) * plotH;
            const interestH = (point.interest / niceMax) * plotH;
            const principalY = padTop + plotH - principalH;
            const interestY = principalY - interestH;
            const isHovered = hoveredIndex === index;

            return (
              <g
                key={point.month}
                tabIndex={0}
                className="cursor-pointer outline-none"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                onFocus={() => setHoveredIndex(index)}
                onBlur={() => setHoveredIndex(null)}
                aria-label={`${point.label} 2026: Total ${formatCurrency(point.total, currency)}, Principal ${formatCurrency(point.principal, currency)}, Interest ${formatCurrency(point.interest, currency)}`}
              >
                <rect
                  x={padLeft + slotW * index + 4}
                  y={padTop}
                  width={slotW - 8}
                  height={plotH}
                  rx={6}
                  fill={isHovered ? '#F1F5F9' : 'transparent'}
                />
                <rect
                  x={x}
                  y={principalY}
                  width={barW}
                  height={Math.max(0, principalH)}
                  rx={interestH > 0 ? 0 : 4}
                  fill={isHovered ? '#1D4ED8' : '#2563EB'}
                />
                <rect
                  x={x}
                  y={interestY}
                  width={barW}
                  height={Math.max(0, interestH)}
                  rx={4}
                  fill={isHovered ? '#15803D' : '#16A34A'}
                />
                <text
                  x={xCenter}
                  y={chartHeight - 10}
                  textAnchor="middle"
                  className={`text-[12px] ${isHovered ? 'fill-slate-900 font-semibold' : 'fill-slate-500 font-medium'}`}
                >
                  {point.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600 tabular-nums">
        {activePoint ? (
          <>
            <span className="font-semibold text-slate-900">{activePoint.label} 2026</span>
            <div className="flex flex-wrap items-center gap-3 font-mono">
              <span>Principal: {formatCurrency(activePoint.principal, currency)}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-emerald-700">Interest: {formatCurrency(activePoint.interest, currency)}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="font-semibold text-slate-900">Total: {formatCurrency(activePoint.total, currency)}</span>
            </div>
          </>
        ) : (
          <>
            <span>Hover or focus a month to inspect principal and interest split.</span>
            <span className="font-mono font-semibold text-slate-900">
              6-month total: {formatCurrency(totalCollected, currency)}
            </span>
          </>
        )}
      </div>
    </section>
  );
}

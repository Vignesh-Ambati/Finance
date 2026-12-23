import type {
  Borrower,
  DateRangeFilter,
  FinancialSummary,
  InterestType,
  Loan,
  LoanStatus,
  MonthlyCollectionPoint,
  Repayment,
} from '../types';

export type LoanSortField =
  | 'id'
  | 'borrowerName'
  | 'principal'
  | 'interestRate'
  | 'loanDate'
  | 'nextDueDate'
  | 'outstandingPrincipal'
  | 'status';

export type SortDirection = 'asc' | 'desc';

export interface LoanFilterOptions {
  search: string;
  status: LoanStatus | 'all';
  interestType: InterestType | 'all';
  sortField: LoanSortField;
  sortDirection: SortDirection;
}

export const REFERENCE_DATE = '2026-12-22';

function getDateCutoff(range: DateRangeFilter, referenceDate = REFERENCE_DATE): string | null {
  const base = new Date(`${referenceDate}T00:00:00`);
  if (range === 'all') return null;
  if (range === '2026') return '2026-01-01';
  if (range === 'ytd') return `${base.getFullYear()}-01-01`;
  const days = range === '30d' ? 30 : 90;
  base.setDate(base.getDate() - days);
  return base.toISOString().slice(0, 10);
}

export function filterLoansByDateRange(loans: Loan[], range: DateRangeFilter, referenceDate = REFERENCE_DATE): Loan[] {
  const cutoff = getDateCutoff(range, referenceDate);
  if (!cutoff) return loans;
  return loans.filter((loan) => loan.loanDate >= cutoff || loan.nextDueDate >= cutoff);
}

export function filterRepaymentsByDateRange(
  repayments: Repayment[],
  range: DateRangeFilter,
  referenceDate = REFERENCE_DATE
): Repayment[] {
  const cutoff = getDateCutoff(range, referenceDate);
  if (!cutoff) return repayments;
  return repayments.filter((rep) => rep.repaymentDate >= cutoff);
}

export function aggregateDashboardSummary(
  loans: Loan[],
  repayments: Repayment[],
  statusFilter: LoanStatus | 'all' = 'all'
): FinancialSummary {
  const scopedLoans = statusFilter === 'all' ? loans : loans.filter((loan) => loan.status === statusFilter);
  const scopedLoanIds = new Set(scopedLoans.map((loan) => loan.id));
  const scopedRepayments = repayments.filter((rep) => scopedLoanIds.has(rep.loanId));

  const totalLent = scopedLoans.reduce((sum, loan) => sum + loan.principal, 0);
  const totalOutstandingPrincipal = scopedLoans.reduce((sum, loan) => sum + loan.outstandingPrincipal, 0);
  const totalPrincipalRepaid = scopedRepayments.reduce((sum, rep) => sum + rep.principalComponent, 0);
  const totalInterestCollected = scopedRepayments.reduce((sum, rep) => sum + rep.interestComponent, 0);

  const activeLoans = scopedLoans.filter((loan) => loan.status === 'active');
  const overdueLoans = scopedLoans.filter((loan) => loan.status === 'overdue');
  const closedLoans = scopedLoans.filter((loan) => loan.status === 'closed');

  const upcomingLoans = activeLoans.filter((loan) => loan.nextDueDate >= REFERENCE_DATE);

  return {
    totalLent,
    totalOutstandingPrincipal,
    totalInterestCollected,
    totalPrincipalRepaid,
    activeLoansCount: activeLoans.length,
    overdueLoansCount: overdueLoans.length,
    closedLoansCount: closedLoans.length,
    upcomingCollectionsAmount: upcomingLoans.reduce((sum, loan) => sum + loan.nextDueAmount, 0),
    upcomingCollectionsCount: upcomingLoans.length,
    overdueAmount: overdueLoans.reduce((sum, loan) => sum + loan.nextDueAmount, 0),
  };
}

export function buildMonthlyCollectionsSeries(repayments: Repayment[]): MonthlyCollectionPoint[] {
  const bucketMap = new Map<string, MonthlyCollectionPoint>();
  const months = [
    { key: '2026-07', label: 'Jul' },
    { key: '2026-08', label: 'Aug' },
    { key: '2026-09', label: 'Sep' },
    { key: '2026-10', label: 'Oct' },
    { key: '2026-11', label: 'Nov' },
    { key: '2026-12', label: 'Dec' },
  ];

  for (const m of months) {
    bucketMap.set(m.key, {
      month: m.key,
      label: m.label,
      principal: 0,
      interest: 0,
      total: 0,
    });
  }

  for (const rep of repayments) {
    const key = rep.repaymentDate.slice(0, 7);
    const existing = bucketMap.get(key);
    if (existing) {
      existing.principal += rep.principalComponent;
      existing.interest += rep.interestComponent;
      existing.total += rep.totalPayment;
    }
  }

  return Array.from(bucketMap.values());
}

export function filterAndSortLoans(loans: Loan[], options: LoanFilterOptions): Loan[] {
  const query = options.search.trim().toLowerCase();

  const filtered = loans.filter((loan) => {
    if (options.status !== 'all' && loan.status !== options.status) return false;
    if (options.interestType !== 'all' && loan.interestType !== options.interestType) return false;
    if (!query) return true;
    return (
      loan.id.toLowerCase().includes(query) ||
      loan.borrowerName.toLowerCase().includes(query) ||
      loan.interestType.toLowerCase().includes(query) ||
      (loan.notes ?? '').toLowerCase().includes(query)
    );
  });

  const factor = options.sortDirection === 'asc' ? 1 : -1;
  return [...filtered].sort((a, b) => {
    const field = options.sortField;
    if (field === 'nextDueDate') {
      const aClosed = a.status === 'closed' ? 1 : 0;
      const bClosed = b.status === 'closed' ? 1 : 0;
      if (aClosed !== bClosed) return aClosed - bClosed;
    }
    if (field === 'principal' || field === 'interestRate' || field === 'outstandingPrincipal') {
      return (a[field] - b[field]) * factor;
    }
    return String(a[field]).localeCompare(String(b[field])) * factor;
  });
}

export function paginateItems<T>(items: T[], page: number, pageSize: number): {
  items: T[];
  page: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
} {
  const safeSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / safeSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (safePage - 1) * safeSize;
  const sliced = items.slice(startIndex, startIndex + safeSize);
  return {
    items: sliced,
    page: safePage,
    totalPages,
    startIndex: items.length === 0 ? 0 : startIndex + 1,
    endIndex: Math.min(startIndex + sliced.length, items.length),
  };
}

export function syncBorrowerAggregates(borrowers: Borrower[], loans: Loan[]): Borrower[] {
  return borrowers.map((borrower) => {
    const borrowerLoans = loans.filter((loan) => loan.borrowerId === borrower.id);
    const activeCount = borrowerLoans.filter((loan) => loan.status !== 'closed').length;
    const totalLent = borrowerLoans.reduce((sum, loan) => sum + loan.principal, 0);
    const outstandingBalance = borrowerLoans.reduce((sum, loan) => sum + loan.outstandingPrincipal, 0);
    return {
      ...borrower,
      activeLoanCount: activeCount,
      totalLent,
      outstandingBalance,
    };
  });
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_BORROWERS,
  INITIAL_LOANS,
  INITIAL_REMINDERS,
  INITIAL_REPAYMENTS,
} from '../mock/data';
import {
  aggregateDashboardSummary,
  buildMonthlyCollectionsSeries,
  filterAndSortLoans,
  paginateItems,
  syncBorrowerAggregates,
} from './financeSelectors';

test('mock dataset satisfies minimum demonstration counts', () => {
  assert.ok(INITIAL_BORROWERS.length >= 8);
  assert.ok(INITIAL_LOANS.length >= 12);
  assert.ok(INITIAL_REPAYMENTS.length >= 20);
  assert.ok(INITIAL_REMINDERS.filter((r) => r.status === 'upcoming').length >= 5);
  assert.ok(INITIAL_REMINDERS.filter((r) => r.status === 'overdue').length >= 3);
});

test('every loan repayment totals reconcile exactly with its repayment entries', () => {
  for (const loan of INITIAL_LOANS) {
    const entries = INITIAL_REPAYMENTS.filter((r) => r.loanId === loan.id);
    const sumPrincipal = entries.reduce((sum, r) => sum + r.principalComponent, 0);
    const sumInterest = entries.reduce((sum, r) => sum + r.interestComponent, 0);
    assert.equal(loan.principalRepaid, sumPrincipal, `Principal mismatch on ${loan.id}`);
    assert.equal(loan.interestCollected, sumInterest, `Interest mismatch on ${loan.id}`);
    assert.equal(loan.totalRepaymentReceived, sumPrincipal + sumInterest, `Total mismatch on ${loan.id}`);
    assert.equal(loan.outstandingPrincipal, loan.principal - sumPrincipal, `Outstanding mismatch on ${loan.id}`);
  }
});

test('every repayment entry equals principalComponent + interestComponent', () => {
  for (const rep of INITIAL_REPAYMENTS) {
    assert.equal(rep.totalPayment, rep.principalComponent + rep.interestComponent, `Split mismatch on ${rep.id}`);
  }
});

test('borrower aggregates match loans accurately', () => {
  const synced = syncBorrowerAggregates(INITIAL_BORROWERS, INITIAL_LOANS);
  for (let i = 0; i < INITIAL_BORROWERS.length; i++) {
    assert.equal(INITIAL_BORROWERS[i].activeLoanCount, synced[i].activeLoanCount);
    assert.equal(INITIAL_BORROWERS[i].totalLent, synced[i].totalLent);
    assert.equal(INITIAL_BORROWERS[i].outstandingBalance, synced[i].outstandingBalance);
  }
});

test('dashboard summary aggregates correctly for all and overdue filters', () => {
  const all = aggregateDashboardSummary(INITIAL_LOANS, INITIAL_REPAYMENTS, 'all');
  assert.equal(all.totalLent, 2085000);
  assert.equal(all.totalPrincipalRepaid, 550000);
  assert.equal(all.totalOutstandingPrincipal, 1535000);
  assert.equal(all.totalInterestCollected, 145850);
  assert.equal(all.activeLoansCount, 7);
  assert.equal(all.overdueLoansCount, 3);
  assert.equal(all.closedLoansCount, 2);

  const overdue = aggregateDashboardSummary(INITIAL_LOANS, INITIAL_REPAYMENTS, 'overdue');
  assert.equal(overdue.overdueLoansCount, 3);
  assert.equal(overdue.activeLoansCount, 0);
});

test('monthly collection series matches total repayments in Jul-Dec 2026', () => {
  const series = buildMonthlyCollectionsSeries(INITIAL_REPAYMENTS);
  const seriesTotal = series.reduce((sum, p) => sum + p.total, 0);
  const allTotal = INITIAL_REPAYMENTS.reduce((sum, r) => sum + r.totalPayment, 0);
  assert.equal(seriesTotal, allTotal);
  assert.equal(series.length, 6);
});

test('filter, sort, and pagination behave deterministically', () => {
  const compound = filterAndSortLoans(INITIAL_LOANS, {
    search: '',
    status: 'all',
    interestType: 'compound',
    sortField: 'principal',
    sortDirection: 'desc',
  });
  assert.equal(compound.length, 3);
  assert.equal(compound[0].id, 'LN-2026-005');

  const searchRes = filterAndSortLoans(INITIAL_LOANS, {
    search: 'aarav',
    status: 'all',
    interestType: 'all',
    sortField: 'id',
    sortDirection: 'asc',
  });
  assert.equal(searchRes.length, 2);

  const page1 = paginateItems(INITIAL_LOANS, 1, 5);
  assert.equal(page1.items.length, 5);
  assert.equal(page1.totalPages, 3);
  assert.equal(page1.startIndex, 1);
  assert.equal(page1.endIndex, 5);

  const page3 = paginateItems(INITIAL_LOANS, 3, 5);
  assert.equal(page3.items.length, 2);
  assert.equal(page3.startIndex, 11);
  assert.equal(page3.endIndex, 12);

  const byDue = filterAndSortLoans(INITIAL_LOANS, {
    search: '',
    status: 'all',
    interestType: 'all',
    sortField: 'nextDueDate',
    sortDirection: 'asc',
  });
  assert.equal(byDue[0].status, 'overdue');
  assert.equal(byDue[byDue.length - 1].status, 'closed');
  assert.equal(byDue[byDue.length - 2].status, 'closed');
});

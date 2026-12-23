import {
  DEMO_USER,
  INITIAL_ACTIVITIES,
  INITIAL_BORROWED_LOANS,
  INITIAL_BORROWERS,
  INITIAL_LOANS,
  INITIAL_REMINDER_PREFERENCES,
  INITIAL_REMINDERS,
  INITIAL_REPAYMENTS,
  INITIAL_SCHEDULES,
  INITIAL_SPENDS,
} from '../mock/data';
import type {
  ActivityItem,
  BorrowedLoan,
  Borrower,
  CreateBorrowedLoanPayload,
  CreateBorrowerPayload,
  CreateLoanPayload,
  CreateRepaymentPayload,
  CreateSpendPayload,
  Loan,
  LoanSchedule,
  Reminder,
  ReminderChannel,
  ReminderPreferences,
  Repayment,
  ReportType,
  Spend,
  UpdateLoanPayload,
  User,
} from '../types';
import { syncBorrowerAggregates } from '../utils/financeSelectors';

/**
 * Centralized API service layer prepared for the Python FastAPI backend.
 *
 * When VITE_API_BASE_URL is configured, requests are designed to target:
 *   - POST   /api/v1/auth/login
 *   - POST   /api/v1/auth/register
 *   - POST   /api/v1/auth/forgot-password
 *   - POST   /api/v1/auth/reset-password
 *   - GET    /api/v1/dashboard/summary
 *   - GET    /api/v1/borrowers, POST /api/v1/borrowers, PATCH /api/v1/borrowers/:id
 *   - GET    /api/v1/loans, POST /api/v1/loans, PATCH /api/v1/loans/:id, POST /api/v1/loans/:id/close
 *   - GET    /api/v1/repayments, POST /api/v1/repayments
 *   - GET    /api/v1/reminders, PATCH /api/v1/reminders/preferences, POST /api/v1/reminders/:id/retry
 *   - GET    /api/v1/reports/:reportType/export?format=pdf|xlsx
 *
 * Currently operates strictly in demonstration mode using in-memory mock state.
 * Authoritative financial calculations (compound/reducing balance schedules, interest accrual,
 * RLS user isolation, and PDF/XLSX generation) belong on the FastAPI + Supabase PostgreSQL backend.
 */
const configuredBaseUrl =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL
    ? String(import.meta.env.VITE_API_BASE_URL).trim()
    : '';

export const API_CONFIG = {
  baseUrl: configuredBaseUrl,
  isConnected: configuredBaseUrl.length > 0,
};

interface LocalStore {
  user: User;
  borrowers: Borrower[];
  loans: Loan[];
  borrowedLoans: BorrowedLoan[];
  spends: Spend[];
  repayments: Repayment[];
  schedules: LoanSchedule[];
  reminders: Reminder[];
  reminderPreferences: ReminderPreferences;
  activities: ActivityItem[];
}

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

const store: LocalStore = {
  user: clone(DEMO_USER),
  borrowers: clone(INITIAL_BORROWERS),
  loans: clone(INITIAL_LOANS),
  borrowedLoans: clone(INITIAL_BORROWED_LOANS),
  spends: clone(INITIAL_SPENDS),
  repayments: clone(INITIAL_REPAYMENTS),
  schedules: clone(INITIAL_SCHEDULES),
  reminders: clone(INITIAL_REMINDERS),
  reminderPreferences: clone(INITIAL_REMINDER_PREFERENCES),
  activities: clone(INITIAL_ACTIVITIES),
};

const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));

export const financeApi = {
  auth: {
    async login(email: string, password: string): Promise<User> {
      await delay(140);
      if (!email.trim() || !password.trim()) {
        throw new Error('Please enter both email address and password.');
      }
      store.user = {
        ...store.user,
        email: email.trim(),
      };
      return clone(store.user);
    },
    async register(fullName: string, email: string, password: string): Promise<User> {
      await delay(160);
      if (!fullName.trim() || !email.trim() || password.length < 6) {
        throw new Error('Provide your name, a valid email, and a password with at least 6 characters.');
      }
      store.user = {
        ...store.user,
        id: `USR-${Date.now().toString().slice(-4)}`,
        fullName: fullName.trim(),
        email: email.trim(),
      };
      return clone(store.user);
    },
    async requestPasswordReset(email: string): Promise<{ message: string }> {
      await delay(140);
      if (!email.trim()) {
        throw new Error('Enter the email address associated with your account.');
      }
      return { message: `Password reset instructions have been sent to ${email.trim()}.` };
    },
    async resetPassword(newPassword: string): Promise<{ message: string }> {
      await delay(140);
      if (newPassword.length < 6) {
        throw new Error('New password must be at least 6 characters long.');
      }
      return { message: 'Your password has been updated. Sign in with your new credentials.' };
    },
    async logout(): Promise<void> {
      await delay(80);
    },
    async getCurrentUser(): Promise<User> {
      await delay(60);
      return clone(store.user);
    },
    async updateProfile(
      patch: Partial<
        Pick<User, 'fullName' | 'email' | 'phone' | 'currency' | 'timezone' | 'organization' | 'monthlySpendBudget'>
      >
    ): Promise<User> {
      await delay(120);
      store.user = { ...store.user, ...patch };
      return clone(store.user);
    },
  },

  dashboard: {
    async getSnapshot() {
      await delay(80);
      store.borrowers = syncBorrowerAggregates(store.borrowers, store.loans);
      return {
        user: clone(store.user),
        borrowers: clone(store.borrowers),
        loans: clone(store.loans),
        borrowedLoans: clone(store.borrowedLoans),
        spends: clone(store.spends),
        repayments: clone(store.repayments),
        schedules: clone(store.schedules),
        reminders: clone(store.reminders),
        reminderPreferences: clone(store.reminderPreferences),
        activities: clone(store.activities),
      };
    },
  },

  borrowers: {
    async list(): Promise<Borrower[]> {
      await delay(80);
      store.borrowers = syncBorrowerAggregates(store.borrowers, store.loans);
      return clone(store.borrowers);
    },
    async create(payload: CreateBorrowerPayload): Promise<Borrower> {
      await delay(140);
      const nextNum = String(store.borrowers.length + 1).padStart(2, '0');
      const created: Borrower = {
        id: `BRW-${nextNum}-${Date.now().toString().slice(-2)}`,
        fullName: payload.fullName.trim(),
        phone: payload.phone.trim(),
        email: payload.email.trim(),
        address: payload.address?.trim() || '',
        notes: payload.notes?.trim() || '',
        activeLoanCount: 0,
        totalLent: 0,
        outstandingBalance: 0,
        createdAt: new Date().toISOString(),
      };
      store.borrowers = [created, ...store.borrowers];
      store.activities = [
        {
          id: `ACT-${Date.now()}`,
          borrowerName: created.fullName,
          title: 'Borrower added',
          description: `Added contact record (${created.phone}).`,
          timestamp: new Date().toISOString(),
          category: 'borrower',
        },
        ...store.activities,
      ];
      return clone(created);
    },
    async update(id: string, payload: Partial<CreateBorrowerPayload>): Promise<Borrower> {
      await delay(140);
      const idx = store.borrowers.findIndex((b) => b.id === id);
      if (idx === -1) throw new Error('Borrower not found.');
      const updated = {
        ...store.borrowers[idx],
        ...payload,
      };
      store.borrowers[idx] = updated;
      if (payload.fullName) {
        store.loans = store.loans.map((loan) =>
          loan.borrowerId === id ? { ...loan, borrowerName: payload.fullName!.trim() } : loan
        );
        store.repayments = store.repayments.map((rep) =>
          rep.borrowerId === id ? { ...rep, borrowerName: payload.fullName!.trim() } : rep
        );
        store.reminders = store.reminders.map((rem) =>
          rem.borrowerId === id ? { ...rem, borrowerName: payload.fullName!.trim() } : rem
        );
      }
      return clone(updated);
    },
  },

  loans: {
    async list(): Promise<Loan[]> {
      await delay(80);
      return clone(store.loans);
    },
    async create(payload: CreateLoanPayload): Promise<Loan> {
      await delay(160);
      const borrower = store.borrowers.find((b) => b.id === payload.borrowerId);
      if (!borrower) throw new Error('Selected borrower was not found.');

      const nextIndex = store.loans.length + 1;
      const loanId = `LN-2026-${String(nextIndex).padStart(3, '0')}`;

      const created: Loan = {
        id: loanId,
        borrowerId: borrower.id,
        borrowerName: borrower.fullName,
        principal: payload.principal,
        interestRate: payload.interestRate,
        interestType: payload.interestType,
        interestFrequency: payload.interestFrequency,
        loanDate: payload.loanDate,
        firstRepaymentDate: payload.firstRepaymentDate,
        repaymentFrequency: payload.repaymentFrequency,
        nextDueDate: payload.firstRepaymentDate,
        nextDueAmount: 0,
        outstandingPrincipal: payload.principal,
        principalRepaid: 0,
        interestCollected: 0,
        totalRepaymentReceived: 0,
        status: 'active',
        notes: payload.notes?.trim() || '',
        createdAt: new Date().toISOString(),
      };

      store.loans = [created, ...store.loans];
      store.borrowers = syncBorrowerAggregates(store.borrowers, store.loans);
      store.activities = [
        {
          id: `ACT-${Date.now()}`,
          loanId: created.id,
          borrowerName: created.borrowerName,
          title: 'Lend registered',
          description: `New ${payload.interestType.replace('_', ' ')} lend recorded.`,
          timestamp: new Date().toISOString(),
          category: 'loan',
          amount: created.principal,
        },
        ...store.activities,
      ];
      return clone(created);
    },
    async update(id: string, payload: UpdateLoanPayload): Promise<Loan> {
      await delay(140);
      const idx = store.loans.findIndex((l) => l.id === id);
      if (idx === -1) throw new Error('Loan not found.');
      const existing = store.loans[idx];
      const borrower = payload.borrowerId
        ? store.borrowers.find((b) => b.id === payload.borrowerId)
        : undefined;

      const updated: Loan = {
        ...existing,
        ...payload,
        borrowerName: borrower ? borrower.fullName : existing.borrowerName,
      };
      store.loans[idx] = updated;
      store.borrowers = syncBorrowerAggregates(store.borrowers, store.loans);
      return clone(updated);
    },
    async close(id: string): Promise<Loan> {
      await delay(140);
      const idx = store.loans.findIndex((l) => l.id === id);
      if (idx === -1) throw new Error('Loan not found.');
      const updated: Loan = {
        ...store.loans[idx],
        status: 'closed',
        daysOverdue: undefined,
        nextDueAmount: 0,
      };
      store.loans[idx] = updated;
      store.borrowers = syncBorrowerAggregates(store.borrowers, store.loans);
      store.activities = [
        {
          id: `ACT-${Date.now()}`,
          loanId: updated.id,
          borrowerName: updated.borrowerName,
          title: 'Lend closed',
          description: 'Marked closed in ledger.',
          timestamp: new Date().toISOString(),
          category: 'loan',
        },
        ...store.activities,
      ];
      return clone(updated);
    },
  },

  repayments: {
    async list(): Promise<Repayment[]> {
      await delay(80);
      return clone(store.repayments);
    },
    async create(payload: CreateRepaymentPayload): Promise<{ repayment: Repayment; updatedLoan: Loan }> {
      await delay(160);
      const loanIdx = store.loans.findIndex((l) => l.id === payload.loanId);
      if (loanIdx === -1) throw new Error('Loan not found.');
      const loan = store.loans[loanIdx];

      const principalComponent = Number(payload.principalComponent) || 0;
      const interestComponent = Number(payload.interestComponent) || 0;
      const totalPayment = principalComponent + interestComponent;
      const remainingPrincipalAfter = Math.max(0, loan.outstandingPrincipal - principalComponent);

      const repayment: Repayment = {
        id: `REP-${String(store.repayments.length + 1).padStart(3, '0')}`,
        loanId: loan.id,
        borrowerId: loan.borrowerId,
        borrowerName: loan.borrowerName,
        repaymentDate: payload.repaymentDate,
        principalComponent,
        interestComponent,
        totalPayment,
        remainingPrincipalAfter,
        paymentMethod: payload.paymentMethod,
        referenceNumber: payload.referenceNumber.trim() || `DEMO-${Date.now().toString().slice(-6)}`,
        notes: payload.notes?.trim() || '',
        createdAt: new Date().toISOString(),
      };

      const updatedLoan: Loan = {
        ...loan,
        principalRepaid: loan.principalRepaid + principalComponent,
        interestCollected: loan.interestCollected + interestComponent,
        totalRepaymentReceived: loan.totalRepaymentReceived + totalPayment,
        outstandingPrincipal: remainingPrincipalAfter,
        status: remainingPrincipalAfter === 0 ? 'closed' : loan.status === 'overdue' && totalPayment > 0 ? 'active' : loan.status,
        daysOverdue: remainingPrincipalAfter === 0 || loan.status === 'overdue' ? undefined : loan.daysOverdue,
      };

      store.repayments = [repayment, ...store.repayments];
      store.loans[loanIdx] = updatedLoan;
      store.borrowers = syncBorrowerAggregates(store.borrowers, store.loans);
      store.activities = [
        {
          id: `ACT-${Date.now()}`,
          loanId: loan.id,
          borrowerName: loan.borrowerName,
          title: remainingPrincipalAfter === 0 ? 'Loan settled in full' : 'Repayment recorded',
          description: `Principal ${principalComponent} + Interest ${interestComponent} (${payload.paymentMethod.replace('_', ' ')}).`,
          timestamp: new Date().toISOString(),
          category: 'repayment',
          amount: totalPayment,
        },
        ...store.activities,
      ];

      return { repayment: clone(repayment), updatedLoan: clone(updatedLoan) };
    },
  },

  reminders: {
    async list(): Promise<Reminder[]> {
      await delay(80);
      return clone(store.reminders);
    },
    async updatePreferences(prefs: ReminderPreferences): Promise<ReminderPreferences> {
      await delay(120);
      store.reminderPreferences = clone(prefs);
      return clone(store.reminderPreferences);
    },
    async markSent(id: string): Promise<Reminder> {
      await delay(140);
      const idx = store.reminders.findIndex((r) => r.id === id);
      if (idx === -1) throw new Error('Reminder not found.');
      const updated: Reminder = {
        ...store.reminders[idx],
        status: 'sent',
        sentAt: new Date().toISOString(),
        failureReason: undefined,
      };
      store.reminders[idx] = updated;
      return clone(updated);
    },
    async toggleChannel(id: string, channel: ReminderChannel): Promise<Reminder> {
      await delay(100);
      const idx = store.reminders.findIndex((r) => r.id === id);
      if (idx === -1) throw new Error('Reminder not found.');
      const updated: Reminder = {
        ...store.reminders[idx],
        channel,
      };
      store.reminders[idx] = updated;
      return clone(updated);
    },
  },

  borrowedLoans: {
    async list(): Promise<BorrowedLoan[]> {
      await delay(80);
      return clone(store.borrowedLoans);
    },
    async create(payload: CreateBorrowedLoanPayload): Promise<BorrowedLoan> {
      await delay(120);
      const next = store.borrowedLoans.length + 1;
      const created: BorrowedLoan = {
        id: `BLN-2026-${String(next).padStart(3, '0')}`,
        lenderName: payload.lenderName.trim(),
        loanCategory: payload.loanCategory,
        principal: payload.principal,
        outstandingPrincipal: payload.outstandingPrincipal,
        interestRate: payload.interestRate,
        interestType: payload.interestType,
        emiAmount: payload.emiAmount,
        nextDueDate: payload.nextDueDate,
        startDate: payload.startDate,
        status: payload.outstandingPrincipal === 0 ? 'closed' : 'active',
        notes: payload.notes?.trim() || '',
      };
      store.borrowedLoans = [created, ...store.borrowedLoans];
      return clone(created);
    },
    async update(id: string, payload: Partial<CreateBorrowedLoanPayload> & { status?: BorrowedLoan['status'] }): Promise<BorrowedLoan> {
      await delay(120);
      const idx = store.borrowedLoans.findIndex((b) => b.id === id);
      if (idx === -1) throw new Error('Loan record not found.');
      const updated = { ...store.borrowedLoans[idx], ...payload };
      store.borrowedLoans[idx] = updated;
      return clone(updated);
    },
    async recordEmi(id: string, principalPaid: number): Promise<BorrowedLoan> {
      await delay(120);
      const idx = store.borrowedLoans.findIndex((b) => b.id === id);
      if (idx === -1) throw new Error('Loan record not found.');
      const existing = store.borrowedLoans[idx];
      const nextBalance = Math.max(0, existing.outstandingPrincipal - principalPaid);
      const updated: BorrowedLoan = {
        ...existing,
        outstandingPrincipal: nextBalance,
        status: nextBalance === 0 ? 'closed' : existing.status,
        emiAmount: nextBalance === 0 ? 0 : existing.emiAmount,
      };
      store.borrowedLoans[idx] = updated;
      return clone(updated);
    },
  },

  spends: {
    async list(): Promise<Spend[]> {
      await delay(80);
      return clone(store.spends);
    },
    async create(payload: CreateSpendPayload): Promise<Spend> {
      await delay(100);
      const created: Spend = {
        id: `SPD-${String(store.spends.length + 1).padStart(3, '0')}-${Date.now().toString().slice(-2)}`,
        date: payload.date,
        merchant: payload.merchant.trim(),
        category: payload.category,
        amount: payload.amount,
        paymentMethod: payload.paymentMethod,
        notes: payload.notes?.trim() || '',
      };
      store.spends = [created, ...store.spends];
      return clone(created);
    },
    async remove(id: string): Promise<void> {
      await delay(80);
      store.spends = store.spends.filter((s) => s.id !== id);
    },
  },

  reports: {
    async requestExport(reportType: ReportType, format: 'pdf' | 'xlsx'): Promise<{ message: string; endpoint: string }> {
      await delay(120);
      const endpoint = `/api/v1/reports/${reportType}/export?format=${format}`;
      return {
        message:
          format === 'pdf'
            ? 'Opening printable PDF summary.'
            : 'Spreadsheet exported successfully.',
        endpoint,
      };
    },
  },
};

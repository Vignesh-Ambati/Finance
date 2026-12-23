export type InterestType = 'simple' | 'reducing_balance' | 'compound';

export type InterestFrequency = 'monthly' | 'quarterly' | 'annually';

export type RepaymentFrequency = 'monthly' | 'biweekly' | 'quarterly' | 'lump_sum';

export type LoanStatus = 'active' | 'overdue' | 'closed';

export type PaymentMethod = 'bank_transfer' | 'upi' | 'cash' | 'cheque';

export type ReminderChannel = 'email' | 'whatsapp';

export type ReminderStatus = 'upcoming' | 'sent' | 'failed' | 'overdue';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export type AppRoute =
  | 'dashboard'
  | 'loans'
  | 'loan-details'
  | 'borrowers'
  | 'repayments'
  | 'reminders'
  | 'borrowed-loans'
  | 'spends'
  | 'reports'
  | 'settings';

export type AuthView = 'login' | 'register' | 'forgot-password' | 'reset-password';

export type SpendCategory =
  | 'housing'
  | 'groceries'
  | 'utilities'
  | 'transport'
  | 'dining'
  | 'healthcare'
  | 'subscriptions'
  | 'shopping'
  | 'other';

export interface BorrowedLoan {
  id: string;
  lenderName: string;
  loanCategory: 'home' | 'vehicle' | 'personal' | 'education' | 'business' | 'credit';
  principal: number;
  outstandingPrincipal: number;
  interestRate: number;
  interestType: InterestType;
  emiAmount: number;
  nextDueDate: string;
  startDate: string;
  status: LoanStatus;
  notes?: string;
}

export interface CreateBorrowedLoanPayload {
  lenderName: string;
  loanCategory: BorrowedLoan['loanCategory'];
  principal: number;
  outstandingPrincipal: number;
  interestRate: number;
  interestType: InterestType;
  emiAmount: number;
  nextDueDate: string;
  startDate: string;
  notes?: string;
}

export interface Spend {
  id: string;
  date: string;
  merchant: string;
  category: SpendCategory;
  amount: number;
  paymentMethod: PaymentMethod | 'credit_card' | 'debit_card';
  notes?: string;
}

export interface CreateSpendPayload {
  date: string;
  merchant: string;
  category: SpendCategory;
  amount: number;
  paymentMethod: Spend['paymentMethod'];
  notes?: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  currency: CurrencyCode;
  timezone: string;
  organization?: string;
  monthlySpendBudget: number;
}

export interface Borrower {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  address?: string;
  notes?: string;
  activeLoanCount: number;
  totalLent: number;
  outstandingBalance: number;
  createdAt: string;
}

export interface Loan {
  id: string;
  borrowerId: string;
  borrowerName: string;
  principal: number;
  interestRate: number;
  interestType: InterestType;
  interestFrequency: InterestFrequency;
  loanDate: string;
  firstRepaymentDate: string;
  repaymentFrequency: RepaymentFrequency;
  nextDueDate: string;
  nextDueAmount: number;
  outstandingPrincipal: number;
  principalRepaid: number;
  interestCollected: number;
  totalRepaymentReceived: number;
  status: LoanStatus;
  daysOverdue?: number;
  notes?: string;
  createdAt: string;
}

export interface Repayment {
  id: string;
  loanId: string;
  borrowerId: string;
  borrowerName: string;
  repaymentDate: string;
  principalComponent: number;
  interestComponent: number;
  totalPayment: number;
  remainingPrincipalAfter: number;
  paymentMethod: PaymentMethod;
  referenceNumber: string;
  notes?: string;
  createdAt: string;
}

export interface LoanSchedule {
  id: string;
  loanId: string;
  installmentNumber: number;
  dueDate: string;
  principalDue: number;
  interestDue: number;
  totalDue: number;
  remainingPrincipal: number;
  status: 'paid' | 'upcoming' | 'overdue';
  paidDate?: string;
}

export interface Reminder {
  id: string;
  loanId: string;
  borrowerId: string;
  borrowerName: string;
  dueDate: string;
  scheduledFor: string;
  sentAt?: string;
  channel: ReminderChannel;
  status: ReminderStatus;
  amountDue: number;
  triggerRule: '3_days_before' | 'on_due_date' | '3_days_after' | 'monthly_overdue';
  recipient: string;
  failureReason?: string;
  messagePreview: string;
}

export interface ReminderPreferences {
  emailEnabled: boolean;
  whatsappEnabled: boolean;
  threeDaysBefore: boolean;
  onDueDate: boolean;
  threeDaysAfter: boolean;
  monthlyOverdue: boolean;
}

export interface ActivityItem {
  id: string;
  loanId?: string;
  borrowerName: string;
  title: string;
  description: string;
  timestamp: string;
  category: 'repayment' | 'loan' | 'reminder' | 'borrower';
  amount?: number;
}

export interface MonthlyCollectionPoint {
  month: string;
  label: string;
  principal: number;
  interest: number;
  total: number;
}

export interface FinancialSummary {
  totalLent: number;
  totalOutstandingPrincipal: number;
  totalInterestCollected: number;
  totalPrincipalRepaid: number;
  activeLoansCount: number;
  overdueLoansCount: number;
  closedLoansCount: number;
  upcomingCollectionsAmount: number;
  upcomingCollectionsCount: number;
  overdueAmount: number;
}

export interface CreateLoanPayload {
  borrowerId: string;
  principal: number;
  interestRate: number;
  interestType: InterestType;
  interestFrequency: InterestFrequency;
  loanDate: string;
  firstRepaymentDate: string;
  repaymentFrequency: RepaymentFrequency;
  notes?: string;
}

export interface UpdateLoanPayload extends Partial<CreateLoanPayload> {
  status?: LoanStatus;
}

export interface CreateBorrowerPayload {
  fullName: string;
  phone: string;
  email: string;
  address?: string;
  notes?: string;
}

export interface CreateRepaymentPayload {
  loanId: string;
  repaymentDate: string;
  principalComponent: number;
  interestComponent: number;
  paymentMethod: PaymentMethod;
  referenceNumber: string;
  notes?: string;
}

export type ReportType =
  | 'outstanding_loans'
  | 'borrower_wise'
  | 'monthly_repayments'
  | 'interest_collection'
  | 'overdue_loans'
  | 'complete_history'
  | 'my_loans'
  | 'spends_summary';

export type DateRangeFilter = 'all' | '30d' | '90d' | 'ytd' | '2026';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

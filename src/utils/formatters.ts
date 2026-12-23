import type {
  BorrowedLoan,
  CurrencyCode,
  InterestFrequency,
  InterestType,
  LoanStatus,
  PaymentMethod,
  ReminderChannel,
  ReminderStatus,
  RepaymentFrequency,
  Spend,
  SpendCategory,
} from '../types';

const LOCALE_MAP: Record<CurrencyCode, string> = {
  INR: 'en-IN',
  USD: 'en-US',
  EUR: 'de-DE',
  GBP: 'en-GB',
};

export function formatCurrency(amount: number, currency: CurrencyCode = 'INR'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat(LOCALE_MAP[currency], {
    style: 'currency',
    currency,
    maximumFractionDigits: safe % 1 === 0 ? 0 : 2,
    minimumFractionDigits: safe % 1 === 0 ? 0 : 2,
  }).format(safe);
}

export function formatCompactCurrency(amount: number, currency: CurrencyCode = 'INR'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const symbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '£';
  if (currency === 'INR') {
    if (Math.abs(safe) >= 10000000) return `${symbol}${(safe / 10000000).toFixed(2)}Cr`;
    if (Math.abs(safe) >= 100000) return `${symbol}${(safe / 100000).toFixed(2)}L`;
    if (Math.abs(safe) >= 1000) return `${symbol}${(safe / 1000).toFixed(0)}K`;
    return `${symbol}${safe.toFixed(0)}`;
  }
  if (Math.abs(safe) >= 1000000) return `${symbol}${(safe / 1000000).toFixed(2)}M`;
  if (Math.abs(safe) >= 1000) return `${symbol}${(safe / 1000).toFixed(1)}K`;
  return `${symbol}${safe.toFixed(0)}`;
}

export function formatDate(isoDate: string): string {
  if (!isoDate) return '—';
  const parsed = new Date(isoDate.length === 10 ? `${isoDate}T00:00:00` : isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function formatDateTime(isoTimestamp: string): string {
  if (!isoTimestamp) return '—';
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return isoTimestamp;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

export function formatRate(rate: number): string {
  return `${rate.toFixed(2).replace(/\.00$/, '.0')}% p.a.`;
}

export function labelInterestType(type: InterestType): string {
  switch (type) {
    case 'simple':
      return 'Simple Interest';
    case 'reducing_balance':
      return 'Reducing Balance';
    case 'compound':
      return 'Compound Interest';
  }
}

export function labelInterestFrequency(freq: InterestFrequency): string {
  switch (freq) {
    case 'monthly':
      return 'Monthly';
    case 'quarterly':
      return 'Quarterly';
    case 'annually':
      return 'Annually';
  }
}

export function labelRepaymentFrequency(freq: RepaymentFrequency): string {
  switch (freq) {
    case 'monthly':
      return 'Monthly';
    case 'biweekly':
      return 'Bi-weekly';
    case 'quarterly':
      return 'Quarterly';
    case 'lump_sum':
      return 'Lump sum';
  }
}

export function labelLoanStatus(status: LoanStatus): string {
  switch (status) {
    case 'active':
      return 'Active';
    case 'overdue':
      return 'Overdue';
    case 'closed':
      return 'Closed';
  }
}

export function labelPaymentMethod(method: PaymentMethod): string {
  switch (method) {
    case 'bank_transfer':
      return 'Bank Transfer';
    case 'upi':
      return 'UPI';
    case 'cash':
      return 'Cash';
    case 'cheque':
      return 'Cheque';
  }
}

export function labelReminderChannel(channel: ReminderChannel): string {
  return channel === 'email' ? 'Email' : 'WhatsApp';
}

export function labelReminderStatus(status: ReminderStatus): string {
  switch (status) {
    case 'upcoming':
      return 'Upcoming';
    case 'sent':
      return 'Sent';
    case 'failed':
      return 'Failed';
    case 'overdue':
      return 'Overdue';
  }
}

export function labelTriggerRule(rule: '3_days_before' | 'on_due_date' | '3_days_after' | 'monthly_overdue'): string {
  switch (rule) {
    case '3_days_before':
      return '3 days before due';
    case 'on_due_date':
      return 'On due date';
    case '3_days_after':
      return '3 days after due';
    case 'monthly_overdue':
      return 'Monthly overdue';
  }
}

export function labelLoanCategory(category: BorrowedLoan['loanCategory']): string {
  switch (category) {
    case 'home':
      return 'Home Loan';
    case 'vehicle':
      return 'Vehicle Loan';
    case 'personal':
      return 'Personal Loan';
    case 'education':
      return 'Education Loan';
    case 'business':
      return 'Business Loan';
    case 'credit':
      return 'Credit Line';
  }
}

export function labelSpendCategory(category: SpendCategory): string {
  switch (category) {
    case 'housing':
      return 'Housing';
    case 'groceries':
      return 'Groceries';
    case 'utilities':
      return 'Utilities';
    case 'transport':
      return 'Transport';
    case 'dining':
      return 'Dining';
    case 'healthcare':
      return 'Healthcare';
    case 'subscriptions':
      return 'Subscriptions';
    case 'shopping':
      return 'Shopping';
    case 'other':
      return 'Other';
  }
}

export function labelSpendPaymentMethod(method: Spend['paymentMethod']): string {
  switch (method) {
    case 'credit_card':
      return 'Credit Card';
    case 'debit_card':
      return 'Debit Card';
    default:
      return labelPaymentMethod(method);
  }
}

export function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>): void {
  const escapeCell = (value: string | number) => {
    const str = String(value ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvLines = [headers.map(escapeCell).join(','), ...rows.map((row) => row.map(escapeCell).join(','))];
  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

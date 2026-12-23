import { useEffect, useState, type FormEvent } from 'react';
import type { CreateRepaymentPayload, CurrencyCode, Loan, PaymentMethod } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { Modal } from '../common/Modal';

interface RepaymentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  loans: Loan[];
  currency: CurrencyCode;
  preselectedLoanId?: string;
  onSubmit: (payload: CreateRepaymentPayload) => Promise<void>;
}

interface FormErrors {
  loanId?: string;
  repaymentDate?: string;
  amount?: string;
  principalComponent?: string;
}

export function RepaymentFormModal({
  isOpen,
  onClose,
  loans,
  currency,
  preselectedLoanId,
  onSubmit,
}: RepaymentFormModalProps) {
  const openLoans = loans.filter((l) => l.status !== 'closed');
  const [loanId, setLoanId] = useState('');
  const [repaymentDate, setRepaymentDate] = useState('2026-12-22');
  const [principalComponent, setPrincipalComponent] = useState('');
  const [interestComponent, setInterestComponent] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const defaultLoan = preselectedLoanId ?? openLoans[0]?.id ?? '';
    setLoanId(defaultLoan);
    setRepaymentDate('2026-12-22');
    setPrincipalComponent('');
    setInterestComponent('');
    setPaymentMethod('upi');
    setReferenceNumber('');
    setNotes('');
    setErrors({});
  }, [isOpen, preselectedLoanId]);

  const selectedLoan = loans.find((l) => l.id === loanId);
  const pNum = Math.max(0, Number(principalComponent) || 0);
  const iNum = Math.max(0, Number(interestComponent) || 0);
  const totalPayment = pNum + iNum;
  const remainingPrincipal = selectedLoan ? Math.max(0, selectedLoan.outstandingPrincipal - pNum) : 0;

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!loanId) next.loanId = 'Select a loan.';
    if (!repaymentDate) next.repaymentDate = 'Select a repayment date.';
    if (pNum <= 0 && iNum <= 0) {
      next.amount = 'Enter a principal or interest amount greater than zero.';
    }
    if (selectedLoan && pNum > selectedLoan.outstandingPrincipal) {
      next.principalComponent = `Principal repaid cannot exceed current outstanding balance (${formatCurrency(
        selectedLoan.outstandingPrincipal,
        currency
      )}).`;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit({
        loanId,
        repaymentDate,
        principalComponent: pNum,
        interestComponent: iNum,
        paymentMethod,
        referenceNumber: referenceNumber.trim(),
        notes: notes.trim(),
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record repayment"
      subtitle="Enter principal and interest components separately for accurate ledger reporting."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="repay-loan" className="block text-sm font-medium text-slate-700">
              Loan
            </label>
            <select
              id="repay-loan"
              value={loanId}
              onChange={(e) => setLoanId(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="">Select open loan</option>
              {openLoans.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.id} — {l.borrowerName} (Bal: {formatCurrency(l.outstandingPrincipal, currency)})
                </option>
              ))}
            </select>
            {errors.loanId ? <p className="mt-1 text-xs text-red-600">{errors.loanId}</p> : null}
          </div>

          <div>
            <label htmlFor="repay-date" className="block text-sm font-medium text-slate-700">
              Repayment date
            </label>
            <input
              id="repay-date"
              type="date"
              value={repaymentDate}
              onChange={(e) => setRepaymentDate(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            {errors.repaymentDate ? <p className="mt-1 text-xs text-red-600">{errors.repaymentDate}</p> : null}
          </div>

          <div>
            <label htmlFor="repay-method" className="block text-sm font-medium text-slate-700">
              Payment method
            </label>
            <select
              id="repay-method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="upi">UPI</option>
              <option value="bank_transfer">Bank Transfer (NEFT/RTGS/IMPS)</option>
              <option value="cash">Cash</option>
              <option value="cheque">Cheque</option>
            </select>
          </div>

          <div>
            <label htmlFor="repay-principal" className="block text-sm font-medium text-slate-700">
              Principal component
            </label>
            <input
              id="repay-principal"
              type="number"
              min="0"
              step="any"
              placeholder="0"
              value={principalComponent}
              onChange={(e) => setPrincipalComponent(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none"
            />
            {errors.principalComponent ? (
              <p className="mt-1 text-xs text-red-600">{errors.principalComponent}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="repay-interest" className="block text-sm font-medium text-slate-700">
              Interest component
            </label>
            <input
              id="repay-interest"
              type="number"
              min="0"
              step="any"
              placeholder="0"
              value={interestComponent}
              onChange={(e) => setInterestComponent(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none"
            />
          </div>

          {errors.amount ? <p className="sm:col-span-2 text-xs text-red-600">{errors.amount}</p> : null}

          <div className="sm:col-span-2">
            <label htmlFor="repay-ref" className="block text-sm font-medium text-slate-700">
              Reference number (optional)
            </label>
            <input
              id="repay-ref"
              type="text"
              placeholder="e.g. UPI635612349012 or NEFT reference"
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="repay-notes" className="block text-sm font-medium text-slate-700">
              Notes (optional)
            </label>
            <textarea
              id="repay-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Partial settlement details or remarks..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Explicit Component Split Preview */}
        <div className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-slate-500">Total payment</p>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {formatCurrency(totalPayment, currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Principal repaid</p>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {formatCurrency(pNum, currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Interest collected</p>
            <p className="mt-1 font-mono text-sm font-semibold text-emerald-700 tabular-nums">
              {formatCurrency(iNum, currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Remaining principal</p>
            <p className="mt-1 font-mono text-sm font-semibold text-blue-700 tabular-nums">
              {selectedLoan ? formatCurrency(remainingPrincipal, currency) : '—'}
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="min-h-[42px] rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? 'Recording...' : 'Save repayment'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

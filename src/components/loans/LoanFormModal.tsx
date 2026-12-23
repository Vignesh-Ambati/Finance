import { useEffect, useState, type FormEvent } from 'react';
import type {
  Borrower,
  CreateLoanPayload,
  InterestFrequency,
  InterestType,
  Loan,
  RepaymentFrequency,
} from '../../types';
import { Modal } from '../common/Modal';

interface LoanFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  borrowers: Borrower[];
  editingLoan?: Loan | null;
  onSubmit: (payload: CreateLoanPayload, loanId?: string) => Promise<void>;
}

interface FormErrors {
  borrowerId?: string;
  principal?: string;
  interestRate?: string;
  loanDate?: string;
  firstRepaymentDate?: string;
}

export function LoanFormModal({
  isOpen,
  onClose,
  borrowers,
  editingLoan,
  onSubmit,
}: LoanFormModalProps) {
  const [borrowerId, setBorrowerId] = useState('');
  const [principal, setPrincipal] = useState('');
  const [interestRate, setInterestRate] = useState('');
  const [interestType, setInterestType] = useState<InterestType>('reducing_balance');
  const [interestFrequency, setInterestFrequency] = useState<InterestFrequency>('monthly');
  const [loanDate, setLoanDate] = useState('2026-12-22');
  const [firstRepaymentDate, setFirstRepaymentDate] = useState('2027-01-22');
  const [repaymentFrequency, setRepaymentFrequency] = useState<RepaymentFrequency>('monthly');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingLoan) {
      setBorrowerId(editingLoan.borrowerId);
      setPrincipal(String(editingLoan.principal));
      setInterestRate(String(editingLoan.interestRate));
      setInterestType(editingLoan.interestType);
      setInterestFrequency(editingLoan.interestFrequency);
      setLoanDate(editingLoan.loanDate);
      setFirstRepaymentDate(editingLoan.firstRepaymentDate);
      setRepaymentFrequency(editingLoan.repaymentFrequency);
      setNotes(editingLoan.notes ?? '');
    } else {
      setBorrowerId(borrowers[0]?.id ?? '');
      setPrincipal('');
      setInterestRate('');
      setInterestType('reducing_balance');
      setInterestFrequency('monthly');
      setLoanDate('2026-12-22');
      setFirstRepaymentDate('2027-01-22');
      setRepaymentFrequency('monthly');
      setNotes('');
    }
    setErrors({});
  }, [isOpen, editingLoan, borrowers]);

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!borrowerId) next.borrowerId = 'Select a borrower.';
    const pVal = Number(principal);
    if (!principal.trim() || Number.isNaN(pVal) || pVal <= 0) {
      next.principal = 'Enter a principal amount greater than zero.';
    }
    const rVal = Number(interestRate);
    if (!interestRate.trim() || Number.isNaN(rVal) || rVal < 0 || rVal > 100) {
      next.interestRate = 'Enter an annual rate between 0 and 100.';
    }
    if (!loanDate) next.loanDate = 'Select a loan disbursement date.';
    if (!firstRepaymentDate) {
      next.firstRepaymentDate = 'Select the first repayment date.';
    } else if (loanDate && firstRepaymentDate < loanDate) {
      next.firstRepaymentDate = 'First repayment cannot precede the loan date.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit(
        {
          borrowerId,
          principal: Number(principal),
          interestRate: Number(interestRate),
          interestType,
          interestFrequency,
          loanDate,
          firstRepaymentDate,
          repaymentFrequency,
          notes: notes.trim(),
        },
        editingLoan?.id
      );
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingLoan ? `Edit lend ${editingLoan.id}` : 'Register new lend'}
      subtitle="Specify principal, interest method, and repayment dates."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="loan-borrower" className="block text-sm font-medium text-slate-700">
              Borrower
            </label>
            <select
              id="loan-borrower"
              value={borrowerId}
              onChange={(e) => setBorrowerId(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="">Select borrower</option>
              {borrowers.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.fullName} ({b.phone})
                </option>
              ))}
            </select>
            {errors.borrowerId ? <p className="mt-1 text-xs text-red-600">{errors.borrowerId}</p> : null}
          </div>

          <div>
            <label htmlFor="loan-principal" className="block text-sm font-medium text-slate-700">
              Principal amount
            </label>
            <input
              id="loan-principal"
              type="number"
              min="1"
              step="any"
              placeholder="e.g. 150000"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none"
            />
            {errors.principal ? <p className="mt-1 text-xs text-red-600">{errors.principal}</p> : null}
          </div>

          <div>
            <label htmlFor="loan-rate" className="block text-sm font-medium text-slate-700">
              Annual interest rate (%)
            </label>
            <input
              id="loan-rate"
              type="number"
              min="0"
              max="100"
              step="0.1"
              placeholder="e.g. 12.0"
              value={interestRate}
              onChange={(e) => setInterestRate(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none"
            />
            {errors.interestRate ? <p className="mt-1 text-xs text-red-600">{errors.interestRate}</p> : null}
          </div>

          <div>
            <label htmlFor="loan-interest-type" className="block text-sm font-medium text-slate-700">
              Interest method
            </label>
            <select
              id="loan-interest-type"
              value={interestType}
              onChange={(e) => setInterestType(e.target.value as InterestType)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="simple">Simple interest</option>
              <option value="reducing_balance">Reducing balance</option>
              <option value="compound">Compound interest</option>
            </select>
          </div>

          <div>
            <label htmlFor="loan-interest-freq" className="block text-sm font-medium text-slate-700">
              Interest frequency
            </label>
            <select
              id="loan-interest-freq"
              value={interestFrequency}
              onChange={(e) => setInterestFrequency(e.target.value as InterestFrequency)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="annually">Annually</option>
            </select>
          </div>

          <div>
            <label htmlFor="loan-date" className="block text-sm font-medium text-slate-700">
              Loan date
            </label>
            <input
              id="loan-date"
              type="date"
              value={loanDate}
              onChange={(e) => setLoanDate(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            {errors.loanDate ? <p className="mt-1 text-xs text-red-600">{errors.loanDate}</p> : null}
          </div>

          <div>
            <label htmlFor="loan-first-due" className="block text-sm font-medium text-slate-700">
              First repayment date
            </label>
            <input
              id="loan-first-due"
              type="date"
              value={firstRepaymentDate}
              onChange={(e) => setFirstRepaymentDate(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            {errors.firstRepaymentDate ? (
              <p className="mt-1 text-xs text-red-600">{errors.firstRepaymentDate}</p>
            ) : null}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="loan-repayment-freq" className="block text-sm font-medium text-slate-700">
              Repayment frequency
            </label>
            <select
              id="loan-repayment-freq"
              value={repaymentFrequency}
              onChange={(e) => setRepaymentFrequency(e.target.value as RepaymentFrequency)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="monthly">Monthly</option>
              <option value="biweekly">Bi-weekly</option>
              <option value="quarterly">Quarterly</option>
              <option value="lump_sum">Lump sum</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="loan-notes" className="block text-sm font-medium text-slate-700">
              Notes (optional)
            </label>
            <textarea
              id="loan-notes"
              rows={3}
              placeholder="Purpose, collateral details, or repayment terms..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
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
            {submitting ? 'Saving...' : editingLoan ? 'Save changes' : 'Create lend'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

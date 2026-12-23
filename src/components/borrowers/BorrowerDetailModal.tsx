import { Mail, MapPin, Pencil, Phone } from 'lucide-react';
import type { Borrower, CurrencyCode, Loan } from '../../types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Modal } from '../common/Modal';
import { LoanStatusText } from '../common/StatusText';

interface BorrowerDetailModalProps {
  borrower: Borrower | null;
  loans: Loan[];
  currency: CurrencyCode;
  onClose: () => void;
  onEdit: (borrower: Borrower) => void;
  onViewLoan: (loanId: string) => void;
}

export function BorrowerDetailModal({
  borrower,
  loans,
  currency,
  onClose,
  onEdit,
  onViewLoan,
}: BorrowerDetailModalProps) {
  if (!borrower) return null;
  const borrowerLoans = loans.filter((l) => l.borrowerId === borrower.id);

  return (
    <Modal
      isOpen={Boolean(borrower)}
      onClose={onClose}
      title={borrower.fullName}
      subtitle={`Borrower ID: ${borrower.id}`}
      maxWidth="lg"
    >
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2 text-sm text-slate-600">
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-slate-400" aria-hidden="true" />
              <span className="font-mono">{borrower.phone}</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-slate-400" aria-hidden="true" />
              {borrower.email}
            </p>
            {borrower.address ? (
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
                {borrower.address}
              </p>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(borrower);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4 border-y border-slate-100 py-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">Active loans</p>
            <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
              {borrower.activeLoanCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Total lent</p>
            <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
              {formatCurrency(borrower.totalLent, currency)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Outstanding</p>
            <p className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
              {formatCurrency(borrower.outstandingBalance, currency)}
            </p>
          </div>
        </div>

        {borrower.notes ? (
          <div>
            <p className="text-xs font-semibold text-slate-500">Notes</p>
            <p className="mt-1 text-sm text-slate-700">{borrower.notes}</p>
          </div>
        ) : null}

        <div>
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Associated loans ({borrowerLoans.length})
          </h3>
          {borrowerLoans.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">No loans registered for this borrower yet.</p>
          ) : (
            <div className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
              {borrowerLoans.map((loan) => (
                <div key={loan.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onViewLoan(loan.id);
                      }}
                      className="font-mono font-medium text-blue-700 hover:underline"
                    >
                      {loan.id}
                    </button>
                    <p className="text-xs text-slate-500">
                      Issued {formatDate(loan.loanDate)} · Principal {formatCurrency(loan.principal, currency)}
                    </p>
                  </div>
                  <div className="text-right">
                    <LoanStatusText status={loan.status} />
                    <p className="mt-0.5 font-mono text-xs text-slate-600 tabular-nums">
                      Bal: {formatCurrency(loan.outstandingPrincipal, currency)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

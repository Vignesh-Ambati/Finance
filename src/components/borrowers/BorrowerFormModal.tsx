import { useEffect, useState, type FormEvent } from 'react';
import type { Borrower, CreateBorrowerPayload } from '../../types';
import { Modal } from '../common/Modal';

interface BorrowerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingBorrower?: Borrower | null;
  onSubmit: (payload: CreateBorrowerPayload, borrowerId?: string) => Promise<void>;
}

interface Errors {
  fullName?: string;
  phone?: string;
  email?: string;
}

export function BorrowerFormModal({
  isOpen,
  onClose,
  editingBorrower,
  onSubmit,
}: BorrowerFormModalProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingBorrower) {
      setFullName(editingBorrower.fullName);
      setPhone(editingBorrower.phone);
      setEmail(editingBorrower.email);
      setAddress(editingBorrower.address ?? '');
      setNotes(editingBorrower.notes ?? '');
    } else {
      setFullName('');
      setPhone('');
      setEmail('');
      setAddress('');
      setNotes('');
    }
    setErrors({});
  }, [isOpen, editingBorrower]);

  const validate = (): boolean => {
    const next: Errors = {};
    if (!fullName.trim()) next.fullName = 'Full name is required.';
    if (!phone.trim() || phone.trim().length < 7) next.phone = 'Enter a valid phone number.';
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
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
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          address: address.trim(),
          notes: notes.trim(),
        },
        editingBorrower?.id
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
      title={editingBorrower ? 'Edit borrower' : 'Add borrower'}
      subtitle="Maintain contact details for loan schedules and payment reminders."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="borrower-name" className="block text-sm font-medium text-slate-700">
            Full name
          </label>
          <input
            id="borrower-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Neha Verma"
            className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
          {errors.fullName ? <p className="mt-1 text-xs text-red-600">{errors.fullName}</p> : null}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="borrower-phone" className="block text-sm font-medium text-slate-700">
              Phone number
            </label>
            <input
              id="borrower-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98200 00000"
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            {errors.phone ? <p className="mt-1 text-xs text-red-600">{errors.phone}</p> : null}
          </div>

          <div>
            <label htmlFor="borrower-email" className="block text-sm font-medium text-slate-700">
              Email address
            </label>
            <input
              id="borrower-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.in"
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
            {errors.email ? <p className="mt-1 text-xs text-red-600">{errors.email}</p> : null}
          </div>
        </div>

        <div>
          <label htmlFor="borrower-address" className="block text-sm font-medium text-slate-700">
            Address (optional)
          </label>
          <input
            id="borrower-address"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Area, city, PIN"
            className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="borrower-notes" className="block text-sm font-medium text-slate-700">
            Notes (optional)
          </label>
          <textarea
            id="borrower-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Preferred payment method, reminder channel notes..."
            className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />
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
            {submitting ? 'Saving...' : editingBorrower ? 'Save changes' : 'Add borrower'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

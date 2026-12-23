import { useMemo, useState } from 'react';
import { Bell, Mail, MessageSquare, RotateCw, Send } from 'lucide-react';
import type {
  CurrencyCode,
  Reminder,
  ReminderChannel,
  ReminderPreferences,
  ReminderStatus,
} from '../types';
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  labelTriggerRule,
} from '../utils/formatters';
import {
  applyReminderChannelMode,
  applyReminderTimingMode,
  getReminderChannelMode,
  getReminderTimingMode,
  REMINDER_CHANNEL_OPTIONS,
  REMINDER_TIMING_OPTIONS,
  type ReminderChannelMode,
  type ReminderTimingMode,
} from '../utils/reminderPrefs';
import { EmptyState } from '../components/common/EmptyState';
import { ReminderStatusText } from '../components/common/StatusText';

interface RemindersPageProps {
  reminders: Reminder[];
  preferences: ReminderPreferences;
  currency: CurrencyCode;
  embedded?: boolean;
  onUpdatePreferences: (prefs: ReminderPreferences) => Promise<void>;
  onMarkSent: (id: string) => Promise<void>;
  onToggleChannel: (id: string, channel: ReminderChannel) => Promise<void>;
  onViewLoan: (loanId: string) => void;
}

const STATUS_TABS: Array<{ id: ReminderStatus | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'sent', label: 'Sent' },
  { id: 'failed', label: 'Failed' },
];

export function RemindersPage({
  reminders,
  preferences,
  currency,
  embedded = false,
  onUpdatePreferences,
  onMarkSent,
  onToggleChannel,
  onViewLoan,
}: RemindersPageProps) {
  const [activeTab, setActiveTab] = useState<ReminderStatus | 'all'>('upcoming');
  const [savingPrefs, setSavingPrefs] = useState(false);

  const counts = useMemo(
    () => ({
      all: reminders.length,
      upcoming: reminders.filter((r) => r.status === 'upcoming').length,
      overdue: reminders.filter((r) => r.status === 'overdue').length,
      sent: reminders.filter((r) => r.status === 'sent').length,
      failed: reminders.filter((r) => r.status === 'failed').length,
    }),
    [reminders]
  );

  const visibleReminders = useMemo(() => {
    const list = activeTab === 'all' ? reminders : reminders.filter((r) => r.status === activeTab);
    return [...list].sort((a, b) => a.scheduledFor.localeCompare(b.scheduledFor));
  }, [reminders, activeTab]);

  const handleChannelModeChange = async (mode: ReminderChannelMode) => {
    setSavingPrefs(true);
    try {
      await onUpdatePreferences(applyReminderChannelMode(preferences, mode));
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleTimingModeChange = async (mode: ReminderTimingMode) => {
    setSavingPrefs(true);
    try {
      await onUpdatePreferences(applyReminderTimingMode(preferences, mode));
    } finally {
      setSavingPrefs(false);
    }
  };

  return (
    <div className="space-y-5">
      {!embedded ? (
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">Reminders</h2>
          <p className="mt-1 text-sm text-slate-500">
            Schedule rules and delivery log for automated Email and WhatsApp payment reminders
          </p>
        </div>
      ) : null}

      {/* Simple Preferences */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">Reminder settings</h3>
            <p className="text-xs text-slate-500">Pick how and when reminders are sent for upcoming and overdue accounts.</p>
          </div>
          {savingPrefs ? <span className="text-xs text-slate-500">Saving...</span> : null}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reminder-channel-select" className="block text-sm font-medium text-slate-700">
              Delivery method
            </label>
            <select
              id="reminder-channel-select"
              value={getReminderChannelMode(preferences)}
              onChange={(e) => handleChannelModeChange(e.target.value as ReminderChannelMode)}
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              {REMINDER_CHANNEL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="reminder-timing-select" className="block text-sm font-medium text-slate-700">
              When to remind
            </label>
            <select
              id="reminder-timing-select"
              value={getReminderTimingMode(preferences)}
              onChange={(e) => handleTimingModeChange(e.target.value as ReminderTimingMode)}
              className="mt-1.5 min-h-[42px] w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              {REMINDER_TIMING_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Queue / Log */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div role="tablist" aria-label="Reminder status filter" className="flex gap-1 overflow-x-auto border-b border-slate-200 px-4 pt-2">
          {STATUS_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 px-3 py-3 text-sm font-medium transition-colors whitespace-nowrap ${
                  active ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label} <span className="ml-1 font-mono text-xs text-slate-400 tabular-nums">{counts[tab.id]}</span>
              </button>
            );
          })}
        </div>

        {visibleReminders.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No reminders in this view"
            description="Scheduled notifications matching this status will appear here."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {visibleReminders.map((rem) => (
              <div key={rem.id} className="flex flex-col gap-3 p-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900">{rem.borrowerName}</span>
                    <button
                      type="button"
                      onClick={() => onViewLoan(rem.loanId)}
                      className="font-mono text-xs text-blue-700 hover:underline"
                    >
                      {rem.loanId}
                    </button>
                    <span className="text-slate-300" aria-hidden="true">·</span>
                    <ReminderStatusText status={rem.status} />
                  </div>
                  <p className="text-sm text-slate-600">{rem.messagePreview}</p>
                  <p className="text-xs text-slate-500">
                    {labelTriggerRule(rem.triggerRule)}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    Due {formatDate(rem.dueDate)}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span className="font-mono">{formatCurrency(rem.amountDue, currency)}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {rem.sentAt ? `Sent ${formatDateTime(rem.sentAt)}` : `Scheduled ${formatDateTime(rem.scheduledFor)}`}
                  </p>
                  {rem.failureReason ? (
                    <p className="text-xs font-medium text-red-700">Failure reason: {rem.failureReason}</p>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleChannel(rem.id, rem.channel === 'email' ? 'whatsapp' : 'email')}
                    aria-label={`Switch channel for ${rem.borrowerName} reminder`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    {rem.channel === 'email' ? (
                      <>
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        Email
                      </>
                    ) : (
                      <>
                        <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                        WhatsApp
                      </>
                    )}
                  </button>

                  {rem.status !== 'sent' ? (
                    <button
                      type="button"
                      onClick={() => onMarkSent(rem.id)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap"
                    >
                      {rem.status === 'failed' ? (
                        <>
                          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                          Retry
                        </>
                      ) : (
                        <>
                          <Send className="h-3.5 w-3.5" aria-hidden="true" />
                          Send now
                        </>
                      )}
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

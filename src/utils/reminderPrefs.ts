import type { ReminderPreferences } from '../types';

export type ReminderChannelMode = 'both' | 'email' | 'whatsapp' | 'off';
export type ReminderTimingMode = 'all' | 'due_and_overdue' | 'overdue_only' | 'before_due';

export function getReminderChannelMode(prefs: ReminderPreferences): ReminderChannelMode {
  if (prefs.emailEnabled && prefs.whatsappEnabled) return 'both';
  if (prefs.emailEnabled) return 'email';
  if (prefs.whatsappEnabled) return 'whatsapp';
  return 'off';
}

export function applyReminderChannelMode(
  prefs: ReminderPreferences,
  mode: ReminderChannelMode
): ReminderPreferences {
  return {
    ...prefs,
    emailEnabled: mode === 'both' || mode === 'email',
    whatsappEnabled: mode === 'both' || mode === 'whatsapp',
  };
}

export function getReminderTimingMode(prefs: ReminderPreferences): ReminderTimingMode {
  if (prefs.threeDaysBefore && prefs.onDueDate && prefs.monthlyOverdue) return 'all';
  if (!prefs.threeDaysBefore && prefs.onDueDate && prefs.monthlyOverdue) return 'due_and_overdue';
  if (!prefs.threeDaysBefore && !prefs.onDueDate) return 'overdue_only';
  return 'before_due';
}

export function applyReminderTimingMode(
  prefs: ReminderPreferences,
  mode: ReminderTimingMode
): ReminderPreferences {
  switch (mode) {
    case 'all':
      return {
        ...prefs,
        threeDaysBefore: true,
        onDueDate: true,
        threeDaysAfter: true,
        monthlyOverdue: true,
      };
    case 'due_and_overdue':
      return {
        ...prefs,
        threeDaysBefore: false,
        onDueDate: true,
        threeDaysAfter: true,
        monthlyOverdue: true,
      };
    case 'overdue_only':
      return {
        ...prefs,
        threeDaysBefore: false,
        onDueDate: false,
        threeDaysAfter: true,
        monthlyOverdue: true,
      };
    case 'before_due':
      return {
        ...prefs,
        threeDaysBefore: true,
        onDueDate: true,
        threeDaysAfter: false,
        monthlyOverdue: false,
      };
  }
}

export const REMINDER_CHANNEL_OPTIONS: Array<{ value: ReminderChannelMode; label: string }> = [
  { value: 'both', label: 'Email and WhatsApp' },
  { value: 'email', label: 'Email only' },
  { value: 'whatsapp', label: 'WhatsApp only' },
  { value: 'off', label: 'Paused (Off)' },
];

export const REMINDER_TIMING_OPTIONS: Array<{ value: ReminderTimingMode; label: string }> = [
  { value: 'all', label: 'Before due date, on due date, and overdue' },
  { value: 'due_and_overdue', label: 'On due date and when overdue' },
  { value: 'overdue_only', label: 'Only when overdue' },
  { value: 'before_due', label: 'Before and on due date only' },
];

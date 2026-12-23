import { useEffect, useState, type FormEvent } from 'react';
import { LogOut, Save } from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';
import type { CurrencyCode, ReminderPreferences, User } from '../types';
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
import { PWAInstallButton } from '../components/common/PWAInstallButton';

interface SettingsPageProps {
  user: User;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  reminderPreferences: ReminderPreferences;
  onUpdateProfile: (
    patch: Partial<
      Pick<
        User,
        'fullName' | 'email' | 'phone' | 'currency' | 'timezone' | 'organization' | 'monthlySpendBudget'
      >
    >
  ) => Promise<void>;
  onUpdateReminderPreferences: (prefs: ReminderPreferences) => Promise<void>;
  onLogout: () => void;
}

export function SettingsPage({
  user,
  theme,
  onChangeTheme,
  reminderPreferences,
  onUpdateProfile,
  onUpdateReminderPreferences,
  onLogout,
}: SettingsPageProps) {
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [organization, setOrganization] = useState(user.organization ?? '');
  const [currency, setCurrency] = useState<CurrencyCode>(user.currency);
  const [timezone, setTimezone] = useState(user.timezone);
  const [monthlySpendBudget, setMonthlySpendBudget] = useState(String(user.monthlySpendBudget ?? 95000));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFullName(user.fullName);
    setEmail(user.email);
    setPhone(user.phone);
    setOrganization(user.organization ?? '');
    setCurrency(user.currency);
    setTimezone(user.timezone);
    setMonthlySpendBudget(String(user.monthlySpendBudget ?? 95000));
  }, [user]);

  const handleSaveProfile = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const parsedBudget = Number(monthlySpendBudget);
      await onUpdateProfile({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        organization: organization.trim(),
        currency,
        timezone,
        monthlySpendBudget: Number.isFinite(parsedBudget) && parsedBudget > 0 ? parsedBudget : user.monthlySpendBudget,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleChannelModeChange = async (mode: ReminderChannelMode) => {
    await onUpdateReminderPreferences(applyReminderChannelMode(reminderPreferences, mode));
  };

  const handleTimingModeChange = async (mode: ReminderTimingMode) => {
    await onUpdateReminderPreferences(applyReminderTimingMode(reminderPreferences, mode));
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">Settings</h2>
        <p className="mt-1 text-sm text-slate-500">
          Manage your profile, currency display, timezone, and reminder preferences.
        </p>
      </div>

      {/* Profile & Regional Preferences */}
      <form onSubmit={handleSaveProfile} className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <h3 className="font-display text-base font-semibold text-slate-900">Profile & display preferences</h3>
        <p className="mt-0.5 text-xs text-slate-500">Updates apply immediately across your session.</p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="settings-name" className="block text-sm font-medium text-slate-700">
              Full name
            </label>
            <input
              id="settings-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="settings-org" className="block text-sm font-medium text-slate-700">
              Workspace label
            </label>
            <input
              id="settings-org"
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="settings-email" className="block text-sm font-medium text-slate-700">
              Email address
            </label>
            <input
              id="settings-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="settings-phone" className="block text-sm font-medium text-slate-700">
              Phone number
            </label>
            <input
              id="settings-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="settings-currency" className="block text-sm font-medium text-slate-700">
              Currency preference
            </label>
            <select
              id="settings-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="INR">INR (₹) — Indian Rupee</option>
              <option value="USD">USD ($) — US Dollar</option>
              <option value="EUR">EUR (€) — Euro</option>
              <option value="GBP">GBP (£) — British Pound</option>
            </select>
          </div>

          <div>
            <label htmlFor="settings-timezone" className="block text-sm font-medium text-slate-700">
              Timezone
            </label>
            <select
              id="settings-timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="Asia/Kolkata">Asia/Kolkata (IST, UTC+05:30)</option>
              <option value="UTC">UTC</option>
              <option value="Europe/London">Europe/London</option>
              <option value="America/New_York">America/New_York</option>
            </select>
          </div>

          <div>
            <label htmlFor="settings-budget" className="block text-sm font-medium text-slate-700">
              Monthly spend budget ({currency})
            </label>
            <input
              id="settings-budget"
              type="number"
              min="1"
              value={monthlySpendBudget}
              onChange={(e) => setMonthlySpendBudget(e.target.value)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="settings-theme" className="block text-sm font-medium text-slate-700">
              Appearance
            </label>
            <select
              id="settings-theme"
              value={theme}
              onChange={(e) => onChangeTheme(e.target.value as ThemeMode)}
              className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
            >
              <option value="light">Light mode</option>
              <option value="dark">Dark mode</option>
            </select>
          </div>
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {saving ? 'Saving...' : 'Save preferences'}
          </button>
        </div>
      </form>

      {/* Reminder defaults */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <h3 className="font-display text-base font-semibold text-slate-900">Reminder preferences</h3>
        <p className="mt-0.5 text-xs text-slate-500">Choose how and when you want payment reminders sent.</p>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="settings-reminder-channel" className="block text-sm font-medium text-slate-700">
              Delivery method
            </label>
            <select
              id="settings-reminder-channel"
              value={getReminderChannelMode(reminderPreferences)}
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
            <label htmlFor="settings-reminder-timing" className="block text-sm font-medium text-slate-700">
              When to remind
            </label>
            <select
              id="settings-reminder-timing"
              value={getReminderTimingMode(reminderPreferences)}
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

      {/* App Install & Session */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900">Install on mobile or desktop</h3>
          <p className="mt-1 text-sm text-slate-500">
            Install Finance on your Android phone or desktop for quick access directly from your home screen.
          </p>
          <div className="mt-3">
            <PWAInstallButton variant="settings" />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-900">Account session</p>
            <p className="text-xs text-slate-500">Sign out of your Finance account on this device.</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 whitespace-nowrap"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Log out
          </button>
        </div>
      </section>
    </div>
  );
}

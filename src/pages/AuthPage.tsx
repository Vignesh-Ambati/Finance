import { useState, type FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { AuthView } from '../types';

interface AuthPageProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (fullName: string, email: string, password: string) => Promise<void>;
  onForgotPassword: (email: string) => Promise<string>;
  onResetPassword: (newPassword: string) => Promise<string>;
}

export function AuthPage({
  onLogin,
  onRegister,
  onForgotPassword,
  onResetPassword,
}: AuthPageProps) {
  const [view, setView] = useState<AuthView>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const switchView = (next: AuthView) => {
    setView(next);
    setError(null);
    setNotice(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (view === 'login') {
        await onLogin(email, password);
      } else if (view === 'register') {
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        await onRegister(fullName, email, password);
      } else if (view === 'forgot-password') {
        const message = await onForgotPassword(email);
        setNotice(message);
      } else if (view === 'reset-password') {
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        const message = await onResetPassword(password);
        setNotice(message);
        setView('login');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-slate-50 lg:grid-cols-2">
      {/* Left branding panel on desktop */}
      <div className="hidden flex-col justify-between bg-slate-900 p-12 text-slate-100 lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
            <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden="true">
              <rect x="6" y="5" width="5" height="22" rx="1.5" fill="#F8FAFC" />
              <rect x="6" y="5" width="20" height="5" rx="1.5" fill="#F8FAFC" />
              <rect x="6" y="14" width="14" height="4.5" rx="1.5" fill="#F8FAFC" />
              <rect x="19" y="20" width="7" height="7" rx="1.5" fill="#60A5FA" />
              <rect x="13" y="22.5" width="4.5" height="4.5" rx="1" fill="#2563EB" />
            </svg>
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-white">Finance</span>
        </div>

        <div className="max-w-md space-y-5">
          <h1 className="font-display text-4xl font-semibold leading-tight tracking-tight text-white">
            Personal finance, organized in one place.
          </h1>
          <p className="text-base leading-relaxed text-slate-300">
            Track lends, borrowed loans, monthly spends, repayment schedules, and payment reminders across desktop and mobile.
          </p>
        </div>

        <p className="text-xs leading-relaxed text-slate-400">
          Private, structured workspace for managing every account and payment with clarity.
        </p>
      </div>

      {/* Auth Form */}
      <div className="flex flex-col items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center gap-2.5 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900">
              <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden="true">
                <rect x="6" y="5" width="5" height="22" rx="1.5" fill="#F8FAFC" />
                <rect x="6" y="5" width="20" height="5" rx="1.5" fill="#F8FAFC" />
                <rect x="6" y="14" width="14" height="4.5" rx="1.5" fill="#F8FAFC" />
                <rect x="19" y="20" width="7" height="7" rx="1.5" fill="#60A5FA" />
                <rect x="13" y="22.5" width="4.5" height="4.5" rx="1" fill="#2563EB" />
              </svg>
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">Finance</span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            {view !== 'login' ? (
              <button
                type="button"
                onClick={() => switchView('login')}
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to sign in
              </button>
            ) : null}

            <h2 className="font-display text-2xl font-bold text-slate-900">
              {view === 'login' && 'Sign in to Finance'}
              {view === 'register' && 'Create an account'}
              {view === 'forgot-password' && 'Forgot password'}
              {view === 'reset-password' && 'Reset password'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {view === 'login' && 'Enter your email and password to access your workspace.'}
              {view === 'register' && 'Set up your personal Finance workspace in seconds.'}
              {view === 'forgot-password' && 'Enter your email address and we will send a password reset link.'}
              {view === 'reset-password' && 'Choose a new password for your account.'}
            </p>

            {error ? (
              <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700" role="alert">
                {error}
              </p>
            ) : null}
            {notice ? (
              <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800" role="status">
                {notice}
              </p>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {view === 'register' ? (
                <div>
                  <label htmlFor="auth-name" className="block text-sm font-medium text-slate-700">
                    Full name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              ) : null}

              {view !== 'reset-password' ? (
                <div>
                  <label htmlFor="auth-email" className="block text-sm font-medium text-slate-700">
                    Email address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.in"
                    className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              ) : null}

              {view !== 'forgot-password' ? (
                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="auth-password" className="block text-sm font-medium text-slate-700">
                      {view === 'reset-password' ? 'New password' : 'Password'}
                    </label>
                    {view === 'login' ? (
                      <button
                        type="button"
                        onClick={() => switchView('forgot-password')}
                        className="text-xs font-medium text-blue-600 hover:underline"
                      >
                        Forgot password?
                      </button>
                    ) : null}
                  </div>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              ) : null}

              {view === 'register' || view === 'reset-password' ? (
                <div>
                  <label htmlFor="auth-confirm" className="block text-sm font-medium text-slate-700">
                    Confirm password
                  </label>
                  <input
                    id="auth-confirm"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="mt-1.5 w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              ) : null}

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[44px] rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60"
              >
                {busy
                  ? 'Please wait...'
                  : view === 'login'
                    ? 'Sign in'
                    : view === 'register'
                      ? 'Create account'
                      : view === 'forgot-password'
                        ? 'Send reset link'
                        : 'Update password'}
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
              {view === 'login' ? (
                <>
                  <span>
                    New here?{' '}
                    <button
                      type="button"
                      onClick={() => switchView('register')}
                      className="font-medium text-blue-600 hover:underline"
                    >
                      Register
                    </button>
                  </span>
                  <button
                    type="button"
                    onClick={() => switchView('reset-password')}
                    className="text-slate-500 hover:text-slate-900 hover:underline"
                  >
                    Reset password
                  </button>
                </>
              ) : view === 'forgot-password' ? (
                <button
                  type="button"
                  onClick={() => switchView('reset-password')}
                  className="font-medium text-blue-600 hover:underline"
                >
                  Open reset password screen
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

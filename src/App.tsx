import { useCallback, useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from './hooks/useTheme';
import { financeApi } from './services/api';
import { formatCurrency } from './utils/formatters';
import type {
  ActivityItem,
  AppRoute,
  BorrowedLoan,
  Borrower,
  CreateBorrowedLoanPayload,
  CreateBorrowerPayload,
  CreateLoanPayload,
  CreateRepaymentPayload,
  CreateSpendPayload,
  Loan,
  LoanSchedule,
  Reminder,
  ReminderChannel,
  ReminderPreferences,
  Repayment,
  ReportType,
  Spend,
  ToastMessage,
  User,
} from './types';
import { LoadingSkeleton } from './components/common/LoadingSkeleton';
import { OfflineIndicator } from './components/common/OfflineIndicator';
import { ToastContainer } from './components/common/Toast';
import { AppShell } from './components/layout/AppShell';
import { LoanFormModal } from './components/loans/LoanFormModal';
import { RepaymentFormModal } from './components/repayments/RepaymentFormModal';
import { AuthPage } from './pages/AuthPage';
import { BorrowedLoansPage } from './pages/BorrowedLoansPage';
import { DashboardPage } from './pages/DashboardPage';
import { LendsDashboardPage, type LendsTab } from './pages/LendsDashboardPage';
import { LoanDetailsPage } from './pages/LoanDetailsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { SpendsPage } from './pages/SpendsPage';

export default function App() {
  const { theme, setTheme, toggleTheme } = useTheme();
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeRoute, setActiveRoute] = useState<AppRoute>('dashboard');
  const [lendsTab, setLendsTab] = useState<LendsTab>('accounts');
  const [selectedLoanId, setSelectedLoanId] = useState<string | undefined>(undefined);

  const [user, setUser] = useState<User | null>(null);
  const [borrowers, setBorrowers] = useState<Borrower[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [borrowedLoans, setBorrowedLoans] = useState<BorrowedLoan[]>([]);
  const [spends, setSpends] = useState<Spend[]>([]);
  const [repayments, setRepayments] = useState<Repayment[]>([]);
  const [schedules, setSchedules] = useState<LoanSchedule[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [reminderPreferences, setReminderPreferences] = useState<ReminderPreferences>({
    emailEnabled: true,
    whatsappEnabled: true,
    threeDaysBefore: true,
    onDueDate: true,
    threeDaysAfter: true,
    monthlyOverdue: true,
  });
  const [activities, setActivities] = useState<ActivityItem[]>([]);

  // Shared modals
  const [loanModalOpen, setLoanModalOpen] = useState(false);
  const [editingLoan, setEditingLoan] = useState<Loan | null>(null);
  const [repaymentModalOpen, setRepaymentModalOpen] = useState(false);
  const [repaymentLoanId, setRepaymentLoanId] = useState<string | undefined>(undefined);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const refreshSnapshot = useCallback(async () => {
    const snapshot = await financeApi.dashboard.getSnapshot();
    setUser(snapshot.user);
    setBorrowers(snapshot.borrowers);
    setLoans(snapshot.loans);
    setBorrowedLoans(snapshot.borrowedLoans);
    setSpends(snapshot.spends);
    setRepayments(snapshot.repayments);
    setSchedules(snapshot.schedules);
    setReminders(snapshot.reminders);
    setReminderPreferences(snapshot.reminderPreferences);
    setActivities(snapshot.activities);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    refreshSnapshot()
      .then(() => {
        if (active) setLoadError(null);
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof Error ? err.message : 'Unable to load workspace data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshSnapshot]);

  const handleNavigate = (route: AppRoute) => {
    if (route === 'borrowers') {
      setLendsTab('borrowers');
      setActiveRoute('loans');
    } else if (route === 'repayments') {
      setLendsTab('repayments');
      setActiveRoute('loans');
    } else if (route === 'reminders') {
      setLendsTab('reminders');
      setActiveRoute('loans');
    } else if (route === 'loans') {
      setActiveRoute('loans');
    } else {
      setActiveRoute(route);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleViewLoan = (loanId: string) => {
    setSelectedLoanId(loanId);
    setActiveRoute('loan-details');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const openAddLoan = () => {
    setEditingLoan(null);
    setLoanModalOpen(true);
  };

  const openEditLoan = (loan: Loan) => {
    setEditingLoan(loan);
    setLoanModalOpen(true);
  };

  const openRecordRepayment = (loanId?: string) => {
    setRepaymentLoanId(loanId);
    setRepaymentModalOpen(true);
  };

  const handleSaveLoan = async (payload: CreateLoanPayload, loanId?: string) => {
    if (loanId) {
      await financeApi.loans.update(loanId, payload);
      pushToast({ title: 'Lend updated', description: `Saved changes to ${loanId}.`, variant: 'success' });
    } else {
      const created = await financeApi.loans.create(payload);
      pushToast({
        title: 'Lend registered',
        description: `${created.id} added for ${created.borrowerName}.`,
        variant: 'success',
      });
    }
    await refreshSnapshot();
  };

  const handleCloseLoan = async (loanId: string) => {
    await financeApi.loans.close(loanId);
    await refreshSnapshot();
    pushToast({ title: 'Lend closed', description: `${loanId} marked as closed.`, variant: 'info' });
  };

  const handleAddBorrowedLoan = async (payload: CreateBorrowedLoanPayload) => {
    const created = await financeApi.borrowedLoans.create(payload);
    await refreshSnapshot();
    pushToast({
      title: 'Loan added',
      description: `${created.lenderName} (${created.id}) added to My Loans.`,
      variant: 'success',
    });
  };

  const handleRecordEmi = async (id: string, principalPaid: number) => {
    const updated = await financeApi.borrowedLoans.recordEmi(id, principalPaid);
    await refreshSnapshot();
    const activeCurrency = user?.currency ?? 'INR';
    pushToast({
      title: updated.status === 'closed' ? 'Loan paid off' : 'EMI payment logged',
      description: `${updated.lenderName}: remaining balance ${formatCurrency(updated.outstandingPrincipal, activeCurrency)}.`,
      variant: 'success',
    });
  };

  const handleAddSpend = async (payload: CreateSpendPayload) => {
    const created = await financeApi.spends.create(payload);
    await refreshSnapshot();
    const activeCurrency = user?.currency ?? 'INR';
    pushToast({
      title: 'Expense added',
      description: `${created.merchant} · ${formatCurrency(created.amount, activeCurrency)}.`,
      variant: 'success',
    });
  };

  const handleDeleteSpend = async (id: string) => {
    await financeApi.spends.remove(id);
    await refreshSnapshot();
    pushToast({ title: 'Expense removed', variant: 'info' });
  };

  const handleSaveBorrower = async (payload: CreateBorrowerPayload, borrowerId?: string) => {
    if (borrowerId) {
      await financeApi.borrowers.update(borrowerId, payload);
      pushToast({ title: 'Borrower updated', description: `Updated ${payload.fullName}.`, variant: 'success' });
    } else {
      const created = await financeApi.borrowers.create(payload);
      pushToast({ title: 'Borrower added', description: `${created.fullName} added to your directory.`, variant: 'success' });
    }
    await refreshSnapshot();
  };

  const handleSaveRepayment = async (payload: CreateRepaymentPayload) => {
    const { repayment, updatedLoan } = await financeApi.repayments.create(payload);
    await refreshSnapshot();
    const activeCurrency = user?.currency ?? 'INR';
    pushToast({
      title: updatedLoan.status === 'closed' ? 'Lend settled in full' : 'Repayment recorded',
      description: `${repayment.loanId}: P ${formatCurrency(repayment.principalComponent, activeCurrency)} + I ${formatCurrency(repayment.interestComponent, activeCurrency)}.`,
      variant: 'success',
    });
  };

  const handleUpdateReminderPreferences = async (prefs: ReminderPreferences) => {
    const saved = await financeApi.reminders.updatePreferences(prefs);
    setReminderPreferences(saved);
    pushToast({ title: 'Reminder preferences saved', variant: 'success' });
  };

  const handleMarkReminderSent = async (id: string) => {
    await financeApi.reminders.markSent(id);
    await refreshSnapshot();
    pushToast({ title: 'Reminder marked as sent', variant: 'success' });
  };

  const handleToggleReminderChannel = async (id: string, channel: ReminderChannel) => {
    await financeApi.reminders.toggleChannel(id, channel);
    await refreshSnapshot();
    pushToast({ title: `Channel switched to ${channel === 'email' ? 'Email' : 'WhatsApp'}`, variant: 'info' });
  };

  const handleExportReport = async (reportType: ReportType, format: 'pdf' | 'xlsx') => {
    const res = await financeApi.reports.requestExport(reportType, format);
    pushToast({ title: format === 'pdf' ? 'PDF export ready' : 'Excel export downloaded', description: res.message, variant: 'info' });
  };

  const handleUpdateProfile = async (
    patch: Partial<
      Pick<
        User,
        'fullName' | 'email' | 'phone' | 'currency' | 'timezone' | 'organization' | 'monthlySpendBudget'
      >
    >
  ) => {
    const updated = await financeApi.auth.updateProfile(patch);
    setUser(updated);
    pushToast({ title: 'Preferences saved', variant: 'success' });
  };

  const handleLogout = async () => {
    await financeApi.auth.logout();
    setIsAuthenticated(false);
    pushToast({ title: 'Signed out', variant: 'info' });
  };

  if (!isAuthenticated) {
    return (
      <>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="fixed right-4 top-4 z-40 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
        </button>
        <AuthPage
          onLogin={async (email, password) => {
            const nextUser = await financeApi.auth.login(email, password);
            setUser(nextUser);
            setIsAuthenticated(true);
            setActiveRoute('dashboard');
            pushToast({ title: 'Signed in', description: `Welcome back, ${nextUser.fullName}.`, variant: 'success' });
          }}
          onRegister={async (fullName, email, password) => {
            const nextUser = await financeApi.auth.register(fullName, email, password);
            setUser(nextUser);
            setIsAuthenticated(true);
            setActiveRoute('dashboard');
            pushToast({ title: 'Account created', description: `Welcome, ${nextUser.fullName}.`, variant: 'success' });
          }}
          onForgotPassword={async (email) => (await financeApi.auth.requestPasswordReset(email)).message}
          onResetPassword={async (password) => (await financeApi.auth.resetPassword(password)).message}
        />
        <OfflineIndicator />
        <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />
      </>
    );
  }

  const overdueRemindersCount = reminders.filter((r) => r.status === 'overdue').length;
  const currency = user?.currency ?? 'INR';
  const monthlyBudget = user?.monthlySpendBudget ?? 95000;
  const selectedLoan = selectedLoanId ? loans.find((l) => l.id === selectedLoanId) : undefined;
  const selectedBorrower = selectedLoan ? borrowers.find((b) => b.id === selectedLoan.borrowerId) : undefined;

  let topBarAction: (() => void) | undefined;
  let topBarActionLabel: string | undefined;
  if (activeRoute === 'loans' && lendsTab === 'accounts') {
    topBarAction = openAddLoan;
    topBarActionLabel = 'Add lend';
  } else if (activeRoute === 'loans' && lendsTab === 'repayments') {
    topBarAction = () => openRecordRepayment();
    topBarActionLabel = 'Record repayment';
  }

  return (
    <>
      {user ? (
        <AppShell
          activeRoute={activeRoute}
          selectedLoanId={selectedLoanId}
          user={user}
          theme={theme}
          onToggleTheme={toggleTheme}
          overdueCount={overdueRemindersCount}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
          onPrimaryAction={topBarAction}
          primaryActionLabel={topBarActionLabel}
        >
          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white">
              <LoadingSkeleton rows={6} />
            </div>
          ) : loadError ? (
            <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
              <p className="text-base font-semibold text-red-900">Unable to load Finance workspace</p>
              <p className="mt-1 text-sm text-slate-600">{loadError}</p>
              <button
                type="button"
                onClick={() => refreshSnapshot()}
                className="mt-4 min-h-[42px] rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
              >
                Retry
              </button>
            </div>
          ) : (
            <>
              {activeRoute === 'dashboard' ? (
                <DashboardPage
                  loans={loans}
                  borrowedLoans={borrowedLoans}
                  spends={spends}
                  monthlyBudget={monthlyBudget}
                  repayments={repayments}
                  currency={currency}
                  onAddLoan={openAddLoan}
                  onViewLoan={handleViewLoan}
                  onRecordRepayment={openRecordRepayment}
                  onNavigateLoans={() => {
                    setLendsTab('accounts');
                    handleNavigate('loans');
                  }}
                  onNavigateBorrowedLoans={() => handleNavigate('borrowed-loans')}
                  onNavigateSpends={() => handleNavigate('spends')}
                  onNavigateRepayments={() => handleNavigate('repayments')}
                />
              ) : null}

              {activeRoute === 'loans' ? (
                <LendsDashboardPage
                  activeTab={lendsTab}
                  onTabChange={setLendsTab}
                  loans={loans}
                  borrowers={borrowers}
                  repayments={repayments}
                  reminders={reminders}
                  reminderPreferences={reminderPreferences}
                  currency={currency}
                  onAddLoan={openAddLoan}
                  onViewLoan={handleViewLoan}
                  onEditLoan={openEditLoan}
                  onConfirmCloseLoan={handleCloseLoan}
                  onSaveBorrower={handleSaveBorrower}
                  onRecordRepayment={() => openRecordRepayment()}
                  onUpdateReminderPreferences={handleUpdateReminderPreferences}
                  onMarkReminderSent={handleMarkReminderSent}
                  onToggleReminderChannel={handleToggleReminderChannel}
                />
              ) : null}

              {activeRoute === 'loan-details' && selectedLoan ? (
                <LoanDetailsPage
                  loan={selectedLoan}
                  borrower={selectedBorrower}
                  repayments={repayments}
                  schedules={schedules}
                  activities={activities}
                  currency={currency}
                  onBack={() => handleNavigate('loans')}
                  onEditLoan={openEditLoan}
                  onRecordRepayment={(loanId) => openRecordRepayment(loanId)}
                />
              ) : null}

              {activeRoute === 'borrowed-loans' ? (
                <BorrowedLoansPage
                  borrowedLoans={borrowedLoans}
                  currency={currency}
                  onAddBorrowedLoan={handleAddBorrowedLoan}
                  onRecordEmi={handleRecordEmi}
                />
              ) : null}

              {activeRoute === 'spends' ? (
                <SpendsPage
                  spends={spends}
                  monthlyBudget={monthlyBudget}
                  currency={currency}
                  onAddSpend={handleAddSpend}
                  onDeleteSpend={handleDeleteSpend}
                />
              ) : null}

              {activeRoute === 'reports' ? (
                <ReportsPage
                  loans={loans}
                  borrowedLoans={borrowedLoans}
                  spends={spends}
                  borrowers={borrowers}
                  repayments={repayments}
                  currency={currency}
                  onExportRequest={handleExportReport}
                />
              ) : null}

              {activeRoute === 'settings' ? (
                <SettingsPage
                  user={user}
                  theme={theme}
                  onChangeTheme={setTheme}
                  reminderPreferences={reminderPreferences}
                  onUpdateProfile={handleUpdateProfile}
                  onUpdateReminderPreferences={handleUpdateReminderPreferences}
                  onLogout={handleLogout}
                />
              ) : null}
            </>
          )}
        </AppShell>
      ) : (
        <div className="mx-auto max-w-4xl p-6">
          <div className="rounded-xl border border-slate-200 bg-white">
            <LoadingSkeleton rows={6} />
          </div>
        </div>
      )}

      <LoanFormModal
        isOpen={loanModalOpen}
        onClose={() => setLoanModalOpen(false)}
        borrowers={borrowers}
        editingLoan={editingLoan}
        onSubmit={handleSaveLoan}
      />

      <RepaymentFormModal
        isOpen={repaymentModalOpen}
        onClose={() => setRepaymentModalOpen(false)}
        loans={loans}
        currency={currency}
        preselectedLoanId={repaymentLoanId}
        onSubmit={handleSaveRepayment}
      />

      <OfflineIndicator />
      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />
    </>
  );
}

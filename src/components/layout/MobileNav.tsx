import { useState } from 'react';
import {
  CreditCard,
  FileBarChart2,
  HandCoins,
  Landmark,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Settings,
  X,
} from 'lucide-react';
import type { AppRoute } from '../../types';
import { PWAInstallButton } from '../common/PWAInstallButton';

interface MobileNavProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onLogout: () => void;
  overdueCount: number;
}

const PRIMARY_TABS: Array<{ id: Exclude<AppRoute, 'loan-details'>; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'loans', label: 'Lends', icon: HandCoins },
  { id: 'borrowed-loans', label: 'Loans', icon: Landmark },
  { id: 'spends', label: 'Spends', icon: CreditCard },
];

export function MobileNav({ activeRoute, onNavigate, onLogout, overdueCount }: MobileNavProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const effectiveRoute = ['loan-details', 'borrowers', 'repayments', 'reminders'].includes(activeRoute)
    ? 'loans'
    : activeRoute;
  const isMoreActive = ['reports', 'settings'].includes(effectiveRoute);

  const handleSelect = (route: AppRoute) => {
    setDrawerOpen(false);
    onNavigate(route);
  };

  return (
    <>
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe lg:hidden"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          {PRIMARY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = effectiveRoute === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelect(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-1 transition-colors ${
                  isActive ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="text-[11px] font-medium leading-none">{tab.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
            aria-label="More navigation options"
            className={`relative flex h-full min-h-[44px] flex-col items-center justify-center gap-1 transition-colors ${
              isMoreActive ? 'text-blue-600' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
            <span className="text-[11px] font-medium leading-none">More</span>
            {overdueCount > 0 ? (
              <span className="sr-only">{overdueCount} overdue reminders</span>
            ) : null}
          </button>
        </div>
      </nav>

      {drawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end bg-slate-900/45 backdrop-blur-[2px] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="More navigation"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="w-full rounded-t-2xl border-t border-slate-200 bg-white px-5 pb-8 pt-3"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300" aria-hidden="true" />
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-base font-semibold text-slate-900">More</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              <button
                type="button"
                onClick={() => handleSelect('reports')}
                className="flex min-h-[48px] w-full items-center gap-3 text-left text-sm font-medium text-slate-900"
              >
                <FileBarChart2 className="h-5 w-5 text-slate-500" aria-hidden="true" />
                Reports
              </button>
              <button
                type="button"
                onClick={() => handleSelect('settings')}
                className="flex min-h-[48px] w-full items-center gap-3 text-left text-sm font-medium text-slate-900"
              >
                <Settings className="h-5 w-5 text-slate-500" aria-hidden="true" />
                Settings
              </button>
            </div>
            <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
              <PWAInstallButton variant="button" />
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  onLogout();
                }}
                className="flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-2 text-sm font-medium text-red-700 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Log out
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

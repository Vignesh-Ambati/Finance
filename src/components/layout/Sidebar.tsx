import {
  CreditCard,
  FileBarChart2,
  HandCoins,
  Landmark,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  Settings,
} from 'lucide-react';
import type { AppRoute } from '../../types';
import { PWAInstallButton } from '../common/PWAInstallButton';

interface NavItem {
  id: Exclude<AppRoute, 'loan-details'>;
  label: string;
  icon: typeof LayoutDashboard;
}

const PRIMARY_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'loans', label: 'Lends', icon: HandCoins },
  { id: 'borrowed-loans', label: 'Loans', icon: Landmark },
  { id: 'spends', label: 'Spends', icon: CreditCard },
];

const SECONDARY_ITEMS: NavItem[] = [
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onLogout: () => void;
  overdueCount: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

function FinanceLogoMark() {
  return (
    <svg viewBox="0 0 32 32" className="h-5 w-5" aria-hidden="true">
      <rect x="6" y="5" width="5" height="22" rx="1.5" fill="#F8FAFC" />
      <rect x="6" y="5" width="20" height="5" rx="1.5" fill="#F8FAFC" />
      <rect x="6" y="14" width="14" height="4.5" rx="1.5" fill="#F8FAFC" />
      <rect x="19" y="20" width="7" height="7" rx="1.5" fill="#60A5FA" />
      <rect x="13" y="22.5" width="4.5" height="4.5" rx="1" fill="#2563EB" />
    </svg>
  );
}

export function Sidebar({
  activeRoute,
  onNavigate,
  onLogout,
  overdueCount,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  const effectiveRoute = ['loan-details', 'borrowers', 'repayments', 'reminders'].includes(activeRoute)
    ? 'loans'
    : activeRoute;

  const renderItem = (item: NavItem) => {
    const Icon = item.icon;
    const isActive = effectiveRoute === item.id;
    const showOverdue = item.id === 'loans' && overdueCount > 0;
    const itemLabel = showOverdue ? `Lends (${overdueCount} overdue)` : item.label;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => onNavigate(item.id)}
        aria-current={isActive ? 'page' : undefined}
        aria-label={itemLabel}
        title={collapsed ? itemLabel : undefined}
        className={`relative flex min-h-[40px] items-center rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
          collapsed ? 'mx-auto h-10 w-10 justify-center px-0' : 'w-full justify-between px-3 py-2'
        } ${
          isActive
            ? 'bg-slate-900 text-white'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`}
      >
        <span className="flex items-center gap-3">
          <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} aria-hidden="true" />
          {collapsed ? null : item.label}
        </span>
        {showOverdue ? (
          collapsed ? (
            <span
              className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900"
              aria-hidden="true"
            />
          ) : (
            <span
              className={`tabular-nums text-xs font-semibold ${
                isActive ? 'text-red-300' : 'text-red-600'
              }`}
            >
              {overdueCount}
            </span>
          )
        ) : null}
      </button>
    );
  };

  return (
    <aside
      data-collapsed={collapsed ? 'true' : 'false'}
      className={`hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white lg:transition-[width] lg:duration-200 lg:ease-out ${
        collapsed ? 'lg:w-[72px]' : 'lg:w-[240px]'
      }`}
    >
      <div
        className={`flex h-16 items-center border-b border-slate-200 ${
          collapsed ? 'justify-center px-3' : 'justify-between px-4 pl-5'
        }`}
      >
        {collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            aria-expanded={false}
            title="Expand sidebar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 transition-transform hover:scale-105 hover:bg-slate-800"
          >
            <FinanceLogoMark />
          </button>
        ) : (
          <>
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900">
                <FinanceLogoMark />
              </div>
              <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
                Finance
              </span>
            </div>
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Minimize sidebar"
              aria-expanded={true}
              title="Minimize sidebar"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-5">
        <div className="space-y-1">
          {PRIMARY_ITEMS.map(renderItem)}
        </div>
        <div className="my-4 border-t border-slate-100" aria-hidden="true" />
        <div className="space-y-1">
          {SECONDARY_ITEMS.map(renderItem)}
        </div>
      </nav>

      <div className={`space-y-2 border-t border-slate-200 ${collapsed ? 'p-3' : 'p-4'}`}>
        <PWAInstallButton variant="sidebar" collapsed={collapsed} />
        <button
          type="button"
          onClick={onLogout}
          aria-label="Log out"
          title={collapsed ? 'Log out' : undefined}
          className={`flex min-h-[40px] items-center rounded-lg text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap ${
            collapsed ? 'mx-auto h-10 w-10 justify-center px-0' : 'w-full gap-2.5 px-3 py-2'
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          {collapsed ? null : 'Log out'}
        </button>
      </div>
    </aside>
  );
}

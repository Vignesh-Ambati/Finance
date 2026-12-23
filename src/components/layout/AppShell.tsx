import { useState, type ReactNode } from 'react';
import type { ThemeMode } from '../../hooks/useTheme';
import type { AppRoute, User } from '../../types';
import { MobileNav } from './MobileNav';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

const SIDEBAR_STORAGE_KEY = 'finance_sidebar_collapsed';

function readSidebarCollapsed(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

interface AppShellProps {
  activeRoute: AppRoute;
  selectedLoanId?: string;
  user: User;
  theme: ThemeMode;
  onToggleTheme: () => void;
  overdueCount: number;
  onNavigate: (route: AppRoute) => void;
  onLogout: () => void;
  onPrimaryAction?: () => void;
  primaryActionLabel?: string;
  children: ReactNode;
}

export function AppShell({
  activeRoute,
  selectedLoanId,
  user,
  theme,
  onToggleTheme,
  overdueCount,
  onNavigate,
  onLogout,
  onPrimaryAction,
  primaryActionLabel,
  children,
}: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(readSidebarCollapsed);

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // ignore storage restrictions
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeRoute={activeRoute}
        onNavigate={onNavigate}
        onLogout={onLogout}
        overdueCount={overdueCount}
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebar}
      />

      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-200 ease-out ${
          sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[240px]'
        }`}
      >
        <TopBar
          activeRoute={activeRoute}
          selectedLoanId={selectedLoanId}
          user={user}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onNavigate={onNavigate}
          onPrimaryAction={onPrimaryAction}
          primaryActionLabel={primaryActionLabel}
          onLogout={onLogout}
        />

        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-7">
          {children}
        </main>
      </div>

      <MobileNav
        activeRoute={activeRoute}
        onNavigate={onNavigate}
        onLogout={onLogout}
        overdueCount={overdueCount}
      />
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Moon, Settings, Sun, User as UserIcon } from 'lucide-react';
import type { ThemeMode } from '../../hooks/useTheme';
import type { AppRoute, User } from '../../types';

interface TopBarProps {
  activeRoute: AppRoute;
  selectedLoanId?: string;
  user: User;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (route: AppRoute) => void;
  onPrimaryAction?: () => void;
  primaryActionLabel?: string;
  onLogout: () => void;
}

const ROUTE_TITLES: Record<AppRoute, string> = {
  dashboard: 'Home',
  loans: 'Lends',
  'loan-details': 'Lend Details',
  borrowers: 'Lends',
  repayments: 'Lends',
  reminders: 'Lends',
  'borrowed-loans': 'Loans',
  spends: 'Spends',
  reports: 'Reports',
  settings: 'Settings',
};

export function TopBar({
  activeRoute,
  selectedLoanId,
  user,
  theme,
  onToggleTheme,
  onNavigate,
  onLogout,
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const initials = user.fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-20 flex h-[52px] items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm lg:h-16 lg:px-8">
      {/* Left: Brand on mobile, breadcrumb title on desktop */}
      <div className="flex min-w-0 items-center gap-2 text-sm">
        <span className="font-display text-base font-bold tracking-tight text-slate-900 lg:hidden">
          Finance
        </span>
        <span className="text-slate-300 lg:hidden" aria-hidden="true">/</span>
        {activeRoute === 'loan-details' && selectedLoanId ? (
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('loans')}
              className="hidden text-slate-500 hover:text-slate-900 sm:inline whitespace-nowrap"
            >
              Lends
            </button>
            <span className="hidden text-slate-300 sm:inline" aria-hidden="true">/</span>
            <h1 className="truncate font-mono text-sm font-semibold text-slate-900 lg:text-base">
              {selectedLoanId}
            </h1>
          </nav>
        ) : (
          <h1 className="truncate font-display text-sm font-semibold text-slate-900 lg:text-lg">
            {ROUTE_TITLES[activeRoute]}
          </h1>
        )}
      </div>

      {/* Right: Theme toggle + profile menu */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Account menu"
            className="flex min-h-[40px] items-center gap-2 rounded-lg px-2 py-1 text-left transition-colors hover:bg-slate-100 whitespace-nowrap"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
              {initials}
            </span>
            <span className="hidden text-sm font-medium text-slate-800 md:inline">
              {user.fullName}
            </span>
            <ChevronDown className="hidden h-4 w-4 text-slate-400 md:inline" aria-hidden="true" />
          </button>

          {menuOpen ? (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white py-2 shadow-lg"
            >
              <div className="border-b border-slate-100 px-4 pb-3 pt-1">
                <p className="truncate text-sm font-semibold text-slate-900">{user.fullName}</p>
                <p className="truncate text-xs text-slate-500">{user.email}</p>
                {user.organization ? (
                  <p className="mt-1 text-xs text-slate-400">{user.organization}</p>
                ) : null}
              </div>
              <div className="py-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigate('settings');
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <UserIcon className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  Profile & preferences
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigate('settings');
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <Settings className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  Account settings
                </button>
              </div>
              <div className="border-t border-slate-100 pt-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4 text-red-600" aria-hidden="true" />
                  Log out
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}

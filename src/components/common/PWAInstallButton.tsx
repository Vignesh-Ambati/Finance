import { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { Modal } from './Modal';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'button' | 'settings';
  collapsed?: boolean;
}

export function PWAInstallButton({ variant = 'button', collapsed = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled && variant !== 'settings') {
    return null;
  }

  if (isInstalled && variant === 'settings') {
    return (
      <p className="text-sm text-emerald-700">
        Finance is currently running as an installed Progressive Web App on this device.
      </p>
    );
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  if (variant === 'sidebar' && !isInstallable && !isIOS) {
    return null;
  }

  const label = isInstallable ? 'Install App' : isIOS ? 'Install on iOS' : 'Install Guide';
  const buttonClass =
    variant === 'sidebar'
      ? collapsed
        ? 'mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800 transition-colors hover:bg-slate-100'
        : 'flex w-full min-h-[40px] items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap'
      : 'inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={label}
        title={collapsed ? label : undefined}
        className={buttonClass}
      >
        {isIOS ? <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" /> : <Download className="h-4 w-4 shrink-0" aria-hidden="true" />}
        {collapsed ? null : label}
      </button>

      <Modal
        isOpen={showGuide}
        onClose={() => setShowGuide(false)}
        title="Install Finance as an app"
        subtitle="Add to your home screen or desktop for faster access."
        maxWidth="sm"
      >
        <div className="space-y-4 text-sm leading-relaxed text-slate-600">
          <div>
            <p className="font-semibold text-slate-900">Android Chrome</p>
            <p className="mt-1">Tap the browser menu (three dots) in the top right and select Add to Home screen or Install app.</p>
          </div>
          <div>
            <p className="font-semibold text-slate-900">iPhone / iPad Safari</p>
            <p className="mt-1">Tap the Share icon in the Safari toolbar, scroll down, and tap Add to Home Screen.</p>
          </div>
          <div>
            <p className="font-semibold text-slate-900">Desktop Chrome / Edge</p>
            <p className="mt-1">Click the install icon inside the browser address bar to open Finance in its own standalone window.</p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[42px] rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Got it
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}

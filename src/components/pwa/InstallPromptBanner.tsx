import React, { useEffect, useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const InstallPromptBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    const alreadyDismissed = localStorage.getItem('wh_install_dismissed') === 'true';
    if (isStandalone || alreadyDismissed) return;

    const ua = window.navigator.userAgent.toLowerCase();
    const ios = /iphone|ipad|ipod/.test(ua);
    setIsIos(ios);
    setOpen(true);

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setOpen(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!open) return null;

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
    }
    localStorage.setItem('wh_install_dismissed', 'true');
    setOpen(false);
  };

  const handleDismiss = () => {
    localStorage.setItem('wh_install_dismissed', 'true');
    setOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 text-center relative">
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-slate-900 to-blue-600 text-white flex items-center justify-center mx-auto mb-4 shadow-md">
          <Smartphone className="w-7 h-7" />
        </div>

        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1">
          WorkforceHub PWA
        </p>
        <h2 className="text-lg font-bold text-slate-900 leading-snug">
          Welcome to Employee Management System
        </h2>
        <p className="text-sm font-semibold text-indigo-700 mt-0.5">Pankaj Kumar SEO</p>

        <p className="text-xs text-slate-600 mt-3 leading-relaxed">
          Install this app on your phone&apos;s home screen for one-tap daily attendance, leave
          tracking, and instant access without searching the browser.
        </p>

        {isIos ? (
          <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
            Tap <Share className="w-3.5 h-3.5 inline mx-0.5 text-blue-600" />{' '}
            <strong>Share</strong> in Safari, then select{' '}
            <strong>Add to Home Screen</strong>.
          </div>
        ) : (
          <button
            onClick={handleInstall}
            className="mt-5 w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            Add to Home Screen
          </button>
        )}

        <button
          onClick={handleDismiss}
          className="mt-3 w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-800"
        >
          Continue to Dashboard →
        </button>
      </div>
    </div>
  );
};

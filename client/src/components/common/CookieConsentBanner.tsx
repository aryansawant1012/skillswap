import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Cookie, ShieldCheck, X } from 'lucide-react';

export const CookieConsentBanner: React.FC = () => {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('skillswap_cookie_consent');
    if (!consent) {
      // Small timeout so it doesn't jarringly pop immediately on first paint
      const timer = setTimeout(() => setShowBanner(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleConsent = (level: 'all' | 'essential') => {
    localStorage.setItem('skillswap_cookie_consent', level);
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <aside
      aria-label="Cookie consent banner"
      className="cookie-banner fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 p-5 rounded-2xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-900 text-black dark:text-slate-100 shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#1e293b] animate-in fade-in slide-in-from-bottom-5 duration-300"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#FFDE59] border-2 border-black flex items-center justify-center text-black shadow-[1px_1px_0px_0px_#000]">
            <Cookie className="w-4 h-4 stroke-[2.5]" />
          </div>
          <h3 className="font-mono text-sm font-black uppercase tracking-wider text-black dark:text-slate-100">
            Cookie Preferences
          </h3>
        </div>
        <button
          type="button"
          onClick={() => handleConsent('essential')}
          aria-label="Dismiss cookie notice"
          className="text-slate-500 hover:text-black dark:hover:text-white p-1 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed mb-4">
        We use essential cookies to maintain secure authentication and wallet state, and optional analytical cookies to improve mentor matching. Read our{' '}
        <Link
          to="/cookies"
          className="font-bold underline text-black dark:text-amber-400 hover:text-slate-800 focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-500"
        >
          Cookie Policy
        </Link>{' '}
        for details.
      </p>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => handleConsent('all')}
          className="flex-1 py-2 px-3 rounded-xl border-2 border-black dark:border-slate-700 bg-[#FFDE59] text-black font-black text-xs uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-black"
        >
          Accept All
        </button>
        <button
          type="button"
          onClick={() => handleConsent('essential')}
          className="flex-1 py-2 px-3 rounded-xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-800 text-black dark:text-slate-200 font-black text-xs uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#334155] hover:bg-slate-100 dark:hover:bg-slate-700 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          Essential Only
        </button>
      </div>
    </aside>
  );
};

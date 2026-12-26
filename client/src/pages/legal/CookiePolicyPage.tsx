import React from 'react';
import { Link } from 'react-router-dom';
import { Cookie, ArrowLeft, CheckCircle, Shield, Sliders } from 'lucide-react';

export const CookiePolicyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-slate-950 text-slate-950 dark:text-slate-100 py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-4xl mx-auto space-y-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-black dark:text-amber-400 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>

        {/* Header Banner */}
        <div className="p-8 rounded-2xl border-2 border-black dark:border-slate-700 bg-[#FFDE59] dark:bg-slate-900 text-black dark:text-slate-100 shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#1e293b]">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl border-2 border-black bg-white flex items-center justify-center shadow-[2px_2px_0px_0px_#000]">
              <Cookie className="w-5 h-5 text-black" />
            </div>
            <span className="font-mono text-xs font-black uppercase px-2.5 py-1 bg-black text-white rounded-md">
              Transparency
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight mb-2">
            SkillSwap Cookie Policy
          </h1>
          <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-300">
            How we use cookies to keep your peer learning sessions secure and seamless
          </p>
        </div>

        {/* Content Card */}
        <div className="p-8 sm:p-10 rounded-2xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-900 space-y-8 shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#1e293b] leading-relaxed text-sm text-slate-800 dark:text-slate-200">
          <section className="space-y-3">
            <h2 className="text-lg font-black uppercase tracking-wide text-black dark:text-slate-100">
              What Are Cookies?
            </h2>
            <p>
              Cookies are small cryptographic text files placed on your browser or device when you navigate web applications. They allow SkillSwap to authenticate sessions, secure credit transactions, remember your theme preference (Dark or Light), and maintain your learning state across browser tabs.
            </p>
          </section>

          {/* Table of Cookies */}
          <section className="space-y-4 border-t-2 border-black/10 dark:border-slate-800 pt-6">
            <h2 className="text-lg font-black uppercase tracking-wide text-black dark:text-slate-100 flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-600 shrink-0" />
              Categories of Cookies We Use
            </h2>

            <div className="space-y-4">
              {/* Category 1 */}
              <div className="p-4 rounded-xl border-2 border-black dark:border-slate-700 bg-emerald-50 dark:bg-emerald-950/20 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-sm text-emerald-950 dark:text-emerald-300 uppercase">
                    1. Strictly Necessary Cookies (Always Active)
                  </h3>
                  <span className="px-2 py-0.5 rounded border border-emerald-900 bg-emerald-200 dark:bg-emerald-900 text-emerald-950 dark:text-emerald-100 font-mono text-[10px] font-bold">
                    Required
                  </span>
                </div>
                <p className="text-xs text-emerald-900 dark:text-emerald-200">
                  These cookies are vital for logging in securely, maintaining session state via <code>HttpOnly</code> tokens (<code>skillswap_refresh</code>), preventing Cross-Site Request Forgery (CSRF), and holding escrow transactions during live video meetings.
                </p>
              </div>

              {/* Category 2 */}
              <div className="p-4 rounded-xl border-2 border-black dark:border-slate-700 bg-blue-50 dark:bg-blue-950/20 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-sm text-blue-950 dark:text-blue-300 uppercase">
                    2. Preference & Customization Cookies
                  </h3>
                  <span className="px-2 py-0.5 rounded border border-blue-900 bg-blue-200 dark:bg-blue-900 text-blue-950 dark:text-blue-100 font-mono text-[10px] font-bold">
                    Functional
                  </span>
                </div>
                <p className="text-xs text-blue-900 dark:text-blue-200">
                  Stores your visual interface choices such as Dark Mode / Light Mode toggle (<code>skillswap_theme</code>) and cookie banner dismissal so you are not interrupted repeatedly.
                </p>
              </div>

              {/* Category 3 */}
              <div className="p-4 rounded-xl border-2 border-black dark:border-slate-700 bg-amber-50 dark:bg-amber-950/20 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-sm text-amber-950 dark:text-amber-300 uppercase">
                    3. Performance & Anonymized Analytics
                  </h3>
                  <span className="px-2 py-0.5 rounded border border-amber-900 bg-amber-200 dark:bg-amber-900 text-amber-950 dark:text-amber-100 font-mono text-[10px] font-bold">
                    Optional
                  </span>
                </div>
                <p className="text-xs text-amber-900 dark:text-amber-200">
                  Measures platform speed, WebRTC latency, and search effectiveness to help optimize mentor matching. All analytics telemetry is strictly anonymized.
                </p>
              </div>
            </div>
          </section>

          {/* Managing Preferences */}
          <section className="space-y-3 border-t-2 border-black/10 dark:border-slate-800 pt-6">
            <h2 className="text-lg font-black uppercase tracking-wide text-black dark:text-slate-100 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-indigo-600 shrink-0" />
              How to Manage Your Cookies
            </h2>
            <p>
              You can adjust cookie settings anytime using the Cookie Preferences banner at the bottom of the page, or by clearing cookies directly via your browser settings. Note that disabling strictly necessary cookies will prevent login and live classroom connectivity.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

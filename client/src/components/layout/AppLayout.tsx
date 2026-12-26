import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { WebRTCVideoCallModal } from '../video/WebRTCVideoCallModal';
import { ScrollProgressBar } from '../common/ScrollProgressBar';
import { BackToTop } from '../common/BackToTop';
import { CookieConsentBanner } from '../common/CookieConsentBanner';

export interface AppLayoutProps {
  user?: {
    _id: string;
    name: string;
    email: string;
    role: string;
    avatar?: string;
    walletBalance?: number;
  } | null;
  onLogout?: () => void;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ user, onLogout }) => {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] dark:bg-slate-950 text-slate-950 dark:text-slate-100 transition-colors">
      {/* Accessible Skip to Content Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-[999] px-4 py-2 bg-[#FFDE59] text-black font-black uppercase text-xs rounded-xl border-2 border-black shadow-[4px_4px_0px_0px_#000] focus:outline-none focus:ring-2 focus:ring-black"
      >
        Skip to main content
      </a>

      {/* Reading / Scroll Progress Bar */}
      <ScrollProgressBar />

      {/* Sticky Header */}
      <Navbar user={user} onLogout={onLogout} />

      {/* Main Content Area */}
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <Outlet />
      </main>

      {/* Site Footer */}
      <Footer />

      {/* Floating Back to Top Button */}
      <BackToTop />

      {/* Cookie Consent Banner */}
      <CookieConsentBanner />

      {/* Live Peer WebRTC Call Modal */}
      {user && <WebRTCVideoCallModal />}
    </div>
  );
};

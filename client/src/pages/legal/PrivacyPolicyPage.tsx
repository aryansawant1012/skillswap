import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowLeft, Lock, Database, EyeOff, UserCheck } from 'lucide-react';

export const PrivacyPolicyPage: React.FC = () => {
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
              <Shield className="w-5 h-5 text-black" />
            </div>
            <span className="font-mono text-xs font-black uppercase px-2.5 py-1 bg-black text-white rounded-md">
              Data Protection
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight mb-2">
            SkillSwap Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-300">
            Compliant with DPDP Act 2023 & Global Privacy Principles • Updated October 2026
          </p>
        </div>

        {/* Content Card */}
        <div className="p-8 sm:p-10 rounded-2xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-900 space-y-8 shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#1e293b] leading-relaxed text-sm text-slate-800 dark:text-slate-200">
          <section className="space-y-3">
            <h2 className="text-lg font-black uppercase tracking-wide text-black dark:text-slate-100 flex items-center gap-2">
              <Database className="w-5 h-5 text-blue-600 shrink-0" />
              1. Information We Collect
            </h2>
            <p>
              We collect minimal personal data essential to facilitating peer-to-peer mentorship and learning:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              <li><strong>Account Identity:</strong> Name, verified email address, chosen avatar, and hashed authentication credentials.</li>
              <li><strong>Skills Profile:</strong> Declared expertise skills offered, learning interests wanted, professional headline, and timezone.</li>
              <li><strong>Learning Telemetry:</strong> Session bookings, attendance timestamps, credit transactions in escrow, and earned assessment badges.</li>
              <li><strong>Technical Metadata:</strong> IP address, device browser type, and cookie authentication tokens.</li>
            </ul>
          </section>

          <section className="space-y-3 border-t-2 border-black/10 dark:border-slate-800 pt-6">
            <h2 className="text-lg font-black uppercase tracking-wide text-black dark:text-slate-100 flex items-center gap-2">
              <EyeOff className="w-5 h-5 text-purple-600 shrink-0" />
              2. How Your Data Is Protected
            </h2>
            <p>
              All sensitive communications and data in transit are guarded by TLS 1.3 encryption. Passwords and refresh tokens are protected using one-way bcrypt hashing with salt rounds. We never monetize, rent, or sell your personal information or contact details to third-party ad networks.
            </p>
          </section>

          <section className="space-y-3 border-t-2 border-black/10 dark:border-slate-800 pt-6">
            <h2 className="text-lg font-black uppercase tracking-wide text-black dark:text-slate-100 flex items-center gap-2">
              <Lock className="w-5 h-5 text-emerald-600 shrink-0" />
              3. WebRTC Video Classrooms & Peer Privacy
            </h2>
            <p>
              Interactive peer classrooms utilize peer-to-peer WebRTC connections. SkillSwap does not permanently store audio or video streams from your 1-on-1 sessions on central servers. Real-time code execution and shared whiteboards exist only in memory during the active session lifecycle.
            </p>
          </section>

          <section className="space-y-3 border-t-2 border-black/10 dark:border-slate-800 pt-6">
            <h2 className="text-lg font-black uppercase tracking-wide text-black dark:text-slate-100 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-amber-600 shrink-0" />
              4. Your Data Rights & Account Deletion
            </h2>
            <p>
              You maintain the absolute right to export your learning portfolio, review history, and certificate hashes. You may request account deletion or data anonymization anytime by contacting{' '}
              <a href="mailto:privacy@skillswap.com" className="font-bold underline text-black dark:text-amber-400">
                privacy@skillswap.com
              </a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

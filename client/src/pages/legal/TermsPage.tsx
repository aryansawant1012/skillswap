import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, FileText, ArrowLeft, CheckCircle2, AlertTriangle, Lock } from 'lucide-react';

export const TermsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-slate-950 text-slate-950 dark:text-slate-100 py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Navigation Breadcrumb */}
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
              <FileText className="w-5 h-5 text-black" />
            </div>
            <span className="font-mono text-xs font-black uppercase px-2.5 py-1 bg-black text-white rounded-md">
              Legal Agreement
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight mb-2">
            Terms & Conditions of Service
          </h1>
          <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-300">
            Last Updated: October 2026 • Effective Immediately for All SkillSwap Learners & Mentors
          </p>
        </div>

        {/* Content Card */}
        <div className="p-8 sm:p-10 rounded-2xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-900 space-y-8 shadow-[6px_6px_0px_0px_#000] dark:shadow-[6px_6px_0px_0px_#1e293b] leading-relaxed text-sm text-slate-800 dark:text-slate-200">
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-lg font-black uppercase tracking-wide text-black dark:text-slate-100 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              1. Acceptance & Community Eligibility
            </h2>
            <p>
              By creating an account, accessing, or utilizing the SkillSwap platform, you enter into a legally binding agreement to abide by these Terms of Service. SkillSwap is a closed-loop peer-to-peer knowledge exchange network founded on mutual trust, technical accountability, and fair skill barter.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3 border-t-2 border-black/10 dark:border-slate-800 pt-6">
            <h2 className="text-lg font-black uppercase tracking-wide text-black dark:text-slate-100 flex items-center gap-2">
              <Lock className="w-5 h-5 text-blue-600 shrink-0" />
              2. Closed-Loop Credit Economy & Escrow
            </h2>
            <p>
              SkillSwap operates on a non-speculative, closed-loop credit mechanism designed to facilitate fair barter of human time and mentorship:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              <li>Credits represent barter hours and teaching balance within the platform; they are not fiat currency, equity, or speculative digital tokens.</li>
              <li>When a learner books a session, the designated credits are placed into automated cryptographic escrow.</li>
              <li>Escrow credits are released to the mentor only upon session completion verified by both participants or after the 24-hour dispute review window.</li>
              <li>Users are granted 50 complimentary welcome credits upon registration to stimulate active participation and peer learning.</li>
            </ul>
          </section>

          {/* Section 3 - Review Integrity */}
          <section className="space-y-3 border-t-2 border-black/10 dark:border-slate-800 pt-6">
            <h2 className="text-lg font-black uppercase tracking-wide text-black dark:text-slate-100 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              3. Strict Anti-Fake Review & Verification Policy
            </h2>
            <p className="font-bold text-slate-900 dark:text-slate-100">
              SkillSwap enforces a zero-tolerance policy against fabricated, incentivized, or unverified ratings and testimonials:
            </p>
            <div className="p-4 rounded-xl border border-black dark:border-slate-700 bg-amber-50 dark:bg-amber-950/30 text-xs font-semibold text-amber-950 dark:text-amber-200 space-y-1">
              <p>• Only learners who have completed a full verified session with a mentor may submit a review or rating.</p>
              <p>• Self-reviewing, review trading rings, and cross-sockpuppeting are cryptographically blocked and result in immediate account termination.</p>
              <p>• Every review displayed on public mentor profiles carries a verifiable session token reference.</p>
            </div>
          </section>

          {/* Section 4 - Code of Conduct */}
          <section className="space-y-3 border-t-2 border-black/10 dark:border-slate-800 pt-6">
            <h2 className="text-lg font-black uppercase tracking-wide text-black dark:text-slate-100 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              4. Code of Conduct & Anti-Harassment
            </h2>
            <p>
              SkillSwap is an inclusive learning space committed to dignity and respect for all learners and mentors. Users must refrain from harassment, discrimination, unauthorized recording of peer video classrooms, commercial spam, or malicious software distribution. Violations trigger immediate suspension by the platform administrator.
            </p>
          </section>

          {/* Section 5 - Access & Role Permissions */}
          <section className="space-y-3 border-t-2 border-black/10 dark:border-slate-800 pt-6">
            <h2 className="text-lg font-black uppercase tracking-wide text-black dark:text-slate-100">
              5. Role-Based Access & Security Governance
            </h2>
            <p>
              Platform permissions are strictly partitioned according to account roles (Learner, Mentor, Admin). Attempting to bypass role-based access controls, probe administrative endpoints, or tamper with another participant's wallet or sessions constitutes a breach of service and grounds for permanent IP and account disqualification.
            </p>
          </section>

          {/* Section 6 - Intellectual Property */}
          <section className="space-y-3 border-t-2 border-black/10 dark:border-slate-800 pt-6">
            <h2 className="text-lg font-black uppercase tracking-wide text-black dark:text-slate-100">
              6. Intellectual Property & Code Created During Sessions
            </h2>
            <p>
              Mentors retain full ownership of their original lesson materials, slide decks, and proprietary syllabi. Learners retain all rights to code written by them during pair-programming sessions. SkillSwap claims no ownership over user intellectual property.
            </p>
          </section>

          {/* Section 7 - Contact */}
          <section className="space-y-3 border-t-2 border-black/10 dark:border-slate-800 pt-6">
            <h2 className="text-lg font-black uppercase tracking-wide text-black dark:text-slate-100">
              7. Legal Inquiries & Governance
            </h2>
            <p>
              For legal notices, escrow disputes, or inquiries regarding these Terms, contact our governance team at{' '}
              <a href="mailto:legal@skillswap.com" className="font-bold underline text-black dark:text-amber-400">
                legal@skillswap.com
              </a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

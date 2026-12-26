import React from 'react';
import { ShieldCheck, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t-2 border-black dark:border-slate-800 bg-[#FAF8F5] dark:bg-slate-950 text-black dark:text-slate-100 mt-auto transition-colors">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="inline-block px-3 py-1 bg-[#FFDE59] border-2 border-black dark:border-slate-700 font-black text-sm uppercase tracking-wider text-black shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#334155] rounded-lg">
              SKILLSWAP INDIA 🇮🇳
            </div>
            <p className="text-xs text-slate-800 dark:text-slate-300 font-medium leading-relaxed">
              India's premier AI-Powered Peer-to-Peer Collaborative Skill Exchange. Earn credits by teaching, spend credits to learn from verified mentors across Bengaluru, Mumbai, Pune, Hyderabad, and Delhi NCR.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono font-bold shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#334155]">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Closed-loop 100% Credit Economy • Zero Cash Fees</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-mono text-xs font-black uppercase tracking-wider text-black dark:text-slate-200 mb-3">
              Explore
            </h4>
            <ul className="space-y-2 text-xs font-bold text-slate-800 dark:text-slate-300">
              <li>
                <Link to="/explore" className="hover:underline">
                  Skill Marketplace
                </Link>
              </li>
              <li>
                <Link to="/mentors" className="hover:underline">
                  Mentor Directory
                </Link>
              </li>
              <li>
                <Link to="/workshops" className="hover:underline">
                  Group Masterclasses
                </Link>
              </li>
              <li>
                <Link to="/circles" className="hover:underline">
                  Mentorship Circles
                </Link>
              </li>
              <li>
                <Link to="/assessments" className="hover:underline">
                  Skill Challenges & Badges
                </Link>
              </li>
              <li>
                <Link to="/community" className="hover:underline">
                  Community Discussions
                </Link>
              </li>
            </ul>
          </div>

          {/* AI Capabilities */}
          <div>
            <h4 className="font-mono text-xs font-black uppercase tracking-wider text-black dark:text-slate-200 mb-3">
              AI Intelligence
            </h4>
            <ul className="space-y-2 text-xs font-bold text-slate-800 dark:text-slate-300">
              <li>
                <Link to="/ai/mentor-match" className="hover:underline">
                  Multi-Factor Mentor Match
                </Link>
              </li>
              <li>
                <Link to="/ai/career-roadmap" className="hover:underline">
                  Career Path Roadmap Generator
                </Link>
              </li>
              <li>
                <Link to="/ai/resume-analyzer" className="hover:underline">
                  NLP Resume & Gap Analyzer
                </Link>
              </li>
              <li>
                <Link to="/ai/skillbot" className="hover:underline">
                  SkillBot Assistant
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Policies */}
          <div>
            <h4 className="font-mono text-xs font-black uppercase tracking-wider text-black dark:text-slate-200 mb-3">
              Trust & Legal
            </h4>
            <ul className="space-y-2 text-xs font-bold text-slate-800 dark:text-slate-300 mb-4">
              <li>
                <Link to="/terms" className="hover:underline">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:underline">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/cookies" className="hover:underline">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link to="/verify" className="hover:underline">
                  Verify Certificates
                </Link>
              </li>
            </ul>

            <div className="flex flex-wrap gap-1.5">
              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded border border-black dark:border-slate-700 bg-white dark:bg-slate-900 shadow-[1px_1px_0px_0px_#000] dark:shadow-[1px_1px_0px_0px_#334155]">
                WCAG 2.1 AA
              </span>
              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded border border-black dark:border-slate-700 bg-white dark:bg-slate-900 shadow-[1px_1px_0px_0px_#000] dark:shadow-[1px_1px_0px_0px_#334155]">
                DPDP 2023
              </span>
              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded border border-black dark:border-slate-700 bg-white dark:bg-slate-900 shadow-[1px_1px_0px_0px_#000] dark:shadow-[1px_1px_0px_0px_#334155]">
                WebRTC E2E
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t-2 border-black dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between font-mono text-xs text-slate-700 dark:text-slate-400 gap-4 font-bold">
          <p>© 2026 SkillSwap India • Proudly Crafted in India 🇮🇳 • Open Peer Barter Network</p>
          <div className="flex items-center gap-3">
            <span>BENGALURU • MUMBAI • PUNE • HYDERABAD • DELHI NCR</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

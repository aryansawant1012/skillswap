import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Award,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Clock,
  Star,
  Search,
  Printer,
  Share2,
  Copy,
  ExternalLink,
  Sparkles,
  ArrowLeft,
  BadgeCheck,
  FileCheck2,
  Lock,
} from 'lucide-react';
import { api } from '../../api/client';
import { Avatar } from '../../components/common/Avatar';
import { VerifiedCertificateData } from '../../types/certificate';
import { useAuth } from '../../contexts/AuthContext';

export const VerifyCertificatePage: React.FC = () => {
  const { user } = useAuth();
  const { code: paramCode } = useParams<{ code?: string }>();
  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState(paramCode || '');
  const [activeCode, setActiveCode] = useState(paramCode || '');
  const [copySuccess, setCopySuccess] = useState(false);

  const { data, isLoading, isError } = useQuery<{ certificate: VerifiedCertificateData }>({
    queryKey: ['verify-certificate', activeCode],
    queryFn: async () => {
      const res = await api.get(`/certificates/verify/${activeCode.trim().toUpperCase()}`);
      return res.data?.data;
    },
    enabled: !!activeCode,
    retry: false,
  });

  const handleSearch = (codeToSearch: string) => {
    const trimmed = codeToSearch.trim().toUpperCase();
    if (trimmed) {
      setSearchInput(trimmed);
      setActiveCode(trimmed);
      navigate(`/verify/${trimmed}`);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(searchInput);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const cert = data?.certificate;

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-slate-950 text-black dark:text-slate-100 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Top Navigation & Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
          <Link
            to={user ? "/dashboard" : "/"}
            className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-black dark:text-white hover:opacity-75 transition-opacity"
          >
            <ArrowLeft className="w-4 h-4 stroke-[3]" />
            <span>Back to SkillSwap</span>
          </Link>

          {/* Quick Certificate Search Form */}
          <form onSubmit={handleFormSubmit} className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="text"
              placeholder="e.g. SKILL-CERT-2026-DEMO"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="bg-white dark:bg-slate-900 border-2 border-black dark:border-slate-700 rounded-xl text-xs font-bold text-black dark:text-white placeholder:text-slate-400 px-3.5 py-2 shadow-[2px_2px_0px_0px_#000] dark:shadow-[2px_2px_0px_0px_#334155] focus:outline-none focus:ring-2 focus:ring-[#FFDE59] w-full sm:w-64"
            />
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFDE59] border-2 border-black text-black text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-[1px] active:translate-y-[1px] transition-all whitespace-nowrap cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 stroke-[3]" />
              <span>Verify</span>
            </button>
          </form>
        </div>

        {/* State 1: Active Code Loading */}
        {isLoading ? (
          <div className="py-24 text-center space-y-4 rounded-3xl bg-white dark:bg-slate-900 border-[3.5px] border-black dark:border-slate-700 p-8 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#334155]">
            <div className="animate-spin h-10 w-10 border-4 border-black dark:border-slate-400 border-t-[#FFDE59] rounded-full mx-auto" />
            <p className="text-black dark:text-white font-black text-xs uppercase tracking-wider">
              Verifying cryptographic signature on ledger...
            </p>
          </div>
        ) : !activeCode ? (
          /* State 2: Portal Landing Page (When user visits /verify directly) */
          <div className="space-y-8">
            <div className="rounded-3xl bg-white dark:bg-slate-900 border-[3.5px] border-black dark:border-slate-700 p-8 sm:p-12 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#334155] space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-md bg-[#FFDE59] border-2 border-black text-black text-xs font-black uppercase shadow-[2px_2px_0px_0px_#000]">
                <ShieldCheck className="w-4 h-4 stroke-[2.5]" />
                <span>Cryptographic Credential Ledger</span>
              </div>

              <div className="space-y-3">
                <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-black dark:text-white">
                  Verify SkillSwap Proof-of-Skill Credentials
                </h1>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-300 max-w-2xl leading-relaxed">
                  Every 1-on-1 peer session and collaborative masterclass completed on SkillSwap is cryptographically signed with HMAC-SHA256 and verified against real session ledgers. Employers and peers can verify authentic proof of applied competency instantly.
                </p>
              </div>

              {/* Demo Certificate 1-Click Action */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#FFDE59]/20 dark:bg-amber-500/10 border-2 border-black dark:border-amber-400/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 stroke-[2.5]" />
                    <span className="font-black text-xs uppercase tracking-wider text-black dark:text-white">
                      Try Authentic Sample Credential
                    </span>
                  </div>
                  <p className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                    Credential Code: <strong className="text-black dark:text-white">SKILL-CERT-2026-DEMO</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSearch('SKILL-CERT-2026-DEMO')}
                  className="px-4 py-2.5 rounded-xl bg-[#FFDE59] border-2 border-black text-black font-black uppercase text-xs shadow-[3px_3px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all cursor-pointer whitespace-nowrap"
                >
                  Verify Sample Certificate
                </button>
              </div>
            </div>

            {/* 3 Verification Protocol Highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-black dark:border-slate-700 p-6 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#334155] space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#FFDE59] border-2 border-black flex items-center justify-center text-black shadow-[2px_2px_0px_0px_#000]">
                  <Lock className="w-5 h-5 stroke-[2.5]" />
                </div>
                <h3 className="font-black uppercase text-sm text-black dark:text-white">HMAC-SHA256 Signed</h3>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400 leading-relaxed">
                  Every certificate features a unique cryptographic hash binding the learner, mentor, skill, and timestamp.
                </p>
              </div>

              <div className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-black dark:border-slate-700 p-6 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#334155] space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#60A5FA] border-2 border-black flex items-center justify-center text-black shadow-[2px_2px_0px_0px_#000]">
                  <FileCheck2 className="w-5 h-5 stroke-[2.5]" />
                </div>
                <h3 className="font-black uppercase text-sm text-black dark:text-white">Verified Peer Hours</h3>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400 leading-relaxed">
                  Certificates reflect real, completed hours verified through escrow release and mutual mentor evaluations.
                </p>
              </div>

              <div className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-black dark:border-slate-700 p-6 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#334155] space-y-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#10B981] border-2 border-black flex items-center justify-center text-black shadow-[2px_2px_0px_0px_#000]">
                  <Printer className="w-5 h-5 stroke-[2.5]" />
                </div>
                <h3 className="font-black uppercase text-sm text-black dark:text-white">Print & Export Ready</h3>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400 leading-relaxed">
                  One-click high-resolution PDF printing and shareable URL verification links for resumes and LinkedIn.
                </p>
              </div>
            </div>
          </div>
        ) : isError || !cert ? (
          /* State 3: Search Attempted but Not Found */
          <div className="py-16 text-center space-y-5 rounded-3xl bg-white dark:bg-slate-900 border-[3.5px] border-black dark:border-slate-700 p-8 sm:p-12 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#334155] max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-rose-100 dark:bg-rose-950/40 border-2 border-black text-rose-700 flex items-center justify-center mx-auto shadow-[2px_2px_0px_0px_#000]">
              <AlertTriangle className="w-8 h-8 stroke-[2.5]" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-black uppercase text-black dark:text-white">Certificate Not Found</h2>
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                No authentic credential matching code <strong className="text-black dark:text-white font-mono">"{activeCode}"</strong> was found. It may be mistyped or does not exist on the SkillSwap ledger.
              </p>
            </div>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => handleSearch('SKILL-CERT-2026-DEMO')}
                className="px-4 py-2 rounded-xl bg-[#FFDE59] border-2 border-black text-black text-xs font-black uppercase shadow-[2px_2px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all cursor-pointer"
              >
                Try Demo Certificate
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setActiveCode('');
                  navigate('/verify');
                }}
                className="px-4 py-2 rounded-xl bg-[#FAF8F5] dark:bg-slate-800 border-2 border-black dark:border-slate-700 text-black dark:text-white text-xs font-black uppercase shadow-[2px_2px_0px_0px_#000] hover:bg-slate-100 dark:hover:bg-slate-700 transition-all cursor-pointer"
              >
                Clear Search
              </button>
            </div>
          </div>
        ) : (
          /* State 4: Valid Certificate Display */
          <div className="space-y-6">
            {/* Authenticity Verification Ribbon */}
            <div className="print:hidden rounded-2xl bg-emerald-100 dark:bg-emerald-950/50 border-2 border-black dark:border-emerald-700 p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[4px_4px_0px_0px_#000]">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#10B981] border-2 border-black text-black shadow-[1px_1px_0px_0px_#000]">
                  <BadgeCheck className="w-6 h-6 stroke-[2.5]" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-black dark:text-emerald-200 uppercase flex items-center gap-2">
                    <span>Cryptographically Authenticated Credential</span>
                    <span className="text-[10px] bg-[#10B981] border border-black px-2 py-0.5 rounded text-black font-black uppercase font-mono">
                      VALID
                    </span>
                  </h4>
                  <p className="text-xs text-slate-800 dark:text-emerald-300 font-bold mt-0.5">
                    Verified through SkillSwap decentralized HMAC-SHA256 signature protocol.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border-2 border-black text-black dark:text-white text-xs font-black uppercase shadow-[2px_2px_0px_0px_#000] hover:bg-slate-100 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>{copySuccess ? 'Copied!' : 'Share'}</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFDE59] border-2 border-black text-black text-xs font-black uppercase shadow-[2px_2px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Print / PDF</span>
                </button>
              </div>
            </div>

            {/* High-Fidelity Printable Neo-Brutalist Credential Card */}
            <div
              id="certificate-print-area"
              className="relative rounded-3xl bg-white dark:bg-slate-900 border-[3.5px] border-black dark:border-slate-700 p-8 sm:p-12 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#334155] overflow-hidden print:border-black print:text-black print:bg-white text-black dark:text-white"
            >
              {/* Decorative Corner Ornaments */}
              <div className="absolute top-4 left-4 w-12 h-12 border-t-4 border-l-4 border-black dark:border-white" />
              <div className="absolute top-4 right-4 w-12 h-12 border-t-4 border-r-4 border-black dark:border-white" />
              <div className="absolute bottom-4 left-4 w-12 h-12 border-b-4 border-l-4 border-black dark:border-white" />
              <div className="absolute bottom-4 right-4 w-12 h-12 border-b-4 border-r-4 border-black dark:border-white" />

              {/* Certificate Header */}
              <div className="text-center space-y-3 pb-8 border-b-2 border-black dark:border-slate-800">
                <div className="flex items-center justify-center gap-2">
                  <div className="w-12 h-12 rounded-2xl bg-[#FFDE59] border-2 border-black text-black flex items-center justify-center shadow-[2px_2px_0px_0px_#000]">
                    <Award className="w-7 h-7 stroke-[2.5]" />
                  </div>
                  <span className="font-black tracking-widest text-lg uppercase text-black dark:text-white">
                    SKILLSWAP ACADEMY
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-wider text-black dark:text-white">
                  Certificate of Completion & Mastery
                </h1>
                <p className="text-xs uppercase tracking-widest font-black text-slate-600 dark:text-slate-400">
                  Verified Peer Mentorship & Applied Competency
                </p>
              </div>

              {/* Body Content */}
              <div className="py-10 text-center space-y-6">
                <p className="text-xs uppercase tracking-widest font-bold text-slate-500 dark:text-slate-400">
                  This official credential is proudly conferred upon
                </p>

                <h2 className="text-3xl sm:text-4xl font-black uppercase text-black dark:text-white">
                  {cert.learner.name}
                </h2>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 max-w-xl mx-auto font-bold leading-relaxed">
                  for successfully completing rigorous, 1-on-1 collaborative mentorship and demonstrating practical engineering proficiency in:
                </p>

                <div className="inline-block px-8 py-3.5 rounded-2xl bg-[#FFDE59] border-2 border-black shadow-[3px_3px_0px_0px_#000]">
                  <h3 className="text-lg sm:text-xl font-black text-black uppercase">
                    {cert.skillTitle}
                  </h3>
                  <p className="text-xs text-black font-bold mt-0.5">
                    Category: {cert.category} • {cert.hoursCompleted} Mentored Hours
                  </p>
                </div>

                {cert.mentorFeedback && (
                  <p className="text-xs italic text-slate-800 dark:text-slate-200 max-w-lg mx-auto bg-[#FAF8F5] dark:bg-slate-800 py-3 px-5 rounded-xl border-2 border-black dark:border-slate-700 shadow-[2px_2px_0px_0px_#000]">
                    "{cert.mentorFeedback}"
                  </p>
                )}
              </div>

              {/* Endorsement & Signatures Footer */}
              <div className="pt-8 border-t-2 border-black dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 items-center gap-6 text-center sm:text-left">
                {/* Mentor Endorsement */}
                <div className="flex items-center gap-3">
                  <div className="border-2 border-black rounded-full overflow-hidden shadow-[1px_1px_0px_0px_#000]">
                    <Avatar name={cert.mentor.name} src={cert.mentor.avatar} size="md" />
                  </div>
                  <div>
                    <div className="text-xs font-black uppercase text-black dark:text-white">{cert.mentor.name}</div>
                    <div className="text-[10px] text-slate-600 dark:text-slate-400 font-bold">{cert.mentor.headline || 'Verified Mentor'}</div>
                    <div className="flex items-center gap-1 mt-0.5 text-amber-700 dark:text-amber-400 text-[10px] font-black">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      <span>{cert.mentor.ratingAvg?.toFixed(1) || '5.0'} Mentor Rating</span>
                    </div>
                  </div>
                </div>

                {/* Seal in Middle */}
                <div className="flex flex-col items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-[#FFDE59] border-2 border-black p-1 shadow-[2px_2px_0px_0px_#000] flex items-center justify-center">
                    <div className="w-full h-full rounded-full bg-white flex flex-col items-center justify-center text-black border border-black">
                      <ShieldCheck className="w-6 h-6 stroke-[2.5]" />
                      <span className="text-[7px] font-black uppercase tracking-tighter">VERIFIED</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-slate-700 dark:text-slate-400 mt-1 uppercase tracking-wider">
                    {new Date(cert.issueDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                  </span>
                </div>

                {/* Serial Code & Signature */}
                <div className="sm:text-right space-y-1">
                  <div className="text-[10px] uppercase font-black tracking-wider text-slate-600 dark:text-slate-400">Credential ID:</div>
                  <div className="font-mono text-xs font-black text-black dark:text-white tracking-wider">
                    {cert.certificateCode}
                  </div>
                  <div className="text-[9px] text-slate-600 dark:text-slate-400 font-mono truncate max-w-[200px] sm:ml-auto" title={cert.verificationHash}>
                    HASH: {cert.verificationHash.slice(0, 16)}...
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

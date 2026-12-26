import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams, useLocation } from 'react-router-dom';
import {
  Sparkles,
  Compass,
  MapPin,
  FileText,
  Bot,
  Star,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Award,
  AlertCircle,
  Clock,
  BookOpen,
  Send,
  UserCheck,
  Zap,
  Target,
  ChevronRight,
  Layers,
  HelpCircle,
  Search
} from 'lucide-react';
import { api } from '../../api/client';
import { Button } from '../../components/common/Button';
import { Avatar } from '../../components/common/Avatar';

type AITab = 'matcher' | 'roadmap' | 'gap' | 'skillbot';

interface MentorMatch {
  mentor_id: string;
  name: string;
  email: string;
  avatar?: string;
  headline?: string;
  rating: number;
  review_count: number;
  level: number;
  level_title: string;
  hourly_credits: number;
  match_percentage: number;
  match_factors: string[];
  rationale: string;
  suggested_topics: string[];
}

interface RoadmapStage {
  stage_number: number;
  stage_title: string;
  duration_weeks: number;
  description: string;
  key_competencies: string[];
  practical_project: string;
  skillswap_mentor_topics: string[];
  checkpoint_questions?: string[];
}

interface RoadmapData {
  target_role: string;
  category_title: string;
  overview: string;
  current_level: string;
  timeframe_months: number;
  total_estimated_weeks: number;
  prerequisites: string[];
  stages: RoadmapStage[];
  career_tips: string[];
}

interface GapAnalysisData {
  target_role: string;
  match_score: number;
  total_detected_skills: number;
  detected_skills: string[];
  missing_critical_skills: string[];
  missing_recommended_skills: string[];
  learning_plan: Array<{
    step: number;
    skill: string;
    urgency: string;
    action: string;
    mentor_query: string;
  }>;
  skillswap_recommendations: string[];
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  suggestions?: string[];
}

export const AIToolsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { tool } = useParams<{ tool?: string }>();
  const [searchParams] = useSearchParams();

  const resolveTab = (): AITab => {
    const raw = (tool || searchParams.get('tab') || '').toLowerCase();
    if (raw === 'mentor-match' || raw === 'matcher') return 'matcher';
    if (raw === 'career-roadmap' || raw === 'roadmap') return 'roadmap';
    if (raw === 'resume-analyzer' || raw === 'gap') return 'gap';
    if (raw === 'skillbot') return 'skillbot';
    if (location.pathname.includes('mentor-match')) return 'matcher';
    if (location.pathname.includes('career-roadmap')) return 'roadmap';
    if (location.pathname.includes('resume-analyzer')) return 'gap';
    if (location.pathname.includes('skillbot')) return 'skillbot';
    return 'matcher';
  };

  const [activeTab, setActiveTab] = useState<AITab>(resolveTab);

  useEffect(() => {
    setActiveTab(resolveTab());
  }, [tool, searchParams, location.pathname]);

  // --- TAB 1: Smart Matcher State ---
  const [matchSkills, setMatchSkills] = useState<string>('React, TypeScript, Machine Learning');
  const [matchGoals, setMatchGoals] = useState<string>('Master full-stack AI development and deploy real-time microservices');
  const [matchLevel, setMatchLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [matchMaxCredits, setMatchMaxCredits] = useState<number>(25);
  const [matchingLoading, setMatchingLoading] = useState<boolean>(false);
  const [matches, setMatches] = useState<MentorMatch[] | null>(null);

  // --- TAB 2: Roadmap State ---
  const [roadmapRole, setRoadmapRole] = useState<string>('Full-Stack Web & AI Developer');
  const [roadmapLevel, setRoadmapLevel] = useState<string>('beginner');
  const [roadmapTimeframe, setRoadmapTimeframe] = useState<number>(6);
  const [roadmapLoading, setRoadmapLoading] = useState<boolean>(false);
  const [roadmapData, setRoadmapData] = useState<RoadmapData | null>(null);

  // --- TAB 3: Resume Gap State ---
  const [gapRole, setGapRole] = useState<string>('Full-Stack Web & AI Developer');
  const [resumeText, setResumeText] = useState<string>('');
  const [gapLoading, setGapLoading] = useState<boolean>(false);
  const [gapData, setGapData] = useState<GapAnalysisData | null>(null);

  // --- TAB 4: SkillBot State ---
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: "👋 Hi! I'm **SkillBot**, your AI peer-learning advisor. Ask me anything about finding mentors, learning roadmaps, credit economics, or WebRTC video sessions!",
      suggestions: [
        'How do credits work?',
        'How do I find a top AI mentor?',
        'What badges can I earn?',
        'How does credit escrow protect me?'
      ]
    }
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [chatLoading, setChatLoading] = useState<boolean>(false);

  // --- ACTION HANDLERS ---

  const handleRunMatch = async () => {
    setMatchingLoading(true);
    try {
      const skillsArray = matchSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await api.post('/ai/match-mentors', {
        skills: skillsArray,
        goals: matchGoals,
        level: matchLevel,
        max_credits: matchMaxCredits
      });
      setMatches(res.data.matches || []);
    } catch (err) {
      console.error('Matching error:', err);
    } finally {
      setMatchingLoading(false);
    }
  };

  const handleGenerateRoadmap = async () => {
    setRoadmapLoading(true);
    try {
      const res = await api.post('/ai/career-roadmap', {
        target_role: roadmapRole,
        current_level: roadmapLevel,
        timeframe_months: roadmapTimeframe
      });
      setRoadmapData(res.data.roadmap);
    } catch (err) {
      console.error('Roadmap error:', err);
    } finally {
      setRoadmapLoading(false);
    }
  };

  const handleAnalyzeResume = async () => {
    if (!resumeText.trim()) return;
    setGapLoading(true);
    try {
      const res = await api.post('/ai/resume-gap-analysis', {
        target_role: gapRole,
        resume_text: resumeText
      });
      setGapData(res.data.analysis);
    } catch (err) {
      console.error('Resume gap error:', err);
    } finally {
      setGapLoading(false);
    }
  };

  const handleLoadSampleResume = () => {
    setResumeText(
      `Aryan Sawant\nFull Stack Developer | Aspiring AI Engineer\n\nTECHNICAL SKILLS:\n• Languages: JavaScript, TypeScript, Python, HTML5, CSS3\n• Frameworks & Libraries: React, Node.js, Express, Tailwind CSS\n• Databases & Tools: MongoDB, Mongoose, Git, GitHub, REST APIs\n\nPROJECT EXPERIENCE:\n• SkillSwap Platform: Built a peer-to-peer learning platform using React, Vite, Express, and local MongoDB.\n• Implemented JWT authentication, atomic credit transactions, and Socket.IO real-time events.\n\nGOAL: Transitioning into Full-Stack AI engineering with PyTorch model deployment and cloud DevOps.`
    );
  };

  const handleSendChat = async (textToSend?: string) => {
    const query = textToSend || chatInput;
    if (!query.trim() || chatLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: query
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await api.post('/ai/skillbot-chat', { query });
      const botData = res.data.data;
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: botData.reply,
        suggestions: botData.suggested_followups
      };
      setChatMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      const fallbackMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: "I'm having trouble connecting right now, but SkillSwap credits can be earned by teaching or listing your skills in Profile!"
      };
      setChatMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] pt-10 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Hero Header */}
        <div className="rounded-3xl bg-white border-2 border-black p-8 sm:p-10 shadow-[6px_6px_0px_0px_#000]">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-[#FFDE59] border-2 border-black text-black text-xs font-black uppercase tracking-wider mb-4 shadow-[2px_2px_0px_0px_#000]">
                <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>SkillSwap AI Engine</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 border border-black" />
              </div>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-black uppercase">
                AI Intelligence & Mentorship Suite
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-slate-700 font-bold max-w-2xl leading-relaxed">
                Multi-factor neural mentor matching, adaptive career roadmaps, resume NLP gap analysis, and our interactive SkillBot advisor.
              </p>
            </div>
            <div className="flex items-center gap-3 bg-[#FAF8F5] p-3.5 rounded-2xl border-2 border-black shadow-[3px_3px_0px_0px_#000] shrink-0">
              <div className="w-10 h-10 rounded-xl bg-[#FFDE59] border-2 border-black flex items-center justify-center text-black shadow-[1px_1px_0px_0px_#000]">
                <Zap className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <div className="text-[10px] text-slate-600 font-black uppercase tracking-wider">Microservice Engine</div>
                <div className="text-sm font-black text-black flex items-center gap-1.5">
                  FastAPI Online
                  <span className="w-2 h-2 rounded-full bg-emerald-500 border border-black animate-pulse" />
                </div>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="mt-8 flex flex-wrap gap-2.5 pt-6 border-t-2 border-black">
            <button
              type="button"
              onClick={() => setActiveTab('matcher')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all border-2 border-black ${
                activeTab === 'matcher'
                  ? 'bg-black text-white shadow-[3px_3px_0px_0px_#000]'
                  : 'bg-white text-black hover:bg-[#FFDE59] shadow-[2px_2px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px]'
              }`}
            >
              <Target className="w-4 h-4 stroke-[2.5]" />
              <span>Smart Mentor Matcher</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('roadmap')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all border-2 border-black ${
                activeTab === 'roadmap'
                  ? 'bg-black text-white shadow-[3px_3px_0px_0px_#000]'
                  : 'bg-white text-black hover:bg-[#FFDE59] shadow-[2px_2px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px]'
              }`}
            >
              <Layers className="w-4 h-4 stroke-[2.5]" />
              <span>Career Roadmap</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('gap')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all border-2 border-black ${
                activeTab === 'gap'
                  ? 'bg-black text-white shadow-[3px_3px_0px_0px_#000]'
                  : 'bg-white text-black hover:bg-[#FFDE59] shadow-[2px_2px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px]'
              }`}
            >
              <FileText className="w-4 h-4 stroke-[2.5]" />
              <span>Resume Skill Gap NLP</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('skillbot')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all border-2 border-black ${
                activeTab === 'skillbot'
                  ? 'bg-black text-white shadow-[3px_3px_0px_0px_#000]'
                  : 'bg-white text-black hover:bg-[#FFDE59] shadow-[2px_2px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px]'
              }`}
            >
              <Bot className="w-4 h-4 stroke-[2.5]" />
              <span>SkillBot Advisor</span>
            </button>
          </div>
        </div>

        {/* Main Tab Content */}
        <div className="space-y-6">
          {/* ========================================================= */}
          {/* TAB 1: SMART MENTOR MATCHER                               */}
          {/* ========================================================= */}
          {activeTab === 'matcher' && (
            <div className="space-y-8">
              {/* Matcher Configuration Form */}
              <div className="bg-white rounded-3xl border-2 border-black shadow-[6px_6px_0px_0px_#000] p-6 sm:p-8 space-y-6">
                <div className="flex items-center gap-3.5 pb-4 border-b-2 border-black">
                  <div className="w-11 h-11 rounded-xl bg-[#FFDE59] border-2 border-black flex items-center justify-center text-black shadow-[2px_2px_0px_0px_#000]">
                    <Sparkles className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-black uppercase tracking-tight">Multi-Factor Mentor Matcher</h2>
                    <p className="text-xs text-slate-700 font-bold mt-0.5">
                      Our neural engine calculates mentor compatibility based on semantic skill overlap, student review ratings, scholar level, and hourly rate.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Skills input */}
                  <div>
                    <label className="block text-xs font-black text-black uppercase tracking-wider mb-2">
                      Skills You Want To Learn (comma separated)
                    </label>
                    <input
                      type="text"
                      value={matchSkills}
                      onChange={(e) => setMatchSkills(e.target.value)}
                      placeholder="e.g. React, TypeScript, PyTorch, Docker"
                      className="w-full rounded-xl border-2 border-black bg-[#FAF8F5] focus:bg-white px-4 py-2.5 text-xs font-bold text-black placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000]"
                    />
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-black uppercase text-slate-500 mr-1">Presets:</span>
                      {['React & Next.js', 'PyTorch & Deep Learning', 'Docker & DevOps', 'Node.js Microservices'].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setMatchSkills(preset)}
                          className="text-[11px] font-black px-2.5 py-1 rounded-lg bg-white hover:bg-[#FFDE59] text-black border-2 border-black shadow-[1px_1px_0px_0px_#000] transition-all cursor-pointer"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Learning Goals */}
                  <div>
                    <label className="block text-xs font-black text-black uppercase tracking-wider mb-2">
                      Specific Learning Goals / Focus Areas
                    </label>
                    <input
                      type="text"
                      value={matchGoals}
                      onChange={(e) => setMatchGoals(e.target.value)}
                      placeholder="e.g. Master full-stack AI development and deploy real-time microservices"
                      className="w-full rounded-xl border-2 border-black bg-[#FAF8F5] focus:bg-white px-4 py-2.5 text-xs font-bold text-black placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000]"
                    />
                  </div>

                  {/* Experience Level */}
                  <div>
                    <label className="block text-xs font-black text-black uppercase tracking-wider mb-2">
                      Current Experience Level
                    </label>
                    <select
                      value={matchLevel}
                      onChange={(e) => setMatchLevel(e.target.value as any)}
                      className="w-full rounded-xl border-2 border-black bg-[#FAF8F5] focus:bg-white px-4 py-2.5 text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000] cursor-pointer"
                    >
                      <option value="beginner">Beginner (Foundations & Syntax)</option>
                      <option value="intermediate">Intermediate (Projects & Best Practices)</option>
                      <option value="advanced">Advanced (Architecture & Scale)</option>
                    </select>
                  </div>

                  {/* Hourly Rate Slider */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-xs font-black text-black uppercase tracking-wider">
                        Max Hourly Rate: {matchMaxCredits} Credits/hr
                      </label>
                      <span className="text-[11px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded border border-black shadow-[1px_1px_0px_0px_#000]">
                        ⚡ {matchMaxCredits} Credits / session
                      </span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="50"
                      step="5"
                      value={matchMaxCredits}
                      onChange={(e) => setMatchMaxCredits(Number(e.target.value))}
                      className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-black border-2 border-black shadow-[1px_1px_0px_0px_#000]"
                    />
                    <div className="flex justify-between text-[11px] font-bold text-slate-600 mt-1.5">
                      <span>10 credits (budget)</span>
                      <span>25 credits (standard)</span>
                      <span>50 credits (master)</span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleRunMatch}
                    disabled={matchingLoading}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FFDE59] hover:bg-[#ffe680] text-black border-2 border-black font-black text-xs uppercase shadow-[3px_3px_0px_0px_#000] hover:shadow-[5px_5px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4 stroke-[3]" />
                    <span>{matchingLoading ? 'Analyzing Mentors...' : 'Calculate AI Matches'}</span>
                  </button>
                </div>
              </div>

              {/* Match Results */}
              {matches && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b-2 border-black">
                    <h3 className="text-xl font-black text-black tracking-tight">
                      AI Mentor Matches ({matches.length} mentors analyzed)
                    </h3>
                    <span className="text-xs font-black uppercase text-slate-700 bg-white px-3 py-1 rounded-xl border-2 border-black shadow-[2px_2px_0px_0px_#000]">
                      Sorted by multi-factor compatibility
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {matches.map((m) => (
                      <div
                        key={m.mentor_id}
                        className="bg-white rounded-3xl border-2 border-black shadow-[5px_5px_0px_0px_#000] hover:shadow-[7px_7px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all p-6 relative flex flex-col justify-between space-y-4"
                      >
                        {/* Mentor Profile Header & Match Gauge */}
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-3.5">
                            <Avatar
                              name={m.name}
                              src={m.avatar}
                              size="lg"
                              className="border-2 border-black shadow-[2px_2px_0px_0px_#000]"
                            />
                            <div className="space-y-1">
                              <h4 className="font-black text-black text-base">{m.name}</h4>
                              <p className="text-xs text-slate-700 font-bold line-clamp-1">
                                {m.headline || 'Verified Platform Mentor'}
                              </p>
                              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                <span className="flex items-center text-xs font-black text-black bg-amber-100 px-2 py-0.5 rounded-lg border border-black shadow-[1px_1px_0px_0px_#000]">
                                  <Star className="w-3.5 h-3.5 fill-amber-500 mr-1" />
                                  {m.rating.toFixed(1)}
                                </span>
                                <span className="text-xs font-bold text-slate-600">
                                  {m.review_count} reviews
                                </span>
                                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-lg bg-[#FFDE59] text-black border border-black shadow-[1px_1px_0px_0px_#000]">
                                  Lvl {m.level} {m.level_title}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Match Gauge */}
                          <div className="px-3 py-1.5 rounded-xl bg-emerald-300 border-2 border-black shadow-[2px_2px_0px_0px_#000] text-center shrink-0">
                            <span className="text-lg font-black text-black leading-none block">
                              {m.match_percentage}%
                            </span>
                            <span className="text-[9px] font-black uppercase tracking-wider text-black block mt-0.5">
                              MATCH
                            </span>
                          </div>
                        </div>

                        {/* AI Rationale */}
                        <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border-2 border-black text-xs font-bold text-slate-800 leading-relaxed flex items-start gap-2.5 shadow-[2px_2px_0px_0px_#000]">
                          <Sparkles className="w-4 h-4 text-black shrink-0 mt-0.5 stroke-[2.5]" />
                          <div>{m.rationale}</div>
                        </div>

                        {/* Match Factors */}
                        <div className="flex flex-wrap gap-1.5">
                          {m.match_factors.map((factor, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center text-[10px] font-black uppercase px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-950 border border-black shadow-[1px_1px_0px_0px_#000]"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-800 mr-1 stroke-[2.5]" />
                              {factor}
                            </span>
                          ))}
                        </div>

                        {/* Suggested Topics */}
                        {m.suggested_topics && m.suggested_topics.length > 0 && (
                          <div>
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-wider block mb-1.5">
                              Recommended Session Topics
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                              {m.suggested_topics.map((top, idx) => (
                                <span
                                  key={idx}
                                  className="text-xs font-bold px-3 py-1 rounded-xl bg-white text-black border-2 border-black shadow-[1px_1px_0px_0px_#000]"
                                >
                                  {top}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Card Footer Actions */}
                        <div className="pt-3 border-t-2 border-black flex items-center justify-between gap-3">
                          <div className="text-xs font-bold text-slate-700">
                            ⚡ <span className="text-base font-black text-black">{m.hourly_credits}</span>{' '}
                            <span className="text-[11px] font-bold text-slate-600 uppercase">credits / session</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => navigate('/chat')}
                              className="px-4 py-2 rounded-xl bg-white border-2 border-black text-black text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#FAF8F5] active:translate-x-[1px] active:translate-y-[1px] transition-all"
                            >
                              Message
                            </button>
                            <button
                              type="button"
                              onClick={() => navigate(`/mentors/${m.mentor_id}`)}
                              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFDE59] border-2 border-black text-black text-xs font-black shadow-[3px_3px_0px_0px_#000] hover:bg-[#ffe680] active:translate-x-[1px] active:translate-y-[1px] transition-all"
                            >
                              <span>Book Session</span>
                              <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 2: CAREER ROADMAP GENERATOR                           */}
          {/* ========================================================= */}
          {activeTab === 'roadmap' && (
            <div className="space-y-8">
              <div className="bg-white rounded-3xl border-2 border-black shadow-[6px_6px_0px_0px_#000] p-6 sm:p-8 space-y-6">
                <div className="flex items-center gap-3.5 pb-4 border-b-2 border-black">
                  <div className="w-11 h-11 rounded-xl bg-[#FFDE59] border-2 border-black flex items-center justify-center text-black shadow-[2px_2px_0px_0px_#000]">
                    <Layers className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-black uppercase tracking-tight">Dynamic Career Roadmap Generator</h2>
                    <p className="text-xs text-slate-700 font-bold mt-0.5">
                      Generate an industry-aligned, milestone-based learning curriculum with practical capstone projects and mentor recommendations.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-xs font-black text-black uppercase tracking-wider mb-2">
                      Target Engineering Role
                    </label>
                    <select
                      value={roadmapRole}
                      onChange={(e) => setRoadmapRole(e.target.value)}
                      className="w-full rounded-xl border-2 border-black bg-[#FAF8F5] focus:bg-white px-4 py-2.5 text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000] cursor-pointer"
                    >
                      <option value="Full-Stack Web & AI Developer">Full-Stack Web & AI Developer</option>
                      <option value="Machine Learning & AI Engineer">Machine Learning & AI Engineer</option>
                      <option value="Cloud, DevOps & SRE">Cloud, DevOps & SRE</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-black uppercase tracking-wider mb-2">
                      Starting Proficiency Level
                    </label>
                    <select
                      value={roadmapLevel}
                      onChange={(e) => setRoadmapLevel(e.target.value)}
                      className="w-full rounded-xl border-2 border-black bg-[#FAF8F5] focus:bg-white px-4 py-2.5 text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000] cursor-pointer"
                    >
                      <option value="beginner">Beginner (Start from Foundations)</option>
                      <option value="intermediate">Intermediate (Accelerated Path)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-black text-black uppercase tracking-wider mb-2">
                      Target Timeframe
                    </label>
                    <select
                      value={roadmapTimeframe}
                      onChange={(e) => setRoadmapTimeframe(Number(e.target.value))}
                      className="w-full rounded-xl border-2 border-black bg-[#FAF8F5] focus:bg-white px-4 py-2.5 text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000] cursor-pointer"
                    >
                      <option value="3">3 Months (Intensive)</option>
                      <option value="6">6 Months (Balanced)</option>
                      <option value="12">12 Months (Comprehensive)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleGenerateRoadmap}
                    disabled={roadmapLoading}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FFDE59] hover:bg-[#ffe680] text-black border-2 border-black font-black text-xs uppercase shadow-[3px_3px_0px_0px_#000] hover:shadow-[5px_5px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4 stroke-[3]" />
                    <span>{roadmapLoading ? 'Synthesizing Roadmap...' : 'Generate AI Roadmap'}</span>
                  </button>
                </div>
              </div>

              {/* Roadmap Display */}
              {roadmapData && (
                <div className="space-y-6">
                  {/* Header Overview Card */}
                  <div className="bg-black text-white rounded-3xl border-2 border-black p-6 sm:p-8 shadow-[6px_6px_0px_0px_#000]">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#FFDE59] text-black border border-black font-black text-[10px] uppercase shadow-[1px_1px_0px_0px_#000]">
                          Curriculum Syllabus
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-black mt-2 text-white tracking-tight">{roadmapData.target_role}</h3>
                        <p className="text-xs sm:text-sm text-slate-300 font-medium mt-2 max-w-2xl leading-relaxed">{roadmapData.overview}</p>
                      </div>
                      <div className="bg-white text-black rounded-2xl p-4 border-2 border-black shadow-[3px_3px_0px_0px_#000] text-center shrink-0">
                        <div className="text-3xl font-black">{roadmapData.total_estimated_weeks}</div>
                        <div className="text-[10px] font-black uppercase text-slate-600 tracking-wider">Total Weeks</div>
                      </div>
                    </div>

                    <div className="mt-6 pt-6 border-t-2 border-slate-800 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black uppercase text-slate-400 mr-2">Prerequisites:</span>
                      {roadmapData.prerequisites.map((req, idx) => (
                        <span
                          key={idx}
                          className="text-xs px-3 py-1 rounded-xl bg-white text-black border-2 border-black font-black shadow-[1px_1px_0px_0px_#000]"
                        >
                          {req}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Stages Timeline */}
                  <div className="space-y-6">
                    {roadmapData.stages.map((stage) => (
                      <div
                        key={stage.stage_number}
                        className="bg-white rounded-3xl border-2 border-black shadow-[5px_5px_0px_0px_#000] hover:shadow-[7px_7px_0px_0px_#000] p-6 sm:p-8 relative overflow-hidden space-y-4 transition-all"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-[#FFDE59] text-black font-black text-sm border-2 border-black shadow-[2px_2px_0px_0px_#000]">
                              {stage.stage_number}
                            </span>
                            <h4 className="text-lg font-black text-black">{stage.stage_title}</h4>
                          </div>
                          <span className="inline-flex items-center text-xs font-black px-3 py-1 rounded-xl bg-white text-black border-2 border-black shadow-[1px_1px_0px_0px_#000] w-fit">
                            <Clock className="w-3.5 h-3.5 mr-1" />
                            {stage.duration_weeks} Weeks
                          </span>
                        </div>

                        <p className="text-xs text-slate-700 font-medium leading-relaxed">{stage.description}</p>

                        {/* Key Competencies */}
                        <div>
                          <span className="text-[10px] font-black text-slate-600 uppercase tracking-wider block mb-2">
                            Core Competencies
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {stage.key_competencies.map((comp, idx) => (
                              <div key={idx} className="flex items-center gap-2 text-xs text-black font-bold">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 stroke-[2.5]" />
                                <span>{comp}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Practical Project */}
                        <div className="p-4 rounded-2xl bg-[#FAF8F5] border-2 border-black shadow-[2px_2px_0px_0px_#000]">
                          <span className="text-xs font-black text-black flex items-center gap-1.5 mb-1">
                            <BookOpen className="w-4 h-4 text-black stroke-[2.5]" />
                            Practical Milestone Project
                          </span>
                          <p className="text-xs text-slate-700 font-medium">{stage.practical_project}</p>
                        </div>

                        {/* Mentor trigger */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t-2 border-black">
                          <div className="flex items-center gap-2 text-xs text-slate-600 font-bold">
                            <span className="text-black font-black">Recommended Mentorship:</span>
                            {stage.skillswap_mentor_topics.join(', ')}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setMatchSkills(stage.skillswap_mentor_topics.join(', '));
                              setActiveTab('matcher');
                              handleRunMatch();
                            }}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black text-white hover:bg-slate-800 border-2 border-black text-xs font-black shadow-[2px_2px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] transition-all"
                          >
                            <span>Find Mentor for this Step</span>
                            <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 3: RESUME & SKILL GAP NLP ANALYZER                    */}
          {/* ========================================================= */}
          {activeTab === 'gap' && (
            <div className="space-y-8">
              <div className="bg-white rounded-3xl border-2 border-black shadow-[6px_6px_0px_0px_#000] p-6 sm:p-8 space-y-6">
                <div className="flex items-center gap-3.5 pb-4 border-b-2 border-black">
                  <div className="w-11 h-11 rounded-xl bg-[#FF5722] border-2 border-black flex items-center justify-center text-white shadow-[2px_2px_0px_0px_#000]">
                    <FileText className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-black uppercase tracking-tight">Resume & Skill Gap NLP Analyzer</h2>
                    <p className="text-xs text-slate-700 font-bold mt-0.5">
                      Paste your resume text to compare your current competencies against industry benchmarks, quantify your readiness score, and identify prioritized skill gaps.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-black text-black uppercase tracking-wider mb-2">
                      Target Role for Gap Analysis
                    </label>
                    <select
                      value={gapRole}
                      onChange={(e) => setGapRole(e.target.value)}
                      className="w-full md:w-1/2 rounded-xl border-2 border-black bg-[#FAF8F5] focus:bg-white px-4 py-2.5 text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000] cursor-pointer"
                    >
                      <option value="Full-Stack Web & AI Developer">Full-Stack Web & AI Developer</option>
                      <option value="Machine Learning & AI Engineer">Machine Learning & AI Engineer</option>
                      <option value="Cloud, DevOps & SRE">Cloud, DevOps & SRE</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-xs font-black text-black uppercase tracking-wider">
                        Resume Text or Extracted Profile
                      </label>
                      <button
                        type="button"
                        onClick={handleLoadSampleResume}
                        className="text-xs font-black px-3 py-1 rounded-lg bg-white hover:bg-[#FFDE59] text-black border-2 border-black shadow-[1px_1px_0px_0px_#000] transition-all cursor-pointer"
                      >
                        Load Sample Developer Resume
                      </button>
                    </div>
                    <textarea
                      rows={6}
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                      placeholder="Paste resume experience, technical skills, or project descriptions here..."
                      className="w-full rounded-2xl border-2 border-black bg-[#FAF8F5] focus:bg-white p-4 text-xs font-mono font-bold text-black focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000]"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleAnalyzeResume}
                    disabled={gapLoading}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FFDE59] hover:bg-[#ffe680] text-black border-2 border-black font-black text-xs uppercase shadow-[3px_3px_0px_0px_#000] hover:shadow-[5px_5px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-4 h-4 stroke-[3]" />
                    <span>{gapLoading ? 'Analyzing Resume...' : 'Analyze Skill Gaps'}</span>
                  </button>
                </div>
              </div>

              {/* Gap Analysis Results */}
              {gapData && (
                <div className="space-y-6">
                  {/* Score Banner */}
                  <div className="bg-white rounded-3xl border-2 border-black shadow-[6px_6px_0px_0px_#000] p-6 sm:p-8 space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b-2 border-black">
                      <div>
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#FFDE59] text-black border border-black font-black text-[10px] uppercase shadow-[1px_1px_0px_0px_#000]">
                          Role Alignment Score
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-black text-black mt-2 tracking-tight">
                          {gapData.target_role}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-700 font-bold mt-1">
                          Found {gapData.total_detected_skills} recognized competencies in your profile.
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="w-24 h-24 rounded-2xl bg-emerald-300 border-2 border-black flex flex-col items-center justify-center text-center shadow-[3px_3px_0px_0px_#000]">
                          <span className="text-3xl font-black text-black">{gapData.match_score}%</span>
                          <span className="text-[10px] font-black text-black uppercase tracking-wider">Match</span>
                        </div>
                      </div>
                    </div>

                    {/* Skills Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {/* Detected Skills */}
                      <div className="p-5 rounded-2xl bg-emerald-100 border-2 border-black shadow-[3px_3px_0px_0px_#000]">
                        <span className="text-xs font-black text-emerald-950 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                          <CheckCircle2 className="w-4 h-4 text-emerald-800 stroke-[2.5]" />
                          Detected Competencies ({gapData.detected_skills.length})
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {gapData.detected_skills.length > 0 ? (
                            gapData.detected_skills.map((s, idx) => (
                              <span
                                key={idx}
                                className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white text-black border border-black shadow-[1px_1px_0px_0px_#000]"
                              >
                                {s}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-500 font-bold">None detected</span>
                          )}
                        </div>
                      </div>

                      {/* Missing Critical */}
                      <div className="p-5 rounded-2xl bg-rose-100 border-2 border-black shadow-[3px_3px_0px_0px_#000]">
                        <span className="text-xs font-black text-rose-950 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                          <AlertCircle className="w-4 h-4 text-rose-800 stroke-[2.5]" />
                          Critical Gaps ({gapData.missing_critical_skills.length})
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {gapData.missing_critical_skills.map((s, idx) => (
                            <span
                              key={idx}
                              className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white text-rose-900 border border-black shadow-[1px_1px_0px_0px_#000]"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Missing Recommended */}
                      <div className="p-5 rounded-2xl bg-amber-100 border-2 border-black shadow-[3px_3px_0px_0px_#000]">
                        <span className="text-xs font-black text-amber-950 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                          <TrendingUp className="w-4 h-4 text-amber-800 stroke-[2.5]" />
                          Competitive Gaps ({gapData.missing_recommended_skills.length})
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {gapData.missing_recommended_skills.map((s, idx) => (
                            <span
                              key={idx}
                              className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white text-amber-900 border border-black shadow-[1px_1px_0px_0px_#000]"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Prioritized Action Plan */}
                    {gapData.learning_plan && gapData.learning_plan.length > 0 && (
                      <div className="pt-6 border-t-2 border-black">
                        <h4 className="text-base font-black text-black uppercase tracking-tight mb-4">
                          Prioritized Action Plan to Bridge Gaps
                        </h4>
                        <div className="space-y-3">
                          {gapData.learning_plan.map((item) => (
                            <div
                              key={item.step}
                              className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-[#FAF8F5] border-2 border-black shadow-[2px_2px_0px_0px_#000] gap-3"
                            >
                              <div className="flex items-start gap-3">
                                <span className="w-6 h-6 rounded-lg bg-black text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                                  {item.step}
                                </span>
                                <div>
                                  <div className="text-xs font-black text-black flex items-center gap-2">
                                    <span>{item.skill}</span>
                                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#FFDE59] text-black border border-black font-black uppercase">
                                      {item.urgency}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-700 font-medium mt-0.5">{item.action}</p>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  setMatchSkills(item.mentor_query);
                                  setActiveTab('matcher');
                                  handleRunMatch();
                                }}
                                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-black text-white hover:bg-slate-800 border-2 border-black text-xs font-black shadow-[2px_2px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] transition-all self-end sm:self-center shrink-0"
                              >
                                <span>Search Mentors</span>
                                <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* TAB 4: SKILLBOT PEER LEARNING ADVISOR                     */}
          {/* ========================================================= */}
          {activeTab === 'skillbot' && (
            <div className="bg-white rounded-3xl border-2 border-black shadow-[6px_6px_0px_0px_#000] overflow-hidden flex flex-col h-[650px]">
              {/* Bot Header */}
              <div className="p-4 sm:px-6 bg-black text-white border-b-2 border-black flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FFDE59] border-2 border-black flex items-center justify-center text-black shadow-[2px_2px_0px_0px_#000]">
                    <Bot className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h3 className="font-black text-white text-base">SkillBot AI Advisor</h3>
                    <p className="text-xs text-slate-400 font-medium">Grounded platform peer assistant & learning guide</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-emerald-400 font-black uppercase">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  FastAPI RAG Connected
                </div>
              </div>

              {/* Chat Messages Stream */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-[#FAF8F5]">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex gap-3 max-w-2xl ${
                      msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                    }`}
                  >
                    {msg.sender === 'bot' && (
                      <div className="w-8 h-8 rounded-xl bg-black text-white border-2 border-black flex items-center justify-center shrink-0 shadow-[1px_1px_0px_0px_#000]">
                        <Bot className="w-4 h-4 stroke-[2.5]" />
                      </div>
                    )}

                    <div className="space-y-2">
                      <div
                        className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed border-2 border-black shadow-[2px_2px_0px_0px_#000] ${
                          msg.sender === 'user'
                            ? 'bg-[#FFDE59] text-black font-bold rounded-tr-none'
                            : 'bg-white text-black font-medium rounded-tl-none'
                        }`}
                      >
                        <div className="whitespace-pre-line">{msg.text}</div>
                      </div>

                      {/* Suggested followups */}
                      {msg.suggestions && msg.suggestions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {msg.suggestions.map((sug, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleSendChat(sug)}
                              className="text-xs font-bold px-3 py-1 rounded-xl bg-white hover:bg-[#FFDE59] text-black border-2 border-black shadow-[1px_1px_0px_0px_#000] transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3 text-black stroke-[2.5]" />
                              <span>{sug}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {chatLoading && (
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                    <div className="w-6 h-6 rounded-lg bg-black text-white flex items-center justify-center">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                    <span>SkillBot is analyzing and typing...</span>
                  </div>
                )}
              </div>

              {/* Input Bar */}
              <div className="p-4 bg-white border-t-2 border-black">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendChat();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask SkillBot about credits, finding mentors, or roadmap milestones..."
                    className="flex-1 rounded-xl border-2 border-black bg-[#FAF8F5] focus:bg-white px-4 py-2.5 text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-[#FFDE59] shadow-[2px_2px_0px_0px_#000]"
                  />
                  <button
                    type="submit"
                    disabled={!chatInput.trim() || chatLoading}
                    className="px-4 py-2.5 rounded-xl bg-[#FFDE59] hover:bg-[#ffe680] text-black border-2 border-black font-black text-xs shadow-[2px_2px_0px_0px_#000] hover:shadow-[3px_3px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] transition-all shrink-0 disabled:opacity-50"
                  >
                    <Send className="w-4 h-4 stroke-[3]" />
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIToolsPage;

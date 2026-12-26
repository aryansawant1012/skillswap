import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Star,
  Clock,
  Coins,
  Sparkles,
  User as UserIcon,
  Tag,
  ArrowUpDown,
  BookOpen,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Video,
  ShieldCheck,
  ArrowRight,
  Code2
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { Skill, SkillCategoryItem } from '../../types/skill';
import { Skeleton } from '../../components/common/Skeleton';
import { Modal } from '../../components/common/Modal';

export const ExplorePage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, wallet, refreshUser } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [sortBy, setSortBy] = useState('rating');

  // Modal states
  const [selectedSkillForDetail, setSelectedSkillForDetail] = useState<Skill | null>(null);
  const [selectedSkillForBooking, setSelectedSkillForBooking] = useState<Skill | null>(null);
  const [bookingSuccessSession, setBookingSuccessSession] = useState<any | null>(null);

  // Booking form state
  const getFormattedDate = (daysAhead: number = 1) => {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    return d.toISOString().split('T')[0];
  };

  const [bookingDate, setBookingDate] = useState<string>(getFormattedDate(1));
  const [bookingStartTime, setBookingStartTime] = useState<string>('14:00');
  const [bookingEndTime, setBookingEndTime] = useState<string>('15:00');
  const [bookingNotes, setBookingNotes] = useState<string>('');
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  // Fetch Skills
  const { data: skillsData, isLoading } = useQuery({
    queryKey: ['skills', selectedCategory, selectedLevel, sortBy, searchTerm],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (selectedCategory !== 'All') params.append('category', selectedCategory);
      if (selectedLevel !== 'All') params.append('level', selectedLevel.toLowerCase());
      params.append('sortBy', sortBy);

      const res = await api.get(`/skills?${params.toString()}`);
      return res.data?.data as Skill[];
    },
  });

  // Fetch Categories
  const { data: categoriesData } = useQuery({
    queryKey: ['skill-categories'],
    queryFn: async () => {
      const res = await api.get('/skills/categories');
      return res.data?.data as SkillCategoryItem[];
    },
  });

  const categories = [
    { name: 'All', skillCount: 0 },
    ...(categoriesData || []),
  ];

  const levels = ['All', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];

  const timeSlots = [
    { label: 'Morning', start: '10:00', end: '11:00' },
    { label: 'Afternoon', start: '14:00', end: '15:00' },
    { label: 'Late Afternoon', start: '16:30', end: '17:30' },
    { label: 'Evening', start: '19:00', end: '20:00' },
  ];

  const userBalance = wallet?.balance ?? 50;

  // Open booking modal
  const handleOpenBooking = (skill: Skill) => {
    setSelectedSkillForDetail(null);
    setSelectedSkillForBooking(skill);
    setBookingDate(getFormattedDate(1));
    setBookingStartTime('14:00');
    setBookingEndTime('15:00');
    setBookingNotes('');
    setBookingError(null);
  };

  // Submit live session booking
  const handleConfirmBooking = async () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: '/explore' } } });
      return;
    }

    if (!selectedSkillForBooking) return;

    if (userBalance < selectedSkillForBooking.hourlyRateCredits) {
      setBookingError(`Insufficient credits. You need ${selectedSkillForBooking.hourlyRateCredits} credits, but you have ${userBalance}.`);
      return;
    }

    setBookingError(null);
    setIsSubmittingBooking(true);

    try {
      const res = await api.post('/sessions', {
        skillId: selectedSkillForBooking._id,
        scheduledDate: bookingDate,
        startTime: bookingStartTime,
        endTime: bookingEndTime,
        notes: bookingNotes.trim() || `Looking forward to 1-on-1 collaborative session for ${selectedSkillForBooking.title}`,
      });

      const session = res.data?.data;
      setSelectedSkillForBooking(null);
      setBookingSuccessSession(session);
      queryClient.invalidateQueries({ queryKey: ['skills'] });
      queryClient.invalidateQueries({ queryKey: ['user-sessions'] });
      queryClient.invalidateQueries({ queryKey: ['wallet-info'] });
      refreshUser();
    } catch (err: any) {
      setBookingError(
        err.response?.data?.message || err.message || 'Failed to book session. Please try a different slot.'
      );
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  // Avatar helper
  const getInitials = (name?: string) => {
    if (!name) return 'M';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 bg-[#FAF8F5] min-h-screen">
      {/* Header Banner */}
      <div className="space-y-3 max-w-3xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFDE59] border-2 border-black text-black text-xs font-mono font-bold shadow-[2px_2px_0px_0px_#000]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>PEER-TO-PEER SKILL MARKETPLACE</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black uppercase tracking-tight text-black">
          Explore Skills & Book Live Mentors
        </h1>
        <p className="text-sm sm:text-base text-slate-800 font-medium leading-relaxed">
          Exchange knowledge 1-on-1 using escrow-protected SkillSwap credits. Book real-time interactive classrooms with verified practitioners.
        </p>
      </div>

      {/* AI Smart Matcher Banner - Neo-Brutalist */}
      <div className="rounded-2xl border-[3.5px] border-black bg-[#FF5722] p-6 text-white shadow-[8px_8px_0px_0px_#000] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white border-2 border-black flex items-center justify-center text-black shrink-0 shadow-[2px_2px_0px_0px_#000]">
            <Sparkles className="w-6 h-6 animate-pulse text-[#FF5722]" />
          </div>
          <div>
            <h3 className="text-base font-black uppercase tracking-wide text-white flex items-center gap-2">
              Want personalized mentor recommendations?
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#FFDE59] text-black border border-black font-mono font-bold uppercase shadow-[1px_1px_0px_0px_#000]">
                AI Powered
              </span>
            </h3>
            <p className="text-xs font-mono font-semibold text-white/90 mt-1">
              Our neural matching engine evaluates your learning goals against verified mentor track records in seconds.
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate('/ai/mentor-match')}
          className="shrink-0 bg-[#FFDE59] hover:bg-[#ffe57e] text-black border-2 border-black font-black text-xs uppercase px-5 py-3 rounded-xl shadow-[3px_3px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0px_0px_#000] transition-all"
        >
          Launch AI Mentor Matching →
        </button>
      </div>

      {/* Search & Sort Controls Bar */}
      <div className="rounded-2xl bg-white p-5 border-[3px] border-black shadow-[6px_6px_0px_0px_#000] space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="w-full md:w-96 relative">
            <input
              type="text"
              placeholder="Search by skill, topic, or tag (e.g. Docker, PyTorch)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border-2 border-black bg-[#FAF8F5] px-4 py-2.5 pl-10 text-xs font-bold text-black placeholder-slate-500 focus:outline-none focus:bg-white shadow-[2px_2px_0px_0px_#000]"
            />
            <Search className="w-4 h-4 text-black absolute left-3 top-3" />
          </div>

          <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-3">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-black">
              <ArrowUpDown className="w-4 h-4 text-black" />
              <span>Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border-2 border-black bg-white px-3 py-2 text-xs font-black text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              >
                <option value="rating">Highest Rated</option>
                <option value="popularity">Most Popular</option>
                <option value="credits_asc">Credits (Lowest First)</option>
                <option value="credits_desc">Credits (Highest First)</option>
                <option value="newest">Newest First</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => setSelectedCategory(cat.name)}
              className={`flex-shrink-0 px-3.5 py-1.5 rounded-lg text-xs font-black uppercase border-2 border-black transition-all ${
                selectedCategory === cat.name
                  ? 'bg-[#FFDE59] text-black shadow-[2px_2px_0px_0px_#000]'
                  : 'bg-white text-black hover:bg-slate-100'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Level Filters */}
        <div className="flex items-center gap-2 pt-3 border-t-2 border-black text-xs font-mono font-bold text-black">
          <span>Difficulty Level:</span>
          <div className="flex items-center gap-1.5">
            {levels.map((lvl) => (
              <button
                key={lvl}
                onClick={() => setSelectedLevel(lvl)}
                className={`px-3 py-1 rounded-lg text-xs font-black uppercase border-2 border-black transition-all ${
                  selectedLevel === lvl
                    ? 'bg-[#2563EB] text-white shadow-[2px_2px_0px_0px_#000]'
                    : 'bg-white text-black hover:bg-slate-100'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Skills Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl border-[3px] border-black bg-white p-6 shadow-[6px_6px_0px_0px_#000] space-y-4">
              <div className="flex items-center gap-3">
                <Skeleton variant="circular" width={40} height={40} />
                <div className="space-y-1 flex-1">
                  <Skeleton height={14} width="60%" />
                  <Skeleton height={12} width="40%" />
                </div>
              </div>
              <Skeleton height={20} width="80%" />
              <Skeleton height={40} />
              <Skeleton height={24} width="50%" />
            </div>
          ))}
        </div>
      ) : skillsData && skillsData.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {skillsData.map((skill) => (
            <div
              key={skill._id}
              className="border-[3px] border-black rounded-2xl bg-white p-6 shadow-[6px_6px_0px_0px_#000] hover:translate-y-[-2px] transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                {/* Mentor Info Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full border-2 border-black bg-[#FFDE59] text-black font-black text-xs flex items-center justify-center shrink-0 uppercase overflow-hidden shadow-[1px_1px_0px_0px_#000]">
                      {skill.mentor?.avatar ? (
                        <img src={skill.mentor.avatar} alt={skill.mentor.name} className="w-full h-full object-cover" />
                      ) : (
                        getInitials(skill.mentor?.name)
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-black uppercase text-black leading-tight">
                        {skill.mentor?.name}
                      </p>
                      <p className="text-[11px] font-mono text-slate-600 truncate max-w-[140px]">
                        {skill.mentor?.headline || 'Peer Mentor'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 bg-[#FFDE59] text-black px-2 py-0.5 rounded-lg text-xs font-black border-2 border-black shadow-[1px_1px_0px_0px_#000]">
                    <Star className="w-3.5 h-3.5 fill-black text-black" />
                    <span>{skill.ratingAvg?.toFixed(1) || '5.0'}</span>
                  </div>
                </div>

                {/* Skill Title & Category */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md border border-black bg-[#2563EB] text-white text-[10px] font-mono font-black uppercase shadow-[1px_1px_0px_0px_#000]">
                      {skill.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-md border border-black bg-[#FAF8F5] text-black text-[10px] font-mono font-bold uppercase">
                      {skill.level}
                    </span>
                  </div>
                  <h3 className="font-black text-black text-base uppercase leading-snug line-clamp-1">
                    {skill.title}
                  </h3>
                  <p className="text-xs text-slate-700 font-medium line-clamp-2 leading-relaxed">
                    {skill.description}
                  </p>
                </div>

                {/* Tags */}
                {skill.tags && skill.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {skill.tags.slice(0, 3).map((tag, i) => (
                      <span
                        key={i}
                        className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-black bg-[#FAF8F5] text-black"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Card Footer: Rate & Action Buttons */}
              <div className="pt-5 mt-5 border-t-2 border-black flex items-center justify-between">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border-2 border-black bg-white shadow-[2px_2px_0px_0px_#000]">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 border border-black animate-pulse" />
                    <span className="font-mono font-black text-xs text-black">
                      {skill.hourlyRateCredits} CREDITS
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-slate-600 block mt-1">
                    per {skill.durationMinutes || 60}m session
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedSkillForDetail(skill)}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 text-black border-2 border-black font-black text-xs uppercase rounded-lg shadow-[2px_2px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
                  >
                    View Details
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenBooking(skill)}
                    className="px-3.5 py-1.5 bg-[#FFDE59] hover:bg-[#ffe57e] text-black border-2 border-black font-black text-xs uppercase rounded-lg shadow-[2px_2px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[3px_3px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
                  >
                    Book
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="rounded-2xl border-[3px] border-black bg-white p-12 text-center space-y-4 max-w-lg mx-auto shadow-[6px_6px_0px_0px_#000]">
          <div className="w-12 h-12 rounded-full border-2 border-black bg-[#FFDE59] text-black flex items-center justify-center mx-auto font-black shadow-[2px_2px_0px_0px_#000]">
            <BookOpen className="w-6 h-6" />
          </div>
          <h3 className="text-base font-black uppercase text-black">No skills match your filters</h3>
          <p className="text-xs font-mono font-semibold text-slate-600">
            Try adjusting your search terms, changing the category, or selecting a different experience level.
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('All');
              setSelectedLevel('All');
            }}
            className="px-4 py-2 border-2 border-black bg-[#FAF8F5] text-black font-black text-xs uppercase rounded-lg shadow-[2px_2px_0px_0px_#000] hover:bg-[#FFDE59] transition-all"
          >
            Reset All Filters
          </button>
        </div>
      )}

      {/* 1. SKILL DETAIL MODAL */}
      {selectedSkillForDetail && (
        <Modal
          isOpen={!!selectedSkillForDetail}
          onClose={() => setSelectedSkillForDetail(null)}
          title="Skill Offering Details"
          description="Verified 1-on-1 collaborative session on SkillSwap"
          maxWidth="xl"
        >
          <div className="space-y-5">
            {/* Header / Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 bg-[#2563EB] text-white border-2 border-black rounded-lg text-xs font-mono font-black uppercase shadow-[2px_2px_0px_0px_#000]">
                {selectedSkillForDetail.category}
              </span>
              <span className="px-2.5 py-1 bg-[#FFDE59] text-black border-2 border-black rounded-lg text-xs font-mono font-black uppercase shadow-[2px_2px_0px_0px_#000]">
                {selectedSkillForDetail.level}
              </span>
              <span className="px-2.5 py-1 bg-white text-black border-2 border-black rounded-lg text-xs font-mono font-bold uppercase shadow-[2px_2px_0px_0px_#000] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {selectedSkillForDetail.durationMinutes || 60} Minutes
              </span>
            </div>

            {/* Title */}
            <h2 className="text-2xl font-black uppercase text-black tracking-tight leading-tight">
              {selectedSkillForDetail.title}
            </h2>

            {/* Mentor Profile Overview Box */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-[#FAF8F5] border-2 border-black shadow-[3px_3px_0px_0px_#000]">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full border-2 border-black bg-[#FFDE59] text-black font-black text-sm flex items-center justify-center shrink-0 uppercase overflow-hidden shadow-[2px_2px_0px_0px_#000]">
                  {selectedSkillForDetail.mentor?.avatar ? (
                    <img
                      src={selectedSkillForDetail.mentor.avatar}
                      alt={selectedSkillForDetail.mentor.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    getInitials(selectedSkillForDetail.mentor?.name)
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-black uppercase text-black">
                      {selectedSkillForDetail.mentor?.name}
                    </h4>
                    <span className="px-2 py-0.2 rounded border border-black bg-[#10B981] text-black font-mono font-bold text-[10px] uppercase">
                      Verified Mentor
                    </span>
                  </div>
                  <p className="text-xs font-mono text-slate-700">
                    {selectedSkillForDetail.mentor?.headline || 'Experienced Peer Educator'}
                  </p>
                  <p className="text-[11px] font-mono text-slate-500">
                    {selectedSkillForDetail.mentor?.location || 'Remote / WebRTC'}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <div className="flex items-center gap-1 bg-[#FFDE59] text-black px-2.5 py-1 rounded-lg text-xs font-black border-2 border-black shadow-[2px_2px_0px_0px_#000]">
                  <Star className="w-3.5 h-3.5 fill-black text-black" />
                  <span>{selectedSkillForDetail.ratingAvg?.toFixed(1) || '5.0'}</span>
                </div>
              </div>
            </div>

            {/* What You Will Learn */}
            <div className="space-y-2">
              <h4 className="font-mono text-xs font-black uppercase tracking-wider text-black">
                What You Will Master in This 1-on-1 Session:
              </h4>
              <div className="p-4 rounded-xl border-2 border-black bg-white shadow-[2px_2px_0px_0px_#000] text-xs font-medium text-slate-800 leading-relaxed whitespace-pre-line">
                {selectedSkillForDetail.description}
              </div>
            </div>

            {/* Session Features Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono font-bold text-slate-800">
              <div className="flex items-center gap-2 p-2.5 rounded-lg border border-black bg-[#FAF8F5]">
                <Video className="w-4 h-4 text-[#2563EB]" />
                <span>Live 1-on-1 WebRTC Video & Audio</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-lg border border-black bg-[#FAF8F5]">
                <Code2 className="w-4 h-4 text-[#10B981]" />
                <span>Shared Real-Time Code Workspace</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-lg border border-black bg-[#FAF8F5]">
                <Coins className="w-4 h-4 text-black" />
                <span>100% Escrow Protected Credits</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-lg border border-black bg-[#FAF8F5]">
                <ShieldCheck className="w-4 h-4 text-[#FF5722]" />
                <span>Verified Certificate of Completion</span>
              </div>
            </div>

            {/* Escrow Guarantee Callout */}
            <div className="p-3.5 rounded-xl border-2 border-black bg-[#FFDE59] shadow-[2px_2px_0px_0px_#000] flex items-center justify-between">
              <div>
                <p className="font-black text-xs uppercase text-black">Escrow Guarantee</p>
                <p className="text-[11px] font-medium text-slate-900">
                  Credits are held safely and only released when you confirm successful completion.
                </p>
              </div>
              <div className="text-right font-mono font-black text-sm text-black">
                {selectedSkillForDetail.hourlyRateCredits} Credits
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t-2 border-black flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setSelectedSkillForDetail(null)}
                className="px-4 py-2.5 border-2 border-black bg-white hover:bg-slate-100 text-black text-xs font-black uppercase rounded-xl shadow-[2px_2px_0px_0px_#000] transition-all"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => handleOpenBooking(selectedSkillForDetail)}
                className="flex-1 sm:flex-initial px-6 py-2.5 bg-[#FFDE59] hover:bg-[#ffe57e] text-black border-2 border-black font-black text-xs uppercase rounded-xl shadow-[3px_3px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                <span>Book Live Session ({selectedSkillForDetail.hourlyRateCredits} Credits)</span>
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* 2. LIVE SESSION BOOKING MODAL */}
      {selectedSkillForBooking && (
        <Modal
          isOpen={!!selectedSkillForBooking}
          onClose={() => setSelectedSkillForBooking(null)}
          title="Book 1-on-1 Live Session"
          description={`Schedule your collaborative session with ${selectedSkillForBooking.mentor?.name}`}
          maxWidth="lg"
        >
          <div className="space-y-5">
            {/* Authenticated Verification Warning */}
            {!user ? (
              <div className="p-4 rounded-xl border-2 border-black bg-rose-100 text-xs font-bold text-rose-900 shadow-[2px_2px_0px_0px_#000] space-y-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>You must be signed in to schedule a peer learning session.</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/login', { state: { from: { pathname: '/explore' } } })}
                  className="px-4 py-2 bg-[#FFDE59] border-2 border-black text-black text-xs font-black uppercase rounded-lg shadow-[2px_2px_0px_0px_#000]"
                >
                  Sign In to Continue →
                </button>
              </div>
            ) : user._id === selectedSkillForBooking.mentor?._id ? (
              <div className="p-4 rounded-xl border-2 border-black bg-amber-100 text-xs font-bold text-amber-900 shadow-[2px_2px_0px_0px_#000] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>You cannot book your own skill offering. Please explore other mentors!</span>
              </div>
            ) : null}

            {bookingError && (
              <div className="p-3.5 rounded-xl border-2 border-black bg-rose-100 text-xs font-bold text-rose-900 shadow-[2px_2px_0px_0px_#000] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{bookingError}</span>
              </div>
            )}

            {/* Selected Skill Quick Summary */}
            <div className="p-4 rounded-xl border-2 border-black bg-[#FAF8F5] shadow-[2px_2px_0px_0px_#000] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-600">Selected Subject</span>
                <span className="font-mono text-[10px] font-bold uppercase text-black">60 Min 1-on-1 Session</span>
              </div>
              <h4 className="font-black text-sm uppercase text-black">
                {selectedSkillForBooking.title}
              </h4>
              <p className="text-xs font-mono text-slate-700">
                Mentor: <span className="font-bold text-black">{selectedSkillForBooking.mentor?.name}</span>
              </p>
            </div>

            {/* 1. Date Selection */}
            <div className="space-y-2">
              <label className="block font-mono text-xs font-black uppercase text-black">
                1. Select Session Date
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Today', date: getFormattedDate(0) },
                  { label: 'Tomorrow', date: getFormattedDate(1) },
                  { label: 'Day After', date: getFormattedDate(2) },
                ].map((slot) => (
                  <button
                    key={slot.label}
                    type="button"
                    onClick={() => setBookingDate(slot.date)}
                    className={`py-2 px-3 rounded-lg border-2 border-black text-xs font-mono font-bold transition-all ${
                      bookingDate === slot.date
                        ? 'bg-[#FFDE59] text-black shadow-[2px_2px_0px_0px_#000] translate-x-[-1px] translate-y-[-1px]'
                        : 'bg-white hover:bg-slate-50 text-black'
                    }`}
                  >
                    <div>{slot.label}</div>
                    <div className="text-[10px] text-slate-600">{slot.date}</div>
                  </button>
                ))}
              </div>
              <input
                type="date"
                min={getFormattedDate(0)}
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                className="w-full mt-1 p-2 border-2 border-black rounded-lg text-xs font-mono font-bold bg-white text-black shadow-[2px_2px_0px_0px_#000]"
              />
            </div>

            {/* 2. Time Slot Selection */}
            <div className="space-y-2">
              <label className="block font-mono text-xs font-black uppercase text-black">
                2. Select Time Window (UTC)
              </label>
              <div className="grid grid-cols-2 gap-2">
                {timeSlots.map((slot) => {
                  const isSelected = bookingStartTime === slot.start && bookingEndTime === slot.end;
                  return (
                    <button
                      key={slot.label}
                      type="button"
                      onClick={() => {
                        setBookingStartTime(slot.start);
                        setBookingEndTime(slot.end);
                      }}
                      className={`p-2.5 rounded-lg border-2 border-black text-left font-mono transition-all ${
                        isSelected
                          ? 'bg-[#FFDE59] text-black shadow-[2px_2px_0px_0px_#000] translate-x-[-1px] translate-y-[-1px]'
                          : 'bg-white hover:bg-slate-50 text-black'
                      }`}
                    >
                      <div className="text-xs font-black">{slot.label}</div>
                      <div className="text-[11px] font-bold text-slate-700">{slot.start} - {slot.end}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Notes / Learning Goals */}
            <div className="space-y-1">
              <label className="block font-mono text-xs font-black uppercase text-black">
                3. Learning Goals & Notes for Mentor
              </label>
              <textarea
                rows={3}
                value={bookingNotes}
                onChange={(e) => setBookingNotes(e.target.value)}
                placeholder="e.g. I want to debug my container caching strategy and review Docker compose multi-stage builds..."
                className="w-full p-3 rounded-xl border-2 border-black text-xs font-mono font-medium bg-white text-black shadow-[2px_2px_0px_0px_#000] focus:outline-none"
              />
            </div>

            {/* 4. Credit Calculation & Wallet Verification */}
            <div className="p-3.5 rounded-xl border-2 border-black bg-white shadow-[3px_3px_0px_0px_#000] space-y-1.5 font-mono text-xs">
              <div className="flex justify-between font-bold text-slate-700">
                <span>Your Current Wallet:</span>
                <span>{userBalance} Credits</span>
              </div>
              <div className="flex justify-between font-black text-black">
                <span>Session Cost:</span>
                <span>-{selectedSkillForBooking.hourlyRateCredits} Credits</span>
              </div>
              <div className="pt-1.5 border-t-2 border-black flex justify-between font-black text-black">
                <span>Remaining After Escrow:</span>
                <span className={userBalance >= selectedSkillForBooking.hourlyRateCredits ? 'text-emerald-700' : 'text-rose-700'}>
                  {userBalance - selectedSkillForBooking.hourlyRateCredits} Credits
                </span>
              </div>
            </div>

            {/* Submit Action Buttons */}
            <div className="pt-3 border-t-2 border-black flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setSelectedSkillForBooking(null)}
                disabled={isSubmittingBooking}
                className="px-4 py-2.5 border-2 border-black bg-white hover:bg-slate-100 text-black text-xs font-black uppercase rounded-xl shadow-[2px_2px_0px_0px_#000] transition-all disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmBooking}
                disabled={
                  isSubmittingBooking ||
                  !user ||
                  user._id === selectedSkillForBooking.mentor?._id ||
                  userBalance < selectedSkillForBooking.hourlyRateCredits
                }
                className="flex-1 px-6 py-3 bg-[#FFDE59] hover:bg-[#ffe57e] text-black border-2 border-black font-black text-xs uppercase rounded-xl shadow-[3px_3px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0px_0px_#000] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmittingBooking ? (
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                <span>
                  {isSubmittingBooking
                    ? 'Reserving Escrow & Booking...'
                    : `Confirm Booking (${selectedSkillForBooking.hourlyRateCredits} Credits)`}
                </span>
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* 3. BOOKING SUCCESS CONFIRMATION MODAL */}
      {bookingSuccessSession && (
        <Modal
          isOpen={!!bookingSuccessSession}
          onClose={() => setBookingSuccessSession(null)}
          title="Live Session Confirmed!"
          description="Your peer learning session is successfully scheduled and escrow secured."
          maxWidth="md"
        >
          <div className="space-y-5 text-center">
            {/* Animated Celebration Icon */}
            <div className="w-16 h-16 rounded-2xl border-3 border-black bg-[#10B981] text-black flex items-center justify-center mx-auto shadow-[4px_4px_0px_0px_#000] animate-bounce">
              <CheckCircle2 className="w-8 h-8 stroke-[3]" />
            </div>

            <div className="space-y-1">
              <h3 className="font-black text-xl uppercase text-black">
                You&apos;re All Set to Learn!
              </h3>
              <p className="text-xs font-mono font-semibold text-slate-700">
                A meeting room has been generated and your mentor notified.
              </p>
            </div>

            {/* Session Info Card */}
            <div className="p-4 rounded-xl border-2 border-black bg-[#FAF8F5] text-left font-mono text-xs space-y-2 shadow-[3px_3px_0px_0px_#000]">
              <div className="flex justify-between border-b border-black pb-1.5">
                <span className="font-bold text-slate-600">Mentor:</span>
                <span className="font-black text-black">{bookingSuccessSession.mentor?.name || 'Assigned Mentor'}</span>
              </div>
              <div className="flex justify-between border-b border-black pb-1.5">
                <span className="font-bold text-slate-600">Scheduled Date:</span>
                <span className="font-black text-black">{bookingSuccessSession.scheduledDate}</span>
              </div>
              <div className="flex justify-between border-b border-black pb-1.5">
                <span className="font-bold text-slate-600">Time Slot:</span>
                <span className="font-black text-black">{bookingSuccessSession.startTime} - {bookingSuccessSession.endTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-slate-600">Escrow Credits:</span>
                <span className="font-black text-emerald-700">{bookingSuccessSession.creditAmount || 10} Credits Secured</span>
              </div>
            </div>

            {/* Meeting Link */}
            {bookingSuccessSession.meetingLink && (
              <div className="p-3 rounded-lg border-2 border-black bg-white text-xs font-mono flex items-center justify-between">
                <span className="text-slate-600 font-bold truncate max-w-[240px]">
                  {bookingSuccessSession.meetingLink}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#FFDE59] border border-black font-black text-[10px] uppercase">
                  WebRTC Room
                </span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-3 border-t-2 border-black flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setBookingSuccessSession(null);
                  navigate('/sessions');
                }}
                className="w-full sm:w-auto px-6 py-3 bg-[#FFDE59] hover:bg-[#ffe57e] text-black border-2 border-black font-black text-xs uppercase rounded-xl shadow-[3px_3px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] hover:shadow-[5px_5px_0px_0px_#000] transition-all flex items-center justify-center gap-2"
              >
                <span>View My Sessions</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setBookingSuccessSession(null)}
                className="w-full sm:w-auto px-5 py-3 border-2 border-black bg-white hover:bg-slate-100 text-black text-xs font-black uppercase rounded-xl shadow-[2px_2px_0px_0px_#000] transition-all"
              >
                Done
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};


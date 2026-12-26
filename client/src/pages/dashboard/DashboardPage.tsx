import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { GamificationSummary } from '../../types/gamification';
import { GamificationWidget } from '../../components/gamification/GamificationWidget';
import { LearningAnalyticsWidget } from '../../components/analytics/LearningAnalyticsWidget';
import {
  Sparkles,
  Compass,
  Calendar,
  BrainCircuit,
  Coins,
  ArrowRight,
  CheckCircle2,
  Award,
  BookOpen,
  GraduationCap,
  Trophy,
  Flame,
  Users
} from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/common/Card';

export const DashboardPage: React.FC = () => {
  const { user, wallet } = useAuth();

  const { data: gamification, isLoading: isGamificationLoading } = useQuery({
    queryKey: ['gamification-summary'],
    queryFn: async () => {
      const res = await api.get('/gamification/summary');
      return res.data?.data as GamificationSummary;
    },
    enabled: !!user,
  });

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Welcome Banner */}
      <div className="rounded-3xl bg-white border-2 border-black p-6 sm:p-8 shadow-[6px_6px_0px_0px_#000] relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-lg bg-[#FFDE59] text-black border border-black font-black text-[11px] uppercase shadow-[1px_1px_0px_0px_#000]">
                ⚡ Teacher & Learner
              </span>
              <span className="text-xs font-bold text-slate-600">
                Member since {new Date(user.createdAt).toLocaleDateString()}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-black tracking-tight">
              Welcome back, {user.name}! 👋
            </h1>

            <p className="text-xs sm:text-sm text-slate-700 font-medium">
              {user.headline || 'Ready to exchange skills, mentor peers, and book 1-on-1 collaborative sessions?'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="bg-[#FAF8F5] rounded-2xl p-4 border-2 border-black shadow-[2px_2px_0px_0px_#000]">
              <p className="text-[11px] font-black uppercase tracking-wider text-slate-600">Available Balance</p>
              <div className="mt-1 flex items-center gap-2">
                <Coins className="w-5 h-5 text-emerald-700 stroke-[2.5]" />
                <span className="text-2xl font-black text-black">
                  {wallet?.balance ?? 50}
                </span>
                <span className="text-xs font-black text-black uppercase">Credits</span>
              </div>
            </div>

            <Link to="/wallet">
              <button
                type="button"
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FFDE59] border-2 border-black text-black text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#ffe680] active:translate-x-[1px] active:translate-y-[1px] transition-all"
              >
                <span>View Wallet</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Gamification Progress Widget */}
      <GamificationWidget summary={gamification} isLoading={isGamificationLoading} />

      {/* Quick Access Action Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/explore">
          <div className="rounded-2xl border-2 border-black bg-white p-5 shadow-[4px_4px_0px_0px_#000] hover:shadow-[6px_6px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all h-full flex flex-col justify-between group cursor-pointer">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-[#FFDE59] border-2 border-black text-black flex items-center justify-center shadow-[2px_2px_0px_0px_#000]">
                <Compass className="w-5 h-5 stroke-[2.5]" />
              </div>
              <h3 className="font-black text-sm text-black">Explore Skills</h3>
              <p className="text-xs text-slate-600 font-medium">
                Browse catalog of skills offered by peer mentors.
              </p>
            </div>
            <span className="text-xs font-black text-black flex items-center gap-1 pt-3 group-hover:underline">
              Browse Marketplace <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </span>
          </div>
        </Link>

        <Link to="/ai/mentor-match">
          <div className="rounded-2xl border-2 border-black bg-white p-5 shadow-[4px_4px_0px_0px_#000] hover:shadow-[6px_6px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all h-full flex flex-col justify-between group cursor-pointer">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-sky-200 border-2 border-black text-black flex items-center justify-center shadow-[2px_2px_0px_0px_#000]">
                <BrainCircuit className="w-5 h-5 stroke-[2.5]" />
              </div>
              <h3 className="font-black text-sm text-black">AI Mentor Matching</h3>
              <p className="text-xs text-slate-600 font-medium">
                Let our AI calculate your optimal peer learning matches.
              </p>
            </div>
            <span className="text-xs font-black text-black flex items-center gap-1 pt-3 group-hover:underline">
              Find My Match <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </span>
          </div>
        </Link>

        <Link to="/sessions">
          <div className="rounded-2xl border-2 border-black bg-white p-5 shadow-[4px_4px_0px_0px_#000] hover:shadow-[6px_6px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all h-full flex flex-col justify-between group cursor-pointer">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-200 border-2 border-black text-black flex items-center justify-center shadow-[2px_2px_0px_0px_#000]">
                <Calendar className="w-5 h-5 stroke-[2.5]" />
              </div>
              <h3 className="font-black text-sm text-black">Manage Sessions</h3>
              <p className="text-xs text-slate-600 font-medium">
                Accept requests, enter live rooms, and release escrow.
              </p>
            </div>
            <span className="text-xs font-black text-black flex items-center gap-1 pt-3 group-hover:underline">
              Manage Sessions <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </span>
          </div>
        </Link>

        <Link to="/assessments">
          <div className="rounded-2xl border-2 border-black bg-white p-5 shadow-[4px_4px_0px_0px_#000] hover:shadow-[6px_6px_0px_0px_#000] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-all h-full flex flex-col justify-between group cursor-pointer">
            <div className="space-y-2">
              <div className="w-10 h-10 rounded-xl bg-amber-200 border-2 border-black text-black flex items-center justify-center shadow-[2px_2px_0px_0px_#000]">
                <Sparkles className="w-5 h-5 stroke-[2.5]" />
              </div>
              <h3 className="font-black text-sm text-black">Skill Challenges</h3>
              <p className="text-xs text-slate-600 font-medium">
                Take coding assessments and earn verified badges.
              </p>
            </div>
            <span className="text-xs font-black text-black flex items-center gap-1 pt-3 group-hover:underline">
              View Challenges <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </span>
          </div>
        </Link>
      </div>

      {/* Group Workshops Cohort Banner */}
      <div className="rounded-2xl bg-[#FFDE59] border-2 border-black p-5 text-black flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[4px_4px_0px_0px_#000]">
        <div className="flex items-center gap-3.5 text-center sm:text-left">
          <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center shrink-0 shadow-[1px_1px_0px_0px_#000]">
            <Users className="w-5 h-5 stroke-[2.5]" />
          </div>
          <div>
            <h4 className="text-sm font-black text-black flex items-center gap-2 justify-center sm:justify-start">
              <span>Group Masterclasses & Cohort Workshops</span>
              <span className="text-[10px] bg-black text-white px-2 py-0.5 rounded font-black uppercase">
                NEW
              </span>
            </h4>
            <p className="text-xs text-black font-medium mt-0.5">
              Learn systems design, cloud architectures, and machine learning alongside small peer cohorts.
            </p>
          </div>
        </div>

        <Link to="/workshops" className="shrink-0">
          <button
            type="button"
            className="px-4 py-2 bg-black text-white border-2 border-black rounded-xl text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-slate-800 active:translate-x-[1px] active:translate-y-[1px] transition-all whitespace-nowrap"
          >
            <span>Browse Workshops →</span>
          </button>
        </Link>
      </div>

      {/* Learning Analytics & Velocity Radar */}
      <LearningAnalyticsWidget />

      {/* User Stats & Learning Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Skills Profile Overview */}
        <div className="lg:col-span-2 rounded-2xl border-2 border-black bg-white p-6 shadow-[4px_4px_0px_0px_#000] space-y-6">
          <div className="flex items-center justify-between pb-3 border-b-2 border-black">
            <div>
              <h3 className="text-base font-black text-black">Your Skills Portfolio</h3>
              <p className="text-xs text-slate-600 font-medium">What you are teaching and what you want to learn</p>
            </div>
            <Link to="/profile">
              <button
                type="button"
                className="px-3 py-1.5 bg-[#FAF8F5] border-2 border-black rounded-xl text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#FFDE59]"
              >
                Edit Profile
              </button>
            </Link>
          </div>

          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <GraduationCap className="w-4 h-4 text-black stroke-[2.5]" />
                <h4 className="text-xs font-black uppercase tracking-wider text-black">
                  Skills Offered (Teaching)
                </h4>
              </div>
              {user.skillsOffered && user.skillsOffered.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {user.skillsOffered.map((skill, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-xl bg-[#FFDE59] text-black border-2 border-black font-black text-xs shadow-[2px_2px_0px_0px_#000]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  No skills listed yet. Add skills you know on your Profile to earn credits by teaching!
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <BookOpen className="w-4 h-4 text-black stroke-[2.5]" />
                <h4 className="text-xs font-black uppercase tracking-wider text-black">
                  Skills Wanted (Learning Goals)
                </h4>
              </div>
              {user.skillsWanted && user.skillsWanted.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {user.skillsWanted.map((skill, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-xl bg-sky-100 text-black border-2 border-black font-black text-xs shadow-[2px_2px_0px_0px_#000]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  No learning goals added yet. Add what you want to learn to get AI recommendations!
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right: Quick Progress & Badges */}
        <div className="rounded-2xl border-2 border-black bg-white p-6 shadow-[4px_4px_0px_0px_#000] space-y-5">
          <div className="flex items-center justify-between pb-3 border-b-2 border-black">
            <div>
              <h3 className="text-base font-black text-black">Earned Badges</h3>
              <p className="text-xs text-slate-600 font-medium">Recent unlocked achievements</p>
            </div>
            <Link to="/leaderboard" className="text-xs font-black text-black hover:underline flex items-center gap-1">
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              <span>Ranks</span>
            </Link>
          </div>

          <div className="space-y-4">
            {gamification?.recentBadges && gamification.recentBadges.length > 0 ? (
              <div className="space-y-2.5">
                {gamification.recentBadges.map((badge) => (
                  <div
                    key={badge._id}
                    className="p-3 rounded-xl bg-[#FAF8F5] border-2 border-black flex items-center justify-between gap-3 shadow-[2px_2px_0px_0px_#000]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-2 rounded-lg bg-[#FFDE59] border border-black text-black flex-shrink-0 shadow-[1px_1px_0px_0px_#000]">
                        <Award className="w-4 h-4 stroke-[2.5]" />
                      </div>
                      <div className="min-w-0">
                        <h5 className="font-black text-xs text-black truncate">{badge.title}</h5>
                        <p className="text-[10px] text-slate-600 font-medium truncate">{badge.description}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black text-black bg-[#FFDE59] px-2 py-0.5 rounded border border-black shadow-[1px_1px_0px_0px_#000] whitespace-nowrap">
                      +{badge.xpReward} XP
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-xs font-bold text-slate-500 space-y-1">
                <Award className="w-8 h-8 text-black mx-auto stroke-[2.5]" />
                <p>Complete sessions to unlock your first achievements!</p>
              </div>
            )}

            <div className="pt-2 border-t-2 border-black">
              <Link to="/profile">
                <button
                  type="button"
                  className="w-full py-2 bg-[#FAF8F5] border-2 border-black rounded-xl text-xs font-black shadow-[2px_2px_0px_0px_#000] hover:bg-[#FFDE59] transition-all"
                >
                  View All Achievements & Badges
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

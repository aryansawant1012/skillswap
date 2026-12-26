import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Trophy,
  Medal,
  Crown,
  Flame,
  Award,
  Sparkles,
  Zap,
  TrendingUp,
  Clock,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { LeaderboardResponse, LeaderboardItem } from '../../types/gamification';
import { Avatar } from '../../components/common/Avatar';
import { Skeleton } from '../../components/common/Skeleton';

export const LeaderboardPage: React.FC = () => {
  const { user } = useAuth();
  const [activeType, setActiveType] = useState<'xp' | 'mentors' | 'learners'>('xp');

  const { data, isLoading } = useQuery({
    queryKey: ['leaderboard', activeType],
    queryFn: async () => {
      const res = await api.get(`/gamification/leaderboard?type=${activeType}&limit=25`);
      return res.data?.data as LeaderboardResponse;
    },
  });

  const podium = data?.podium;
  const list = data?.leaderboard || [];
  const currentUserRank = data?.currentUserRank;

  const getMetricLabel = (item: LeaderboardItem) => {
    if (activeType === 'mentors') {
      return `${item.hoursTaught}h taught (${(item.ratingAvg ?? 5.0).toFixed(1)} ★)`;
    }
    if (activeType === 'learners') {
      return `${item.sessionsCompleted} sessions completed`;
    }
    return `${item.xp.toLocaleString()} XP`;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Neo-Brutalist Header Banner */}
      <div className="border-[3.5px] border-black dark:border-slate-700 bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#334155] space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#FFDE59] border-2 border-black text-black font-mono font-black text-xs uppercase tracking-wider shadow-[2px_2px_0px_0px_#000]">
            <Trophy className="w-3.5 h-3.5 fill-black text-black stroke-[2.5]" />
            <span>SkillSwap Gamified Economy</span>
          </span>
          <span className="px-2.5 py-1 rounded-md bg-black text-white font-mono font-bold text-xs uppercase tracking-wider">
            Real-Time Rankings
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-black dark:text-white">
          Global Peer Leaderboard
        </h1>
        <p className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 max-w-3xl leading-relaxed">
          Climb the ranks by teaching peer sessions, mastering new skills, earning verified badges, and keeping your daily streak ablaze in the decentralized knowledge exchange!
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex justify-center">
        <div className="inline-flex flex-wrap p-1.5 rounded-2xl border-2 border-black dark:border-slate-700 bg-white dark:bg-slate-900 shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#334155] gap-1.5">
          {[
            { id: 'xp', label: 'Overall XP Leaders', icon: Zap },
            { id: 'mentors', label: 'Top Mentors', icon: ShieldCheck },
            { id: 'learners', label: 'Top Learners', icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveType(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${
                  isActive
                    ? 'border-black bg-[#FFDE59] text-black shadow-[2px_2px_0px_0px_#000]'
                    : 'border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className={`w-4 h-4 stroke-[2.5] ${isActive ? 'text-black' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Podium Top 3 */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end max-w-4xl mx-auto pt-6">
          <Skeleton height={240} className="rounded-2xl border-2 border-black" />
          <Skeleton height={300} className="rounded-2xl border-2 border-black" />
          <Skeleton height={220} className="rounded-2xl border-2 border-black" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end max-w-4xl mx-auto pt-6">
          {/* 2nd Place (Silver) */}
          {podium?.second && (
            <div className="order-2 md:order-1 flex flex-col items-center">
              <div className="relative mb-3">
                <Avatar name={podium.second.name} src={podium.second.avatar} size="lg" className="border-3 border-black shadow-[3px_3px_0px_0px_#000]" />
                <span className="absolute -top-3 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-slate-300 text-slate-900 text-xs font-black border-2 border-black shadow-[2px_2px_0px_0px_#000]">
                  2
                </span>
              </div>
              <h4 className="font-black text-sm text-black dark:text-white text-center truncate max-w-[180px] uppercase">
                {podium.second.name}
              </h4>
              <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400 truncate max-w-[180px]">
                Level {podium.second.level} • {podium.second.levelTitle}
              </p>
              <div className="w-full mt-3 rounded-2xl border-2 border-black bg-slate-100 dark:bg-slate-800 p-4 text-center shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#334155] h-32 flex flex-col items-center justify-center">
                <Medal className="w-6 h-6 text-slate-600 dark:text-slate-300 mb-1 stroke-[2.5]" />
                <span className="text-sm font-black text-black dark:text-white">
                  {getMetricLabel(podium.second)}
                </span>
                <span className="text-[10px] uppercase font-bold text-slate-600 dark:text-slate-400 tracking-wider mt-0.5">
                  Silver Podium
                </span>
              </div>
            </div>
          )}

          {/* 1st Place (Gold Center) */}
          {podium?.first && (
            <div className="order-1 md:order-2 flex flex-col items-center">
              <div className="relative mb-3">
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 text-amber-500 animate-bounce">
                  <Crown className="w-8 h-8 fill-[#FFDE59] text-black stroke-[2.5]" />
                </div>
                <Avatar name={podium.first.name} src={podium.first.avatar} size="xl" className="border-4 border-black shadow-[4px_4px_0px_0px_#000]" />
                <span className="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#FFDE59] text-black text-sm font-black border-2 border-black shadow-[2px_2px_0px_0px_#000]">
                  1
                </span>
              </div>
              <h4 className="font-black text-base text-black dark:text-white text-center truncate max-w-[200px] uppercase">
                {podium.first.name}
              </h4>
              <p className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400 truncate max-w-[200px]">
                Level {podium.first.level} • {podium.first.levelTitle}
              </p>
              <div className="w-full mt-3 rounded-2xl border-[3.5px] border-black bg-[#FFDE59] p-4 text-center shadow-[6px_6px_0px_0px_#000] h-40 flex flex-col items-center justify-center text-black">
                <Trophy className="w-8 h-8 text-black fill-black/20 mb-1 stroke-[2.5]" />
                <span className="text-base font-black">
                  {getMetricLabel(podium.first)}
                </span>
                <span className="text-[10px] uppercase font-black tracking-widest mt-0.5 px-2 py-0.5 rounded bg-black text-[#FFDE59]">
                  Grand Champion #1
                </span>
              </div>
            </div>
          )}

          {/* 3rd Place (Bronze) */}
          {podium?.third && (
            <div className="order-3 md:order-3 flex flex-col items-center">
              <div className="relative mb-3">
                <Avatar name={podium.third.name} src={podium.third.avatar} size="lg" className="border-3 border-black shadow-[3px_3px_0px_0px_#000]" />
                <span className="absolute -top-3 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#FF5722] text-white text-xs font-black border-2 border-black shadow-[2px_2px_0px_0px_#000]">
                  3
                </span>
              </div>
              <h4 className="font-black text-sm text-black dark:text-white text-center truncate max-w-[180px] uppercase">
                {podium.third.name}
              </h4>
              <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400 truncate max-w-[180px]">
                Level {podium.third.level} • {podium.third.levelTitle}
              </p>
              <div className="w-full mt-3 rounded-2xl border-2 border-black bg-amber-100 dark:bg-amber-950/40 p-4 text-center shadow-[4px_4px_0px_0px_#000] dark:shadow-[4px_4px_0px_0px_#334155] h-28 flex flex-col items-center justify-center">
                <Medal className="w-5 h-5 text-amber-800 dark:text-amber-400 mb-1 stroke-[2.5]" />
                <span className="text-sm font-black text-amber-950 dark:text-amber-200">
                  {getMetricLabel(podium.third)}
                </span>
                <span className="text-[10px] uppercase font-bold text-amber-800 dark:text-amber-400 tracking-wider mt-0.5">
                  Bronze Podium
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Ranks 4+ Neo-Brutalist Table */}
      <div className="border-[3.5px] border-black dark:border-slate-700 rounded-2xl bg-white dark:bg-slate-900 shadow-[8px_8px_0px_0px_#000] dark:shadow-[8px_8px_0px_0px_#334155] overflow-hidden">
        <div className="p-4 sm:p-5 border-b-2 border-black dark:border-slate-800 bg-[#FFDE59]/20 dark:bg-slate-800/50 flex items-center justify-between">
          <h3 className="font-black uppercase tracking-wider text-black dark:text-white text-sm flex items-center gap-2">
            <Award className="w-4 h-4 stroke-[2.5]" />
            <span>Top Ranking Contributors ({list.length})</span>
          </h3>
          <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400">Live Sync</span>
        </div>

        <div className="divide-y-2 divide-black/10 dark:divide-slate-800 overflow-x-auto">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} height={56} className="rounded-xl border border-black" />
              ))}
            </div>
          ) : list.length > 0 ? (
            list.map((item) => {
              const isCurrentUser = user?._id?.toString() === item._id?.toString();

              return (
                <div
                  key={item._id}
                  className={`flex items-center justify-between p-4 px-6 transition-colors ${
                    isCurrentUser
                      ? 'bg-[#FFDE59]/25 border-l-6 border-black'
                      : 'hover:bg-[#FFDE59]/10'
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {/* Rank Number */}
                    <div className="w-8 text-center shrink-0">
                      {item.rank === 1 ? (
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border-2 border-black bg-[#FFDE59] text-black font-black text-xs shadow-[1px_1px_0px_0px_#000]">
                          1
                        </span>
                      ) : item.rank === 2 ? (
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border-2 border-black bg-slate-300 text-black font-black text-xs shadow-[1px_1px_0px_0px_#000]">
                          2
                        </span>
                      ) : item.rank === 3 ? (
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border-2 border-black bg-[#FF5722] text-white font-black text-xs shadow-[1px_1px_0px_0px_#000]">
                          3
                        </span>
                      ) : (
                        <span className="font-mono text-xs font-black text-slate-700 dark:text-slate-300">#{item.rank}</span>
                      )}
                    </div>

                    {/* Avatar & User Details */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="shrink-0 border-2 border-black rounded-full overflow-hidden shadow-[1px_1px_0px_0px_#000]">
                        <Avatar name={item.name} src={item.avatar} size="md" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/mentors/${item._id}`}
                            className="font-black text-xs sm:text-sm text-black dark:text-white hover:underline truncate uppercase"
                          >
                            {item.name}
                          </Link>
                          {isCurrentUser && (
                            <span className="px-1.5 py-0.5 rounded bg-black text-[#FFDE59] font-mono font-black text-[10px] uppercase">
                              You
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-mono text-slate-600 dark:text-slate-400 truncate max-w-xs">
                          {item.headline || `Level ${item.level} • ${item.levelTitle}`}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Badges & Metrics */}
                  <div className="flex items-center gap-4 sm:gap-6 shrink-0">
                    {/* Streak */}
                    <div className="hidden sm:flex items-center gap-1 text-xs font-black text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/40 px-2.5 py-1 rounded-md border border-black font-mono shadow-[1px_1px_0px_0px_#000]">
                      <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-600 stroke-[2.5]" />
                      <span>{item.currentStreak}d</span>
                    </div>

                    {/* Level Pill */}
                    <span className="hidden md:inline-block px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-black dark:text-white text-[11px] font-black font-mono border-2 border-black shadow-[2px_2px_0px_0px_#000]">
                      LVL {item.level}
                    </span>

                    {/* Score / Metric */}
                    <div className="text-right min-w-[90px]">
                      <span className="font-black text-sm text-black dark:text-white block leading-tight">
                        {getMetricLabel(item)}
                      </span>
                      <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">
                        {activeType === 'mentors' ? 'Teaching' : activeType === 'learners' ? 'Learned' : 'Experience'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-12 text-center text-xs font-bold text-slate-500">
              No rankings available for this category yet.
            </div>
          )}
        </div>
      </div>

      {/* Current User Standing Banner */}
      {currentUserRank && (
        <div className="border-[3.5px] border-black dark:border-slate-700 rounded-2xl bg-[#FFDE59] p-5 text-black shadow-[6px_6px_0px_0px_#000] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-black text-[#FFDE59] font-mono font-black text-base border-2 border-black shadow-[2px_2px_0px_0px_#000]">
              #{currentUserRank.rank}
            </div>
            <div>
              <p className="text-[11px] font-mono font-black uppercase tracking-wider text-black/80">
                Your Current Leaderboard Standing
              </p>
              <h4 className="font-black text-sm uppercase text-black">
                Rank #{currentUserRank.rank} • {getMetricLabel(currentUserRank)} • Level {currentUserRank.level} ({currentUserRank.levelTitle})
              </h4>
            </div>
          </div>

          <Link to="/explore">
            <button
              type="button"
              className="px-4 py-2 rounded-xl border-2 border-black bg-black text-white hover:bg-slate-800 font-black uppercase text-xs shadow-[3px_3px_0px_0px_#334155] flex items-center gap-2 cursor-pointer transition-all hover:translate-x-[-1px] hover:translate-y-[-1px]"
            >
              <span>Climb Higher</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </Link>
        </div>
      )}
    </div>
  );
};

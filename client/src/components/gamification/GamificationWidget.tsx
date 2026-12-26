import React from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  Award,
  Trophy,
  Sparkles,
  Zap,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Star
} from 'lucide-react';
import { GamificationSummary } from '../../types/gamification';

export interface GamificationWidgetProps {
  summary?: GamificationSummary | null;
  isLoading?: boolean;
  compact?: boolean;
}

export const GamificationWidget: React.FC<GamificationWidgetProps> = ({
  summary,
  isLoading,
  compact = false,
}) => {
  if (isLoading || !summary) {
    return (
      <div className="rounded-3xl bg-white border-2 border-black p-6 animate-pulse space-y-4 shadow-[4px_4px_0px_0px_#000]">
        <div className="h-5 w-40 bg-slate-200 rounded-lg" />
        <div className="h-3 w-full bg-slate-100 rounded-full" />
        <div className="flex gap-3">
          <div className="h-8 w-20 bg-slate-100 rounded-xl" />
          <div className="h-8 w-20 bg-slate-100 rounded-xl" />
        </div>
      </div>
    );
  }

  const {
    xp,
    level,
    levelTitle,
    progressPercent,
    xpNeeded,
    nextTierThreshold,
    currentStreak,
    badgesCount,
  } = summary;

  if (compact) {
    return (
      <div className="rounded-2xl bg-white border-2 border-black p-4 text-black shadow-[3px_3px_0px_0px_#000] space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-[#FFDE59] border border-black text-black font-black text-[10px] uppercase shadow-[1px_1px_0px_0px_#000]">
              Level {level}
            </span>
            <span className="font-black text-xs text-black">{levelTitle}</span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-black font-black bg-amber-100 px-2 py-0.5 rounded-lg border border-black shadow-[1px_1px_0px_0px_#000]">
            <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>{currentStreak}d Streak</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] font-bold text-slate-700">
            <span>{xp} XP</span>
            <span>{xpNeeded > 0 ? `${xpNeeded} XP to Next Tier` : 'Max Level'}</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 border border-black overflow-hidden">
            <div
              className="h-full rounded-full bg-[#FFDE59] transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-3xl bg-white border-2 border-black p-6 sm:p-7 text-black shadow-[4px_4px_0px_0px_#000]">
      <div className="space-y-5">
        {/* Top Badges & Streak Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFDE59] border-2 border-black text-black shadow-[2px_2px_0px_0px_#000]">
              <Zap className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-slate-600">
                  Learning Progress
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-200 border border-black text-black text-[10px] font-black shadow-[1px_1px_0px_0px_#000]">
                  Level {level}
                </span>
              </div>
              <h3 className="text-lg font-black text-black">{levelTitle}</h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Streak Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 border-2 border-black text-black text-xs font-black shadow-[2px_2px_0px_0px_#000]">
              <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
              <span>{currentStreak} Day Streak</span>
            </div>

            {/* Badges Pill */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-100 border-2 border-black text-black text-xs font-black shadow-[2px_2px_0px_0px_#000]">
              <Award className="w-4 h-4 text-black stroke-[2.5]" />
              <span>{badgesCount} Badges</span>
            </div>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="space-y-2.5 bg-[#FAF8F5] p-4 rounded-2xl border-2 border-black shadow-[2px_2px_0px_0px_#000]">
          <div className="flex items-center justify-between text-xs font-black">
            <span className="text-black flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-black stroke-[2.5]" />
              <span>{xp} Total Experience Points</span>
            </span>
            <span className="text-black font-mono font-bold">
              {progressPercent}% to Level {level + 1}
            </span>
          </div>

          <div className="w-full h-3 rounded-full bg-white border-2 border-black overflow-hidden">
            <div
              className="h-full rounded-full bg-[#FFDE59] transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
            <span>Tier Target: {nextTierThreshold} XP</span>
            <span>{xpNeeded > 0 ? `${xpNeeded} XP needed` : 'Maximum Tier'}</span>
          </div>
        </div>

        {/* Bottom Callout */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs pt-1 border-t-2 border-slate-100">
          <p className="font-bold text-slate-600">
            Earn XP by completing sessions, mentoring peers, and keeping your daily streak active!
          </p>
          <Link
            to="/leaderboard"
            className="font-black text-black hover:text-emerald-700 flex items-center gap-1 shrink-0 underline"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>View Leaderboard</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </Link>
        </div>
      </div>
    </div>
  );
};

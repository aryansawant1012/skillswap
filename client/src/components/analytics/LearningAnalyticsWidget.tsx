import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  TrendingUp,
  Clock,
  Award,
  BookOpen,
  Flame,
  Coins,
  ShieldCheck,
  Star,
  Users,
  Target,
  Sparkles,
  BarChart3
} from 'lucide-react';
import { api } from '../../api/client';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../common/Card';
import { UserAnalyticsData } from '../../types/workshop';

export const LearningAnalyticsWidget: React.FC = () => {
  const { data, isLoading } = useQuery<{ analytics: UserAnalyticsData }>({
    queryKey: ['my-learning-analytics'],
    queryFn: async () => {
      const res = await api.get('/analytics/me');
      return res.data?.data;
    },
  });

  if (isLoading) {
    return (
      <div className="rounded-3xl bg-white border-2 border-black p-8 text-center space-y-3 shadow-[4px_4px_0px_0px_#000]">
        <div className="animate-spin h-8 w-8 border-4 border-black border-t-[#FFDE59] rounded-full mx-auto" />
        <p className="text-xs font-black uppercase text-slate-700">Loading personalized learning analytics...</p>
      </div>
    );
  }

  const analytics = data?.analytics;
  if (!analytics) return null;

  const maxCategoryHours = Math.max(...(analytics.categoryDistribution.map((c) => c.hours) || [1]), 1);

  return (
    <div className="space-y-6">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Hours Invested */}
        <div className="rounded-2xl bg-[#FFDE59] border-2 border-black p-5 shadow-[4px_4px_0px_0px_#000] text-black space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-black">
              Hours Invested
            </span>
            <Clock className="w-4 h-4 text-black stroke-[2.5]" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black">{analytics.summary.hoursInvested}</span>
            <span className="text-xs font-bold text-black">hrs</span>
          </div>
          <p className="text-[11px] font-bold text-black">
            {analytics.learnerMetrics.totalHoursLearned}h learned • {analytics.mentorMetrics.totalHoursTaught}h taught
          </p>
        </div>

        {/* Learning Streak & Level */}
        <div className="rounded-2xl bg-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_#000] text-black space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-700">
              Study Streak
            </span>
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-black">{analytics.learnerMetrics.streak}</span>
            <span className="text-xs font-black uppercase text-amber-700">Days Active</span>
          </div>
          <p className="text-[11px] font-bold text-slate-600">
            Level {analytics.learnerMetrics.level}: {analytics.learnerMetrics.levelTitle}
          </p>
        </div>

        {/* Cohort Workshops Attended */}
        <div className="rounded-2xl bg-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_#000] text-black space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-700">
              Workshops Attended
            </span>
            <Users className="w-4 h-4 text-black stroke-[2.5]" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-black">{analytics.learnerMetrics.workshopsAttended}</span>
            <span className="text-xs font-black text-slate-600 uppercase">Masterclasses</span>
          </div>
          <p className="text-[11px] font-bold text-slate-600">
            Multi-peer cohort sessions
          </p>
        </div>

        {/* Teaching Revenue / Wallet balance */}
        <div className="rounded-2xl bg-white border-2 border-black p-5 shadow-[4px_4px_0px_0px_#000] text-black space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-700">
              {analytics.mentorMetrics.isMentor ? 'Teaching Revenue' : 'Wallet Balance'}
            </span>
            <Coins className="w-4 h-4 text-emerald-600 stroke-[2.5]" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-black">
              {analytics.mentorMetrics.isMentor
                ? analytics.mentorMetrics.totalEarningsCredits
                : analytics.learnerMetrics.currentBalance}
            </span>
            <span className="text-xs font-black text-emerald-700 uppercase">Credits</span>
          </div>
          <p className="text-[11px] font-bold text-slate-600">
            {analytics.learnerMetrics.inEscrow > 0
              ? `${analytics.learnerMetrics.inEscrow} credits currently in escrow`
              : 'Zero active holds in escrow'}
          </p>
        </div>
      </div>

      {/* Deep Dive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Hours Distribution */}
        <Card className="rounded-2xl border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000]">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-black stroke-[2.5]" /> Skill Competency Breakdown
                </CardTitle>
                <CardDescription>
                  Distribution of mentored learning hours by discipline
                </CardDescription>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#FAF8F5] border border-black text-black font-black text-[10px] uppercase shadow-[1px_1px_0px_0px_#000]">
                {analytics.categoryDistribution.length} Categories
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {analytics.categoryDistribution.length === 0 ? (
              <div className="py-8 text-center text-xs font-bold text-slate-500">
                No categorized session hours yet. Complete your first mentorship session to build your growth radar!
              </div>
            ) : (
              analytics.categoryDistribution.map((item) => {
                const percent = Math.min(100, Math.round((item.hours / maxCategoryHours) * 100));
                return (
                  <div key={item.category} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-black">
                      <span className="text-black">{item.category}</span>
                      <span className="text-slate-600 font-mono">
                        {item.hours} hrs ({item.sessions} sessions)
                      </span>
                    </div>
                    <div className="h-3 w-full bg-[#FAF8F5] border border-black rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#FFDE59] rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* 4-Week Velocity & Mentor Metrics */}
        <Card className="rounded-2xl border-2 border-black bg-white shadow-[4px_4px_0px_0px_#000]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-black stroke-[2.5]" /> Weekly Learning Cadence
            </CardTitle>
            <CardDescription>
              Progression over the last 4 weeks
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-4 gap-2 pt-1">
              {analytics.weeklyTrends.map((w, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border-2 border-black bg-[#FAF8F5] p-3 text-center space-y-1 shadow-[2px_2px_0px_0px_#000]"
                >
                  <span className="text-[10px] font-black uppercase text-slate-600 block truncate">
                    {w.week}
                  </span>
                  <div className="text-lg font-black text-black">
                    {(w.hoursLearned + w.hoursTaught).toFixed(1)}
                    <span className="text-[10px] font-bold text-slate-600">h</span>
                  </div>
                  <div className="text-[9px] font-bold text-slate-500 truncate">
                    {w.hoursLearned > 0 ? `${w.hoursLearned}h study` : 'No study'}
                  </div>
                </div>
              ))}
            </div>

            {/* Mentor Special Stats or Learner Goal */}
            {analytics.mentorMetrics.isMentor ? (
              <div className="rounded-2xl bg-emerald-100 border-2 border-black p-4 space-y-2 shadow-[2px_2px_0px_0px_#000]">
                <div className="flex items-center justify-between text-xs font-black">
                  <span className="text-emerald-950">Mentor Quality Index</span>
                  <span className="flex items-center gap-1 text-emerald-950">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    {analytics.mentorMetrics.ratingAvg.toFixed(1)} / 5.0
                  </span>
                </div>
                <div className="flex justify-between text-[11px] font-bold text-emerald-900 pt-1 border-t border-black">
                  <span>Completion Reliability:</span>
                  <span className="font-mono font-black">{analytics.mentorMetrics.completionRatePercent}%</span>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-sky-100 border-2 border-black p-4 space-y-2 shadow-[2px_2px_0px_0px_#000]">
                <div className="flex items-center justify-between text-xs font-black">
                  <span className="text-sky-950">Weekly Target: 5 Hours</span>
                  <span className="text-[10px] bg-[#FFDE59] text-black border border-black font-black px-2 py-0.5 rounded shadow-[1px_1px_0px_0px_#000]">
                    Active Goal
                  </span>
                </div>
                <p className="text-[11px] font-bold text-sky-950">
                  Maintain your daily streak and attend peer workshops to unlock gamified level titles faster!
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

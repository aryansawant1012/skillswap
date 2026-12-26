import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { Session } from '../models/Session.js';
import { User } from '../models/User.js';
import { Wallet } from '../models/Wallet.js';
import { Skill } from '../models/Skill.js';
import { Workshop } from '../models/Workshop.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AuthRequest } from '../middleware/auth.js';

/**
 * Get personalized learning & teaching analytics for the authenticated user
 * GET /api/analytics/me
 */
export const getUserAnalytics = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const userId = req.user._id;
    const userDoc = await User.findById(userId);
    if (!userDoc) throw ApiError.notFound('User not found');

    const wallet = await Wallet.findOne({ user: userId });

    // 1. Fetch user's completed sessions
    const completedSessions = await Session.find({
      $or: [{ learner: userId }, { mentor: userId }],
      status: 'completed',
    }).populate('skill', 'title category level');

    // 2. Category distribution calculation
    const categoryMap: Record<string, { category: string; hours: number; sessions: number }> = {};

    for (const s of completedSessions) {
      const category = (s.skill as any)?.category || 'General';
      const hours = (s.durationMinutes || 60) / 60;

      if (!categoryMap[category]) {
        categoryMap[category] = { category, hours: 0, sessions: 0 };
      }
      categoryMap[category].hours += hours;
      categoryMap[category].sessions += 1;
    }

    const categoryDistribution = Object.values(categoryMap).map((c) => ({
      ...c,
      hours: Number(c.hours.toFixed(1)),
    }));

    // 3. Weekly learning velocity (last 4 weeks)
    const now = new Date();
    const weeklyTrends = [
      { week: 'Week 1', hoursLearned: 0, hoursTaught: 0 },
      { week: 'Week 2', hoursLearned: 0, hoursTaught: 0 },
      { week: 'Week 3', hoursLearned: 0, hoursTaught: 0 },
      { week: 'Current Week', hoursLearned: 0, hoursTaught: 0 },
    ];

    for (const s of completedSessions) {
      const diffDays = Math.floor((now.getTime() - new Date(s.createdAt).getTime()) / (1000 * 60 * 60 * 24));
      const hours = (s.durationMinutes || 60) / 60;
      const isLearner = s.learner.toString() === userId.toString();

      let targetWeek = 3;
      if (diffDays > 21) targetWeek = 0;
      else if (diffDays > 14) targetWeek = 1;
      else if (diffDays > 7) targetWeek = 2;

      if (isLearner) {
        weeklyTrends[targetWeek].hoursLearned += hours;
      } else {
        weeklyTrends[targetWeek].hoursTaught += hours;
      }
    }

    // 4. Workshops attended & hosted
    const workshopsAttended = await Workshop.countDocuments({
      'attendees.user': userId,
    });
    const workshopsHosted = await Workshop.countDocuments({
      mentor: userId,
    });

    // 5. Mentor Performance Metrics (if user teaches)
    const mentorMetrics = {
      isMentor: userDoc.role === 'mentor' || userDoc.hoursTaught > 0,
      totalHoursTaught: userDoc.hoursTaught || 0,
      ratingAvg: userDoc.ratingAvg || 5.0,
      ratingCount: userDoc.ratingCount || 0,
      totalEarningsCredits: wallet?.earnedTotal || 0,
      completionRatePercent: userDoc.sessionsCompleted > 0 ? 98.5 : 100,
      workshopsHosted,
    };

    // 6. Learner Velocity Metrics
    const learnerMetrics = {
      totalHoursLearned: userDoc.hoursLearned || 0,
      sessionsAttended: completedSessions.filter((s) => s.learner.toString() === userId.toString()).length,
      workshopsAttended,
      currentBalance: wallet?.balance || 0,
      inEscrow: wallet?.pendingEscrow || 0,
      level: userDoc.level || 1,
      levelTitle: userDoc.levelTitle || 'Knowledge Seeker',
      xp: userDoc.xp || 0,
      streak: userDoc.currentStreak || 1,
    };

    sendSuccess(
      res,
      {
        analytics: {
          categoryDistribution,
          weeklyTrends,
          learnerMetrics,
          mentorMetrics,
          summary: {
            totalSessionsCompleted: userDoc.sessionsCompleted || completedSessions.length,
            hoursInvested: Number(((userDoc.hoursLearned || 0) + (userDoc.hoursTaught || 0)).toFixed(1)),
          },
        },
      },
      'Personal learning analytics retrieved'
    );
  } catch (err) {
    next(err);
  }
};

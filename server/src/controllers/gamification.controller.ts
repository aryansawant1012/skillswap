import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User.js';
import { Badge } from '../models/Badge.js';
import { UserBadge } from '../models/UserBadge.js';
import { GamificationService } from '../services/gamification.service.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AuthRequest } from '../middleware/auth.js';

export const getGamificationSummary = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const user = await User.findById(req.user._id);
    if (!user) throw ApiError.notFound('User not found');

    // Record activity and update daily streak
    await GamificationService.recordDailyActivity(user._id);
    await GamificationService.evaluateBadges(user._id);

    // Refresh user data after evaluation
    const updatedUser = await User.findById(req.user._id);
    const xp = updatedUser?.xp || 100;
    const levelInfo = GamificationService.calculateLevel(xp);

    const userBadges = await UserBadge.find({ user: user._id })
      .populate('badge')
      .sort({ unlockedAt: -1 })
      .limit(4);

    const recentBadges = userBadges.map((ub) => ({
      _id: (ub.badge as any)._id,
      slug: (ub.badge as any).slug,
      title: (ub.badge as any).title,
      description: (ub.badge as any).description,
      icon: (ub.badge as any).icon,
      category: (ub.badge as any).category,
      xpReward: (ub.badge as any).xpReward,
      unlockedAt: ub.unlockedAt,
    }));

    sendSuccess(res, {
      xp,
      level: levelInfo.level,
      levelTitle: levelInfo.title,
      progressPercent: levelInfo.progressPercent,
      currentTierBase: levelInfo.currentTierBase,
      nextTierThreshold: levelInfo.nextTierThreshold,
      xpNeeded: levelInfo.xpNeeded,
      currentStreak: updatedUser?.currentStreak || 1,
      longestStreak: updatedUser?.longestStreak || 1,
      badgesCount: updatedUser?.badgesCount || recentBadges.length,
      recentBadges,
    }, 'Gamification summary retrieved');
  } catch (error) {
    next(error);
  }
};

export const getAllBadges = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const allBadges = await Badge.find().sort({ xpReward: 1 });
    const userBadges = req.user
      ? await UserBadge.find({ user: req.user._id })
      : [];

    const unlockedMap = new Map<string, Date>();
    userBadges.forEach((ub) => {
      unlockedMap.set(ub.badge.toString(), ub.unlockedAt);
    });

    const formatted = allBadges.map((b) => ({
      _id: b._id,
      slug: b.slug,
      title: b.title,
      description: b.description,
      icon: b.icon,
      category: b.category,
      xpReward: b.xpReward,
      criteria: b.criteria,
      isUnlocked: unlockedMap.has(b._id.toString()),
      unlockedAt: unlockedMap.get(b._id.toString()) || null,
    }));

    sendSuccess(res, formatted, 'Badges retrieved');
  } catch (error) {
    next(error);
  }
};

export const getLeaderboard = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const type = (req.query.type as string) || 'xp';
    const limit = Math.min(50, Math.max(5, parseInt(req.query.limit as string, 10) || 20));

    let sortQuery: any = { xp: -1, sessionsCompleted: -1 };
    if (type === 'mentors') {
      sortQuery = { hoursTaught: -1, ratingAvg: -1, sessionsCompleted: -1 };
    } else if (type === 'learners') {
      sortQuery = { sessionsCompleted: -1, hoursLearned: -1, xp: -1 };
    }

    const users = await User.find({ status: 'active' })
      .select('name avatar headline role xp level levelTitle hoursTaught hoursLearned sessionsCompleted ratingAvg badgesCount currentStreak')
      .sort(sortQuery)
      .limit(limit);

    const rankedUsers = users.map((u, index) => ({
      rank: index + 1,
      _id: u._id,
      name: u.name,
      avatar: u.avatar,
      headline: u.headline,
      role: u.role,
      xp: u.xp || 100,
      level: u.level || 1,
      levelTitle: u.levelTitle || 'Novice',
      hoursTaught: u.hoursTaught || 0,
      hoursLearned: u.hoursLearned || 0,
      sessionsCompleted: u.sessionsCompleted || 0,
      ratingAvg: u.ratingAvg || 5.0,
      badgesCount: u.badgesCount || 0,
      currentStreak: u.currentStreak || 1,
    }));

    // Identify podium (Top 3)
    const podium = {
      first: rankedUsers[0] || null,
      second: rankedUsers[1] || null,
      third: rankedUsers[2] || null,
    };

    // Calculate current user's rank
    let currentUserRank = null;
    if (req.user) {
      const foundIndex = rankedUsers.findIndex(
        (u) => u._id.toString() === req.user!._id.toString()
      );
      if (foundIndex !== -1) {
        currentUserRank = rankedUsers[foundIndex];
      } else {
        // Find user position beyond the limit
        const countAhead = await User.countDocuments({
          status: 'active',
          ...getScoreFilter(type, req.user),
        });
        const fullUser = await User.findById(req.user._id).select(
          'name avatar headline role xp level levelTitle hoursTaught hoursLearned sessionsCompleted ratingAvg badgesCount currentStreak'
        );
        if (fullUser) {
          currentUserRank = {
            rank: countAhead + 1,
            _id: fullUser._id,
            name: fullUser.name,
            avatar: fullUser.avatar,
            headline: fullUser.headline,
            role: fullUser.role,
            xp: fullUser.xp || 100,
            level: fullUser.level || 1,
            levelTitle: fullUser.levelTitle || 'Novice',
            hoursTaught: fullUser.hoursTaught || 0,
            hoursLearned: fullUser.hoursLearned || 0,
            sessionsCompleted: fullUser.sessionsCompleted || 0,
            ratingAvg: fullUser.ratingAvg || 5.0,
            badgesCount: fullUser.badgesCount || 0,
            currentStreak: fullUser.currentStreak || 1,
          };
        }
      }
    }

    sendSuccess(res, {
      type,
      podium,
      leaderboard: rankedUsers,
      currentUserRank,
    }, 'Leaderboard retrieved');
  } catch (error) {
    next(error);
  }
};

function getScoreFilter(type: string, user: any) {
  if (type === 'mentors') {
    return { hoursTaught: { $gt: user.hoursTaught || 0 } };
  }
  if (type === 'learners') {
    return { sessionsCompleted: { $gt: user.sessionsCompleted || 0 } };
  }
  return { xp: { $gt: user.xp || 100 } };
}

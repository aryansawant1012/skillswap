import mongoose from 'mongoose';
import { User, IUser } from '../models/User.js';
import { Badge, IBadge } from '../models/Badge.js';
import { UserBadge } from '../models/UserBadge.js';
import { Wallet } from '../models/Wallet.js';
import { Notification } from '../models/Notification.js';

export interface LevelInfo {
  level: number;
  title: string;
  currentTierBase: number;
  nextTierThreshold: number;
  progressPercent: number;
  xpNeeded: number;
}

export class GamificationService {
  /**
   * Calculates level, title, and percentage to next level from total XP
   */
  public static calculateLevel(xp: number): LevelInfo {
    const tiers = [
      { level: 1, title: 'Novice', min: 0, max: 300 },
      { level: 2, title: 'Apprentice', min: 300, max: 700 },
      { level: 3, title: 'Scholar', min: 700, max: 1500 },
      { level: 4, title: 'Master', min: 1500, max: 3000 },
      { level: 5, title: 'Grandmaster', min: 3000, max: 10000 },
    ];

    for (const tier of tiers) {
      if (xp < tier.max) {
        const range = tier.max - tier.min;
        const progress = xp - tier.min;
        const progressPercent = Math.min(100, Math.max(0, Math.round((progress / range) * 100)));
        return {
          level: tier.level,
          title: tier.title,
          currentTierBase: tier.min,
          nextTierThreshold: tier.max,
          progressPercent,
          xpNeeded: tier.max - xp,
        };
      }
    }

    return {
      level: 5,
      title: 'Grandmaster',
      currentTierBase: 3000,
      nextTierThreshold: 10000,
      progressPercent: 100,
      xpNeeded: 0,
    };
  }

  /**
   * Awards XP to a user, updates their tier level, and triggers notifications on Level Up
   */
  public static async awardXP(
    userId: string | mongoose.Types.ObjectId,
    amount: number,
    reason: string
  ): Promise<IUser> {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    const previousLevel = user.level || 1;
    user.xp = (user.xp || 0) + amount;

    const levelInfo = this.calculateLevel(user.xp);
    user.level = levelInfo.level;
    user.levelTitle = levelInfo.title;

    await user.save();

    // If user leveled up, send a celebratory in-app notification
    if (levelInfo.level > previousLevel) {
      await Notification.create({
        recipient: user._id,
        type: 'achievement_unlocked',
        title: `🎉 Level Up! You reached Level ${levelInfo.level}: ${levelInfo.title}`,
        message: `Congratulations! Your learning activities have elevated you to ${levelInfo.title} status. Keep swapping skills!`,
        link: '/leaderboard',
      });
    }

    return user;
  }

  /**
   * Tracks daily consecutive login / interaction streaks and awards bonus XP
   */
  public static async recordDailyActivity(
    userId: string | mongoose.Types.ObjectId
  ): Promise<{ streak: number; streakBonusAwarded: boolean }> {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    const now = new Date();
    const lastActive = user.lastActiveDate ? new Date(user.lastActiveDate) : null;

    let streakBonusAwarded = false;

    if (!lastActive) {
      user.currentStreak = 1;
      user.longestStreak = 1;
      user.lastActiveDate = now;
      await user.save();
      return { streak: 1, streakBonusAwarded: false };
    }

    // Compare calendar days
    const isSameDay =
      now.getFullYear() === lastActive.getFullYear() &&
      now.getMonth() === lastActive.getMonth() &&
      now.getDate() === lastActive.getDate();

    if (isSameDay) {
      return { streak: user.currentStreak || 1, streakBonusAwarded: false };
    }

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday =
      yesterday.getFullYear() === lastActive.getFullYear() &&
      yesterday.getMonth() === lastActive.getMonth() &&
      yesterday.getDate() === lastActive.getDate();

    if (isYesterday) {
      user.currentStreak = (user.currentStreak || 1) + 1;
      if (user.currentStreak > (user.longestStreak || 1)) {
        user.longestStreak = user.currentStreak;
      }
      user.xp = (user.xp || 0) + 20; // 20 bonus XP for keeping daily streak
      streakBonusAwarded = true;
    } else {
      // Streak broken
      user.currentStreak = 1;
    }

    user.lastActiveDate = now;
    const levelInfo = this.calculateLevel(user.xp);
    user.level = levelInfo.level;
    user.levelTitle = levelInfo.title;

    await user.save();
    await this.evaluateBadges(user._id);

    return { streak: user.currentStreak, streakBonusAwarded };
  }

  /**
   * Evaluates all badge criteria for a user and unlocks eligible achievements
   */
  public static async evaluateBadges(
    userId: string | mongoose.Types.ObjectId
  ): Promise<IBadge[]> {
    const user = await User.findById(userId);
    if (!user) return [];

    const wallet = await Wallet.findOne({ user: user._id });
    const allBadges = await Badge.find();
    const unlockedUserBadges = await UserBadge.find({ user: user._id });
    const unlockedBadgeIds = new Set(unlockedUserBadges.map((ub) => ub.badge.toString()));

    const newlyUnlocked: IBadge[] = [];

    for (const badge of allBadges) {
      if (unlockedBadgeIds.has(badge._id.toString())) {
        continue; // Already unlocked
      }

      let qualified = false;

      switch (badge.slug) {
        case 'platform_pioneer':
          qualified = true; // Welcome badge for joining SkillSwap
          break;
        case 'first_session':
          qualified = (user.sessionsCompleted || 0) >= 1;
          break;
        case 'learning_enthusiast':
          qualified = (user.hoursLearned || 0) >= 2 || (user.sessionsCompleted || 0) >= 2;
          break;
        case 'knowledge_pioneer':
          qualified = (user.skillsOffered?.length || 0) >= 1;
          break;
        case 'master_mentor':
          qualified = (user.hoursTaught || 0) >= 3 || (user.sessionsCompleted || 0) >= 3;
          break;
        case 'century_club':
          qualified = (wallet?.balance || 0) >= 100 || (wallet?.earnedTotal || 0) >= 100;
          break;
        case 'streak_champion':
          qualified = (user.currentStreak || 1) >= 3 || (user.longestStreak || 1) >= 3;
          break;
        case 'five_star_guru':
          qualified = (user.ratingAvg || 5) >= 4.8 && (user.ratingCount || 0) >= 1;
          break;
        default:
          qualified = false;
      }

      if (qualified) {
        await UserBadge.create({
          user: user._id,
          badge: badge._id,
          unlockedAt: new Date(),
        });

        // Award badge XP bonus
        user.xp = (user.xp || 0) + badge.xpReward;
        user.badgesCount = (user.badgesCount || 0) + 1;

        // Recalculate level
        const levelInfo = this.calculateLevel(user.xp);
        user.level = levelInfo.level;
        user.levelTitle = levelInfo.title;

        // Trigger in-app notification
        await Notification.create({
          recipient: user._id,
          type: 'achievement_unlocked',
          title: `🏆 Badge Unlocked: ${badge.title}`,
          message: `${badge.description} (+${badge.xpReward} XP awarded!)`,
          link: '/profile',
        });

        newlyUnlocked.push(badge);
      }
    }

    if (newlyUnlocked.length > 0) {
      await user.save();
    }

    return newlyUnlocked;
  }
}

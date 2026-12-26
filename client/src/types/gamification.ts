export interface BadgeItem {
  _id: string;
  slug: string;
  title: string;
  description: string;
  icon: string;
  category: 'learning' | 'mentorship' | 'community' | 'milestone';
  xpReward: number;
  criteria: {
    type: string;
    target: number;
  };
  isUnlocked: boolean;
  unlockedAt: string | null;
}

export interface GamificationSummary {
  xp: number;
  level: number;
  levelTitle: string;
  progressPercent: number;
  currentTierBase: number;
  nextTierThreshold: number;
  xpNeeded: number;
  currentStreak: number;
  longestStreak: number;
  badgesCount: number;
  recentBadges: BadgeItem[];
}

export interface LeaderboardItem {
  rank: number;
  _id: string;
  name: string;
  avatar?: string;
  headline?: string;
  role: string;
  xp: number;
  level: number;
  levelTitle: string;
  hoursTaught: number;
  hoursLearned: number;
  sessionsCompleted: number;
  ratingAvg: number;
  badgesCount: number;
  currentStreak: number;
}

export interface LeaderboardResponse {
  type: 'xp' | 'mentors' | 'learners';
  podium: {
    first: LeaderboardItem | null;
    second: LeaderboardItem | null;
    third: LeaderboardItem | null;
  };
  leaderboard: LeaderboardItem[];
  currentUserRank: LeaderboardItem | null;
}

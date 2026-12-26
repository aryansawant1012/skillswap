export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export const SKILL_CATEGORIES = [
  'Programming',
  'Web Development',
  'Mobile Development',
  'AI/ML',
  'Data Science',
  'Cyber Security',
  'Design',
  'Marketing',
  'Business',
  'Languages',
  'Photography',
  'Music',
  'Other',
] as const;

export type SkillCategoryType = (typeof SKILL_CATEGORIES)[number];

export interface MentorSummary {
  _id: string;
  name: string;
  avatar?: string;
  headline?: string;
  bio?: string;
  ratingAvg: number;
  ratingCount: number;
  location?: string;
  languages?: string[];
  hoursTaught?: number;
  sessionsCompleted?: number;
}

export interface Skill {
  _id: string;
  mentor: MentorSummary;
  title: string;
  category: string;
  level: SkillLevel;
  description: string;
  tags: string[];
  hourlyRateCredits: number;
  durationMinutes: number;
  isVerified: boolean;
  isActive: boolean;
  totalSessions: number;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
}

export interface SkillCategoryItem {
  name: string;
  skillCount: number;
}

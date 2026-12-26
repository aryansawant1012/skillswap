import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Badge } from '../models/Badge.js';

const defaultBadges = [
  {
    slug: 'platform_pioneer',
    title: 'Platform Pioneer',
    description: 'Joined the SkillSwap collaborative learning movement and established your wallet.',
    icon: 'Sparkles',
    category: 'milestone',
    xpReward: 50,
    criteria: { type: 'registration', target: 1 },
  },
  {
    slug: 'first_session',
    title: 'First Exchange',
    description: 'Completed your very first collaborative learning session on the platform.',
    icon: 'BookOpen',
    category: 'learning',
    xpReward: 100,
    criteria: { type: 'sessions_completed', target: 1 },
  },
  {
    slug: 'learning_enthusiast',
    title: 'Learning Enthusiast',
    description: 'Completed multiple peer learning sessions to broaden your skillset.',
    icon: 'GraduationCap',
    category: 'learning',
    xpReward: 150,
    criteria: { type: 'sessions_completed', target: 2 },
  },
  {
    slug: 'knowledge_pioneer',
    title: 'Knowledge Pioneer',
    description: 'Listed your first skill module to teach and mentor peers in the marketplace.',
    icon: 'Award',
    category: 'mentorship',
    xpReward: 100,
    criteria: { type: 'skills_listed', target: 1 },
  },
  {
    slug: 'master_mentor',
    title: 'Master Mentor',
    description: 'Conducted 3+ teaching sessions and shared valuable technical expertise.',
    icon: 'ShieldCheck',
    category: 'mentorship',
    xpReward: 250,
    criteria: { type: 'hours_taught', target: 3 },
  },
  {
    slug: 'century_club',
    title: 'Century Club',
    description: 'Accumulated 100+ SkillSwap credits through teaching and collaborative engagement.',
    icon: 'Coins',
    category: 'milestone',
    xpReward: 200,
    criteria: { type: 'credits_earned', target: 100 },
  },
  {
    slug: 'streak_champion',
    title: 'Streak Champion',
    description: 'Maintained an active 3-day consecutive learning streak.',
    icon: 'Flame',
    category: 'community',
    xpReward: 150,
    criteria: { type: 'streak_days', target: 3 },
  },
  {
    slug: 'five_star_guru',
    title: '5-Star Guru',
    description: 'Earned top ratings on your mentorship sessions for stellar guidance.',
    icon: 'Star',
    category: 'mentorship',
    xpReward: 300,
    criteria: { type: 'rating', target: 5 },
  },
];

export async function seedBadges() {
  await connectDB();
  console.log('[Seed] Seeding default badges...');

  for (const b of defaultBadges) {
    await Badge.findOneAndUpdate(
      { slug: b.slug },
      { $set: b },
      { upsert: true, new: true }
    );
  }

  const count = await Badge.countDocuments();
  console.log(`[Seed] Default badges successfully populated! Total in DB: ${count}`);
}

if (process.argv[1]?.includes('seedBadges')) {
  seedBadges()
    .then(async () => {
      await mongoose.disconnect();
      console.log('[Seed] Database disconnected.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[Seed Error]:', err);
      process.exit(1);
    });
}

import mongoose from 'mongoose';
import http from 'http';
import axios from 'axios';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Badge } from '../models/Badge.js';
import { UserBadge } from '../models/UserBadge.js';
import { GamificationService } from '../services/gamification.service.js';
import { createApp } from '../app.js';
import { generateAccessToken } from '../utils/jwt.js';

async function testPhase8Features() {
  await connectDB();
  const app = createApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(5098, () => {
      console.log('[Phase 8 Test] Test server running on port 5098');
      resolve();
    });
  });

  const client = axios.create({
    baseURL: 'http://localhost:5098/api',
    validateStatus: () => true,
  });

  try {
    const learner = await User.findOne({ email: 'learner@skillswap.com' });
    const mentor = await User.findOne({ email: 'mentor@skillswap.com' });

    if (!learner || !mentor) {
      throw new Error('Seed users not found in database');
    }

    const learnerToken = generateAccessToken({
      userId: learner._id.toString(),
      role: learner.role,
      email: learner.email,
    });

    // 1. Verify Badges Catalog
    console.log('[Phase 8 Test] 1. Fetching platform badges catalog...');
    const badgesRes = await client.get('/gamification/badges', {
      headers: { Authorization: `Bearer ${learnerToken}` },
    });

    console.log('[Phase 8 Test] Badges HTTP Status:', badgesRes.status);
    console.log('[Phase 8 Test] Total badges returned:', badgesRes.data?.data?.length);

    if (badgesRes.status !== 200 || badgesRes.data?.data?.length === 0) {
      throw new Error(`Failed to fetch badges: ${JSON.stringify(badgesRes.data)}`);
    }

    // 2. Fetch User Gamification Summary
    console.log('[Phase 8 Test] 2. Fetching user gamification summary...');
    const summaryRes = await client.get('/gamification/summary', {
      headers: { Authorization: `Bearer ${learnerToken}` },
    });

    console.log('[Phase 8 Test] Summary status:', summaryRes.status);
    if (summaryRes.status !== 200) {
      throw new Error(`Failed to fetch summary: ${JSON.stringify(summaryRes.data)}`);
    }

    console.log('[Phase 8 Test] Initial XP:', summaryRes.data.data.xp);
    console.log('[Phase 8 Test] Initial Level:', summaryRes.data.data.level, summaryRes.data.data.levelTitle);
    console.log('[Phase 8 Test] Current Streak:', summaryRes.data.data.currentStreak);

    // 3. Test XP Progression & Level-Up
    console.log('[Phase 8 Test] 3. Testing XP award & Level-Up transition...');
    const updatedUser = await GamificationService.awardXP(learner._id, 300, 'Test XP Progression');
    const newLevelInfo = GamificationService.calculateLevel(updatedUser.xp);

    console.log(`[Phase 8 Test] New XP: ${updatedUser.xp} -> Level ${updatedUser.level}: ${updatedUser.levelTitle}`);
    if (updatedUser.xp < 400 || updatedUser.level < 2) {
      throw new Error('User did not reach Level 2 after 300+ XP award');
    }

    // 4. Test Daily Streak Tracking
    console.log('[Phase 8 Test] 4. Testing daily streak update...');
    const streakResult = await GamificationService.recordDailyActivity(learner._id);
    console.log('[Phase 8 Test] Streak recorded:', streakResult.streak);

    // 5. Test Badge Unlocking
    console.log('[Phase 8 Test] 5. Evaluating and unlocking eligible badges...');
    const unlockedBadges = await GamificationService.evaluateBadges(learner._id);
    console.log('[Phase 8 Test] Badges evaluated. Newly unlocked count:', unlockedBadges.length);

    const userBadgesCount = await UserBadge.countDocuments({ user: learner._id });
    console.log('[Phase 8 Test] Total user badges unlocked in DB:', userBadgesCount);

    if (userBadgesCount < 1) {
      throw new Error('Platform Pioneer or eligible badge should be unlocked');
    }

    // 6. Test Leaderboard: XP Type
    console.log('[Phase 8 Test] 6. Testing Overall XP Leaderboard endpoint...');
    const xpLeaderboardRes = await client.get('/gamification/leaderboard?type=xp');
    console.log('[Phase 8 Test] XP Leaderboard HTTP Status:', xpLeaderboardRes.status);

    if (xpLeaderboardRes.status !== 200) {
      throw new Error(`Failed to fetch XP leaderboard: ${JSON.stringify(xpLeaderboardRes.data)}`);
    }

    const { podium, leaderboard } = xpLeaderboardRes.data.data;
    console.log('[Phase 8 Test] Podium 1st place:', podium.first?.name, `(${podium.first?.xp} XP)`);
    console.log('[Phase 8 Test] Leaderboard entries count:', leaderboard.length);

    if (!podium.first || leaderboard.length === 0) {
      throw new Error('Leaderboard should contain entries');
    }

    // Verify ordering: 1st rank has highest XP
    if (leaderboard.length >= 2 && leaderboard[0].xp < leaderboard[1].xp) {
      throw new Error('Leaderboard is not correctly sorted by XP descending');
    }

    // 7. Test Leaderboard: Mentors Type
    console.log('[Phase 8 Test] 7. Testing Top Mentors Leaderboard...');
    const mentorLeaderboardRes = await client.get('/gamification/leaderboard?type=mentors');
    if (mentorLeaderboardRes.status !== 200) {
      throw new Error('Failed to fetch mentor leaderboard');
    }
    console.log('[Phase 8 Test] Top mentor:', mentorLeaderboardRes.data.data.podium.first?.name);

    console.log('[Phase 8 Test] ALL PHASE 8 GAMIFICATION, BADGES & LEADERBOARD TESTS PASSED! ✅');
  } finally {
    server.close();
    await mongoose.disconnect();
    console.log('[Phase 8 Test] Database disconnected and test server closed.');
  }
}

testPhase8Features().catch((err) => {
  console.error('[Phase 8 Test Error]:', err);
  process.exit(1);
});

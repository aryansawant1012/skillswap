import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Skill } from '../models/Skill.js';
import { Wallet } from '../models/Wallet.js';
import { Session } from '../models/Session.js';
import { WalletService } from '../services/wallet.service.js';
import axios from 'axios';
import http from 'http';
import { createApp } from '../app.js';
import { generateAccessToken } from '../utils/jwt.js';

async function testSessionLifecycle() {
  await connectDB();
  const app = createApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(5096, () => {
      console.log('[Session Test] Test server running on port 5096');
      resolve();
    });
  });

  const client = axios.create({
    baseURL: 'http://localhost:5096/api',
    validateStatus: () => true,
  });

  try {
    const learner = await User.findOne({ email: 'learner@skillswap.com' });
    const mentor = await User.findOne({ email: 'mentor@skillswap.com' });
    const skill = await Skill.findOne({ mentor: mentor?._id });

    if (!learner || !mentor || !skill) {
      throw new Error('Required seed entities not found');
    }

    const learnerToken = generateAccessToken({
      userId: learner._id.toString(),
      role: learner.role,
      email: learner.email,
    });

    const mentorToken = generateAccessToken({
      userId: mentor._id.toString(),
      role: mentor.role,
      email: mentor.email,
    });

    // 1. Learner books a session
    console.log('[Session Test] 1. Learner booking session...');
    const bookRes = await client.post(
      '/sessions',
      {
        skillId: skill._id.toString(),
        scheduledDate: '2026-09-18',
        startTime: '15:00',
        endTime: '16:00',
        notes: 'Looking forward to diving into backprop with PyTorch!',
      },
      { headers: { Authorization: `Bearer ${learnerToken}` } }
    );

    console.log('[Session Test] Book status:', bookRes.status);
    if (bookRes.status !== 201) {
      throw new Error(`Booking failed: ${JSON.stringify(bookRes.data)}`);
    }

    const sessionId = bookRes.data.data._id;
    console.log('[Session Test] Session booked successfully! ID:', sessionId);

    // Verify learner has escrow locked
    const learnerWallet = await WalletService.getOrCreateWallet(learner._id);
    console.log(`[Session Test] Learner pendingEscrow: ${learnerWallet.pendingEscrow} Credits`);
    if (learnerWallet.pendingEscrow < skill.hourlyRateCredits) {
      throw new Error('Learner pendingEscrow was not locked');
    }

    // 2. Conflict prevention test
    console.log('[Session Test] 2. Testing double booking prevention...');
    // Mentor accepts first session so it's scheduled
    await client.patch(
      `/sessions/${sessionId}/status`,
      { status: 'accepted' },
      { headers: { Authorization: `Bearer ${mentorToken}` } }
    );

    // Another attempt to book exact same slot
    const conflictRes = await client.post(
      '/sessions',
      {
        skillId: skill._id.toString(),
        scheduledDate: '2026-09-18',
        startTime: '15:00',
        endTime: '16:00',
      },
      { headers: { Authorization: `Bearer ${learnerToken}` } }
    );

    console.log('[Session Test] Double-booking attempt HTTP code:', conflictRes.status);
    if (conflictRes.status !== 409) {
      throw new Error(`Expected 409 conflict, got: ${conflictRes.status}`);
    }
    console.log('[Session Test] Conflict correctly prevented! ✅');

    // 3. Confirm completion and credit payout
    console.log('[Session Test] 3. Learner confirming completion & releasing credits...');
    const mentorWalletBefore = await WalletService.getOrCreateWallet(mentor._id);

    const confirmRes = await client.post(
      `/sessions/${sessionId}/confirm`,
      { rating: 5, learnerFeedback: 'Outstanding mentor!' },
      { headers: { Authorization: `Bearer ${learnerToken}` } }
    );

    console.log('[Session Test] Confirm status:', confirmRes.status);
    if (confirmRes.status !== 200) {
      throw new Error(`Confirm failed: ${JSON.stringify(confirmRes.data)}`);
    }

    const mentorWalletAfter = await WalletService.getOrCreateWallet(mentor._id);
    console.log(
      `[Session Test] Mentor balance before: ${mentorWalletBefore.balance} -> after: ${mentorWalletAfter.balance}`
    );

    if (mentorWalletAfter.balance !== mentorWalletBefore.balance + skill.hourlyRateCredits) {
      throw new Error('Mentor did not receive the credit payout');
    }

    console.log('[Session Test] ALL SESSION LIFECYCLE TESTS PASSED! ✅');
  } finally {
    server.close();
    await mongoose.disconnect();
    console.log('[Session Test] Database disconnected.');
  }
}

testSessionLifecycle().catch((err) => {
  console.error('[Session Test Error]:', err);
  process.exit(1);
});

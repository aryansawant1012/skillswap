import axios from 'axios';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Session } from '../models/Session.js';
import { Skill } from '../models/Skill.js';
import { Wallet } from '../models/Wallet.js';
import { Certificate } from '../models/Certificate.js';
import { generateAccessToken } from '../utils/jwt.js';

const TEST_PORT = 5096;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

async function runPhase12Test() {
  console.log('[Phase 12 Test] Connecting to MongoDB and launching Express test server...');
  await connectDB();
  const app = createApp();

  const server = app.listen(TEST_PORT, async () => {
    console.log(`[Phase 12 Test] Express test server listening on port ${TEST_PORT}`);
    try {
      // 1. Get test users
      console.log('[Phase 12 Test] 1. Loading test Learner and Mentor users...');
      let learner = await User.findOne({ email: 'learner@skillswap.com' });
      let mentor = await User.findOne({ email: 'mentor@skillswap.com' });
      let sampleSkill = await Skill.findOne({ mentor: mentor?._id });

      if (!learner || !mentor || !sampleSkill) {
        throw new Error('Required seed users or skills not found. Run seed script first.');
      }

      const learnerToken = generateAccessToken({
        userId: learner._id.toString(),
        role: learner.role,
        email: learner.email,
      });
      const learnerHeaders = { Authorization: `Bearer ${learnerToken}` };

      const mentorToken = generateAccessToken({
        userId: mentor._id.toString(),
        role: mentor.role,
        email: mentor.email,
      });
      const mentorHeaders = { Authorization: `Bearer ${mentorToken}` };

      // 2. Test Credit Packages Catalog
      console.log('[Phase 12 Test] 2. Querying Public Credit Top-Up Packages...');
      const packagesRes = await axios.get(`${BASE_URL}/api/wallet/packages`);
      console.log('[Phase 12 Test] Credit Packages HTTP Status:', packagesRes.status);
      const packages = packagesRes.data.data.packages;
      console.log(`[Phase 12 Test] Total Packages Available: ${packages.length}`);
      for (const pkg of packages) {
        console.log(`  - ${pkg.name}: ${pkg.totalCredits} credits for $${pkg.priceUsd} (Perks: ${pkg.perks.join(', ')})`);
      }
      if (packages.length < 4) {
        throw new Error('Expected at least 4 tiered credit packages');
      }

      // 3. Test Credit Purchase / Simulated Top-Up
      console.log('[Phase 12 Test] 3. Testing Credit Top-Up with Simulated Card Checkout (Scholar Tier)...');
      const initialWallet = await Wallet.findOne({ user: learner._id });
      const initialBalance = initialWallet?.balance || 0;

      const topUpRes = await axios.post(
        `${BASE_URL}/api/wallet/topup`,
        {
          packageId: 'scholar',
          paymentMethod: 'card',
        },
        { headers: learnerHeaders }
      );
      console.log('[Phase 12 Test] Top-Up HTTP Status:', topUpRes.status);
      const newBalance = topUpRes.data.data.wallet.balance;
      const creditsAdded = topUpRes.data.data.addedCredits;
      console.log(`[Phase 12 Test] Wallet Balance increased: ${initialBalance} -> ${newBalance} (+${creditsAdded} credits)`);
      if (newBalance !== initialBalance + creditsAdded) {
        throw new Error(`Balance calculation mismatch: expected ${initialBalance + creditsAdded}, got ${newBalance}`);
      }

      // 4. Test Session Completion & Automatic Certificate Issuance
      console.log('[Phase 12 Test] 4. Creating and finalizing high-rated session to trigger automatic Certificate issuance...');
      // Ensure learner has enough balance for test session
      const testSession = await Session.create({
        mentor: mentor._id,
        learner: learner._id,
        skill: sampleSkill._id,
        scheduledDate: '2026-09-06',
        startTime: '10:00',
        endTime: '11:00',
        durationMinutes: 60,
        creditAmount: 20,
        meetingLink: 'https://meet.skillswap.com/phase12-classroom-test',
        status: 'ongoing',
        notes: 'Interactive code architecture & design patterns mentorship session',
      });

      // Place initial escrow on wallet for clean payout test
      await Wallet.updateOne({ user: learner._id }, { $inc: { pendingEscrow: 20 } });

      const confirmRes = await axios.post(
        `${BASE_URL}/api/sessions/${testSession._id}/confirm`,
        {
          rating: 5,
          learnerFeedback: 'Sensational mentor! Mastered advanced design patterns and system design principles.',
        },
        { headers: learnerHeaders }
      );
      console.log('[Phase 12 Test] Confirm Session HTTP Status:', confirmRes.status);
      const autoCertificate = confirmRes.data.data.certificate;
      if (!autoCertificate) {
        throw new Error('Expected certificate to be automatically issued for 5-star session completion');
      }
      console.log(`[Phase 12 Test] Automatic Certificate Issued! Code: ${autoCertificate.certificateCode}`);
      console.log(`[Phase 12 Test] Verification Hash: ${autoCertificate.verificationHash}`);

      // 5. Test Public Certificate Verification Endpoint
      console.log(`[Phase 12 Test] 5. Querying Public Verification Portal for Code: ${autoCertificate.certificateCode}...`);
      const verifyRes = await axios.get(`${BASE_URL}/api/certificates/verify/${autoCertificate.certificateCode}`);
      console.log('[Phase 12 Test] Verification HTTP Status:', verifyRes.status);
      const verifiedData = verifyRes.data.data.certificate;
      console.log(`[Phase 12 Test] Verified Skill: "${verifiedData.skillTitle}"`);
      console.log(`[Phase 12 Test] Recipient Learner: ${verifiedData.learner.name}`);
      console.log(`[Phase 12 Test] Endorsing Mentor: ${verifiedData.mentor.name}`);
      console.log(`[Phase 12 Test] Cryptographic Hash Authentic: ${verifiedData.isAuthentic} ✅`);
      if (!verifiedData.isAuthentic) {
        throw new Error('Certificate cryptographic verification failed');
      }

      // 6. Test Tampered / Invalid Certificate Rejection
      console.log('[Phase 12 Test] 6. Testing Invalid Certificate Code Rejection (HTTP 404)...');
      try {
        await axios.get(`${BASE_URL}/api/certificates/verify/FAKE-INVALID-CODE-9999`);
        throw new Error('Expected 404 for non-existent certificate');
      } catch (err: any) {
        console.log('[Phase 12 Test] Invalid certificate rejected properly with status:', err?.response?.status || err?.status);
        if ((err?.response?.status || err?.status) !== 404) {
          throw new Error(`Expected 404, got ${err?.response?.status}`);
        }
      }

      // 7. Test Learner My-Certificates Endpoint
      console.log('[Phase 12 Test] 7. Fetching Learner Profile Certificates...');
      const myCertsRes = await axios.get(`${BASE_URL}/api/certificates/my`, { headers: learnerHeaders });
      console.log('[Phase 12 Test] My Certificates HTTP Status:', myCertsRes.status);
      console.log(`[Phase 12 Test] Learner has ${myCertsRes.data.data.count} verified certificates on record`);
      if (myCertsRes.data.data.count < 1) {
        throw new Error('Learner certificates list is empty');
      }

      console.log('\n[Phase 12 Test] ALL PHASE 12 INTERACTIVE CLASSROOM, CERTIFICATES & CREDIT CHECKOUT TESTS PASSED! ✅\n');
    } catch (err: any) {
      console.error('[Phase 12 Test] Test encountered error:', err?.response?.data || err?.message || err);
      process.exitCode = 1;
    } finally {
      server.close(async () => {
        await mongoose.disconnect();
        console.log('[Phase 12 Test] Database disconnected and test server closed.');
        process.exit(process.exitCode || 0);
      });
    }
  });
}

runPhase12Test();

import axios from 'axios';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Session } from '../models/Session.js';
import { Skill } from '../models/Skill.js';
import { generateAccessToken } from '../utils/jwt.js';

const TEST_PORT = 5097;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

async function runPhase11Test() {
  console.log('[Phase 11 Test] Connecting to MongoDB and starting Express test server...');
  await connectDB();
  const app = createApp();

  const server = app.listen(TEST_PORT, async () => {
    console.log(`[Phase 11 Test] Express test server listening on port ${TEST_PORT}`);
    try {
      // 1. Authenticate as Administrator
      console.log('[Phase 11 Test] 1. Authenticating as Administrator...');
      const adminLoginRes = await axios.post(`${BASE_URL}/api/auth/login`, {
        email: 'admin@skillswap.com',
        password: 'AdminPass123!',
      });
      console.log('[Phase 11 Test] Admin Login HTTP Status:', adminLoginRes.status);
      const adminToken = adminLoginRes.data?.data?.accessToken;
      if (!adminToken) {
        throw new Error('Admin login failed to return access token');
      }
      const adminAuthHeaders = { Authorization: `Bearer ${adminToken}` };

      // 2. Test Non-Admin Forbidden Access (learner token)
      console.log('[Phase 11 Test] 2. Testing Non-Admin Access Denial (HTTP 403)...');
      const sampleLearnerUser = await User.findOne({ role: 'learner' });
      if (!sampleLearnerUser) throw new Error('Learner user not found');
      const learnerToken = generateAccessToken({
        userId: sampleLearnerUser._id.toString(),
        role: sampleLearnerUser.role,
        email: sampleLearnerUser.email,
      });
      try {
        await axios.get(`${BASE_URL}/api/admin/analytics`, {
          headers: { Authorization: `Bearer ${learnerToken}` },
        });
        throw new Error('Learner unexpectedly accessed admin endpoint!');
      } catch (err: any) {
        console.log('[Phase 11 Test] Non-admin properly rejected with status:', err?.response?.status || err?.status);
        if ((err?.response?.status || err?.status) !== 403) {
          throw new Error(`Expected 403 Forbidden, got ${err?.response?.status}`);
        }
      }

      // 3. Test Platform Analytics Endpoint
      console.log('[Phase 11 Test] 3. Fetching Platform-Wide Analytics...');
      const analyticsRes = await axios.get(`${BASE_URL}/api/admin/analytics`, {
        headers: adminAuthHeaders,
      });
      console.log('[Phase 11 Test] Analytics HTTP Status:', analyticsRes.status);
      const analytics = analyticsRes.data.data;
      console.log(`[Phase 11 Test] Total Users: ${analytics.users.total} (${analytics.users.mentors} Mentors, ${analytics.users.learners} Learners, ${analytics.users.admins} Admins)`);
      console.log(`[Phase 11 Test] Credit Economy: ${analytics.economy.totalInCirculation} In Circulation, ${analytics.economy.lockedInEscrow} Locked in Escrow`);
      console.log(`[Phase 11 Test] Total Mentorship Hours Taught: ${analytics.sessions.totalHoursTaught} hrs`);
      console.log(`[Phase 11 Test] Category Distribution (${analytics.categoryDistribution.length} categories):`, analytics.categoryDistribution.map((c: any) => `${c.category}: ${c.count}`).join(', '));

      // 4. Test Users Registry & Search
      console.log('[Phase 11 Test] 4. Querying Users Registry with Search & Pagination...');
      const usersRes = await axios.get(`${BASE_URL}/api/admin/users?limit=5`, {
        headers: adminAuthHeaders,
      });
      console.log('[Phase 11 Test] Users List HTTP Status:', usersRes.status);
      console.log(`[Phase 11 Test] Page 1 returned ${usersRes.data.data.users.length} users out of ${usersRes.data.data.total} total`);
      const targetUser = usersRes.data.data.users.find((u: any) => u.email !== 'admin@skillswap.com');
      if (!targetUser) throw new Error('Could not find candidate user for moderation test');

      // 5. Test User Status Suspension & Reactivation
      console.log(`[Phase 11 Test] 5. Suspending user ${targetUser.email}...`);
      const suspendRes = await axios.patch(
        `${BASE_URL}/api/admin/users/${targetUser._id}/status`,
        { status: 'suspended' },
        { headers: adminAuthHeaders }
      );
      console.log('[Phase 11 Test] Suspend HTTP Status:', suspendRes.status);
      console.log('[Phase 11 Test] Updated user status:', suspendRes.data.user.status);

      // Reactivate user
      const reactivateRes = await axios.patch(
        `${BASE_URL}/api/admin/users/${targetUser._id}/status`,
        { status: 'active' },
        { headers: adminAuthHeaders }
      );
      console.log('[Phase 11 Test] Reactivated user status:', reactivateRes.data.user.status);

      // 6. Test Admin Bonus Credit Grant
      console.log(`[Phase 11 Test] 6. Granting 25 bonus credits to ${targetUser.name}...`);
      const grantRes = await axios.post(
        `${BASE_URL}/api/admin/users/${targetUser._id}/credit-grant`,
        { amount: 25, reason: 'University Major Project Outstanding Peer Contributor Award' },
        { headers: adminAuthHeaders }
      );
      console.log('[Phase 11 Test] Credit Grant HTTP Status:', grantRes.status);
      console.log(`[Phase 11 Test] New User Wallet Balance: ${grantRes.data.wallet.balance} credits`);

      // 7. Test Dispute Arbitration Resolution
      console.log('[Phase 11 Test] 7. Testing Session Dispute Mediation...');
      // Create a simulated disputed session
      const sampleMentor = await User.findOne({ role: 'mentor' });
      const sampleLearner = await User.findOne({ role: 'learner' });
      const sampleSkill = await Skill.findOne();
      if (sampleMentor && sampleLearner && sampleSkill) {
        const testSession = await Session.create({
          mentor: sampleMentor._id,
          learner: sampleLearner._id,
          skill: sampleSkill._id,
          scheduledDate: '2026-09-06',
          startTime: '14:00',
          endTime: '15:00',
          durationMinutes: 60,
          creditAmount: 20,
          meetingLink: 'https://meet.skillswap.com/test-dispute',
          status: 'disputed',
          notes: 'Learner claimed mentor had microphone connectivity issues.',
        });

        const resolveRes = await axios.patch(
          `${BASE_URL}/api/admin/disputes/${testSession._id}/resolve`,
          { decision: 'refund_learner', resolutionNotes: 'Verified audio drop out. Credits refunded.' },
          { headers: adminAuthHeaders }
        );
        console.log('[Phase 11 Test] Dispute Resolution HTTP Status:', resolveRes.status);
        console.log('[Phase 11 Test] Resolved Session Status:', resolveRes.data.session.status);
      }

      // 8. Test Infrastructure Health Diagnostics
      console.log('[Phase 11 Test] 8. Checking Live System Diagnostics...');
      const healthRes = await axios.get(`${BASE_URL}/api/admin/health`, {
        headers: adminAuthHeaders,
      });
      console.log('[Phase 11 Test] Health Diagnostics HTTP Status:', healthRes.status);
      console.log('[Phase 11 Test] Gateway Status:', healthRes.data.health.gateway.status, `(Uptime: ${healthRes.data.health.gateway.uptimeSeconds}s)`);
      console.log('[Phase 11 Test] Database Status:', healthRes.data.health.database.status, `(${healthRes.data.health.database.latencyMs}ms latency)`);
      console.log('[Phase 11 Test] AI Microservice Status:', healthRes.data.health.aiMicroservice.status, `(${healthRes.data.health.aiMicroservice.latencyMs}ms latency)`);

      console.log('[Phase 11 Test] ALL PHASE 11 ADMIN DASHBOARD & GOVERNANCE TESTS PASSED! ✅');
    } catch (err: any) {
      console.error('[Phase 11 Test] Test failed with error:', err?.response?.data || err?.message || err);
      process.exitCode = 1;
    } finally {
      server.close(async () => {
        await mongoose.disconnect();
        console.log('[Phase 11 Test] Database disconnected and test server closed.');
        process.exit(process.exitCode || 0);
      });
    }
  });
}

runPhase11Test();

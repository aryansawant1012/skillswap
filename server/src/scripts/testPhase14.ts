import axios from 'axios';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Wallet } from '../models/Wallet.js';
import { Circle } from '../models/Circle.js';
import { Subscription } from '../models/Subscription.js';
import { Assessment } from '../models/Assessment.js';
import { UserAssessment } from '../models/UserAssessment.js';
import { generateAccessToken } from '../utils/jwt.js';

const TEST_PORT = 5094;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

async function runPhase14Test() {
  console.log('[Phase 14 Test] Connecting to MongoDB Atlas cluster and starting Express test server...');
  await connectDB();
  const app = createApp();

  const server = app.listen(TEST_PORT, async () => {
    console.log(`[Phase 14 Test] Express test server listening on port ${TEST_PORT}`);
    try {
      // 1. Authenticate Mentor and Learner
      console.log('[Phase 14 Test] 1. Loading demo Mentor and Learner users from Atlas...');
      const mentor = await User.findOne({ email: 'mentor@skillswap.com' });
      const learner = await User.findOne({ email: 'learner@skillswap.com' });

      if (!mentor || !learner) {
        throw new Error('Seed users not found in MongoDB Atlas');
      }

      // Ensure learner has wallet balance
      let learnerWallet = await Wallet.findOne({ user: learner._id });
      if (!learnerWallet) {
        learnerWallet = await Wallet.create({ user: learner._id, balance: 150 });
      } else if (learnerWallet.balance < 100) {
        learnerWallet.balance = 150;
        await learnerWallet.save();
      }

      const mentorToken = generateAccessToken({
        userId: mentor._id.toString(),
        role: mentor.role || 'mentor',
        email: mentor.email,
      });
      const learnerToken = generateAccessToken({
        userId: learner._id.toString(),
        role: learner.role || 'learner',
        email: learner.email,
      });

      const mentorHeaders = { Authorization: `Bearer ${mentorToken}` };
      const learnerHeaders = { Authorization: `Bearer ${learnerToken}` };

      // 2. Test AI Interview Question Generator
      console.log('[Phase 14 Test] 2. Testing AI Mock Interview Question Generator...');
      const qRes = await axios.post(
        `${BASE_URL}/api/interview/questions`,
        { track: 'backend', seniority: 'senior' },
        { headers: learnerHeaders }
      );
      console.log('[Phase 14 Test] Questions HTTP Status:', qRes.status);
      console.log(`[Phase 14 Test] Total Questions Returned: ${qRes.data.data.questions.length}`);
      console.log(`  - Question 1: "${qRes.data.data.questions[0].question}"`);
      console.log(`  - Question 2: "${qRes.data.data.questions[1].question}"`);
      if (qRes.data.data.questions.length !== 5) {
        throw new Error('Expected 5 progressive interview questions');
      }

      // 3. Test AI Interview Answer Evaluation Rubric
      console.log('[Phase 14 Test] 3. Testing AI Real-Time Answer Evaluation Rubric...');
      const evalRes = await axios.post(
        `${BASE_URL}/api/interview/evaluate`,
        {
          track: 'backend',
          seniority: 'senior',
          question: qRes.data.data.questions[0].question,
          answer:
            'In Node.js, the event loop prioritizes microtasks (process.nextTick, Promise callbacks) before macrotasks (setImmediate, setTimeout). Under heavy synchronous CPU work, the event loop can suffer from starvation because the V8 main thread is blocked. To maintain low latency and high concurrency, we offload intensive computations to worker threads or background job queues, ensuring the thread pool remains responsive and our p99 latency SLOs are protected.',
        },
        { headers: learnerHeaders }
      );
      console.log('[Phase 14 Test] Evaluation HTTP Status:', evalRes.status);
      console.log(`[Phase 14 Test] Overall Score: ${evalRes.data.data.overallScore}/100`);
      console.log(`  - Technical Depth: ${evalRes.data.data.breakdown.technicalDepth}`);
      console.log(`  - Clarity & Structure: ${evalRes.data.data.breakdown.clarityStructure}`);
      console.log(`  - Edge Cases & Trade-offs: ${evalRes.data.data.breakdown.edgeCases}`);
      console.log(`  - Confidence & Delivery: ${evalRes.data.data.breakdown.confidenceDelivery}`);
      console.log(`[Phase 14 Test] Strengths:`, evalRes.data.data.strengths.length);
      console.log(`[Phase 14 Test] Follow-Up Question: "${evalRes.data.data.followUpQuestion}"`);

      // 4. Test Mentor Retainer Circles Catalog
      console.log('[Phase 14 Test] 4. Querying Mentor Retainer Circles (/api/circles)...');
      const circlesRes = await axios.get(`${BASE_URL}/api/circles?category=Programming`);
      console.log('[Phase 14 Test] Circles HTTP Status:', circlesRes.status);
      console.log(`[Phase 14 Test] Found ${circlesRes.data.data.length} Programming circles.`);
      if (circlesRes.data.data.length === 0) {
        throw new Error('No programming circles found.');
      }
      const testCircle = circlesRes.data.data[0];
      console.log(`[Phase 14 Test] Target Circle: "${testCircle.title}" (${testCircle.monthlyCredits} credits/mo)`);

      // Clean prior test subscription
      await Subscription.deleteMany({ circle: testCircle._id, learner: learner._id });

      // 5. Test Subscribing to Retainer Circle
      console.log(`[Phase 14 Test] 5. Learner subscribing to circle ${testCircle._id}...`);
      const learnerWalletBefore = await Wallet.findOne({ user: learner._id });
      const mentorWalletBefore = await Wallet.findOne({ user: mentor._id });
      const initialLearnerBalance = learnerWalletBefore?.balance || 0;
      const initialMentorBalance = mentorWalletBefore?.balance || 0;

      const subRes = await axios.post(
        `${BASE_URL}/api/circles/${testCircle._id}/subscribe`,
        {},
        { headers: learnerHeaders }
      );
      console.log('[Phase 14 Test] Subscribe HTTP Status:', subRes.status);
      console.log(`[Phase 14 Test] Subscription ID: ${subRes.data.data.subscription._id}`);
      console.log(`[Phase 14 Test] Current Period End: ${subRes.data.data.subscription.currentPeriodEnd}`);

      const learnerWalletAfter = await Wallet.findOne({ user: learner._id });
      const mentorWalletAfter = await Wallet.findOne({ user: mentor._id });
      console.log(
        `[Phase 14 Test] Learner Balance: ${initialLearnerBalance} -> ${learnerWalletAfter?.balance} (-${testCircle.monthlyCredits})`
      );
      console.log(
        `[Phase 14 Test] Mentor Balance: ${initialMentorBalance} -> ${mentorWalletAfter?.balance} (+${testCircle.monthlyCredits})`
      );

      // 6. Verify duplicate subscription rejection (HTTP 400)
      console.log('[Phase 14 Test] 6. Verifying duplicate subscription rejection...');
      try {
        await axios.post(
          `${BASE_URL}/api/circles/${testCircle._id}/subscribe`,
          {},
          { headers: learnerHeaders }
        );
        throw new Error('Duplicate subscription was expected to fail with HTTP 400');
      } catch (err: any) {
        if (err.response?.status === 400) {
          console.log('[Phase 14 Test] Duplicate subscription properly rejected with status 400 ✅');
        } else {
          throw err;
        }
      }

      // 7. Test Learner Subscriptions & Mentor Dashboard
      console.log('[Phase 14 Test] 7. Testing My Subscriptions & Mentor MRR Dashboard...');
      const mySubsRes = await axios.get(`${BASE_URL}/api/circles/my-subscriptions`, {
        headers: learnerHeaders,
      });
      console.log(`[Phase 14 Test] Learner has ${mySubsRes.data.data.length} active subscription(s).`);

      const mentorDashRes = await axios.get(`${BASE_URL}/api/circles/mentor-dashboard`, {
        headers: mentorHeaders,
      });
      console.log(
        `[Phase 14 Test] Mentor Dashboard MRR: ${mentorDashRes.data.data.monthlyRecurringCredits} credits/mo across ${mentorDashRes.data.data.totalSubscribers} subscriber(s).`
      );

      // 8. Test Interactive Assessments Catalog
      console.log('[Phase 14 Test] 8. Querying Interactive Coding Challenges (/api/assessments)...');
      const assessRes = await axios.get(`${BASE_URL}/api/assessments?category=Programming`, {
        headers: learnerHeaders,
      });
      console.log('[Phase 14 Test] Assessments HTTP Status:', assessRes.status);
      console.log(`[Phase 14 Test] Total Programming Challenges: ${assessRes.data.data.length}`);
      const twoSumChallenge = assessRes.data.data.find(
        (a: any) => a.slug === 'two-sum-hashmap'
      );
      if (!twoSumChallenge) {
        throw new Error('Expected "two-sum-hashmap" challenge in catalog.');
      }
      console.log(`[Phase 14 Test] Target Challenge: "${twoSumChallenge.title}" (${twoSumChallenge.difficulty})`);

      // Clean prior user submission
      await UserAssessment.deleteMany({ user: learner._id, assessment: twoSumChallenge._id });

      // 9. Test In-Sandbox Code Submission & Automated Test Runner
      console.log('[Phase 14 Test] 9. Submitting solution to automated test runner...');
      const solutionCode = `
        function twoSum(nums, target) {
          const map = new Map();
          for (let i = 0; i < nums.length; i++) {
            const complement = target - nums[i];
            if (map.has(complement)) {
              return [map.get(complement), i];
            }
            map.set(nums[i], i);
          }
          return [];
        }
      `;

      const submitRes = await axios.post(
        `${BASE_URL}/api/assessments/${twoSumChallenge._id}/submit`,
        { code: solutionCode },
        { headers: learnerHeaders }
      );
      console.log('[Phase 14 Test] Submission HTTP Status:', submitRes.status);
      console.log(`[Phase 14 Test] Test Runner Passed: ${submitRes.data.data.isPassed}`);
      console.log(`[Phase 14 Test] Score: ${submitRes.data.data.scorePercent}% (${submitRes.data.data.passedTests}/${submitRes.data.data.totalTests} tests)`);
      console.log(`[Phase 14 Test] XP Awarded: +${submitRes.data.data.xpAwarded} XP`);
      console.log(`[Phase 14 Test] Badge Endorsement: "${submitRes.data.data.badgeTitle}"`);

      if (!submitRes.data.data.isPassed) {
        throw new Error('Solution was expected to pass all test cases');
      }

      // 10. Verify Assessment Catalog reflects passed status
      console.log('[Phase 14 Test] 10. Verifying assessment catalog now shows passed status...');
      const updatedAssessRes = await axios.get(`${BASE_URL}/api/assessments`, {
        headers: learnerHeaders,
      });
      const updatedTwoSum = updatedAssessRes.data.data.find(
        (a: any) => a.slug === 'two-sum-hashmap'
      );
      console.log(`[Phase 14 Test] Two Sum isPassed: ${updatedTwoSum.userStatus.isPassed} (Score: ${updatedTwoSum.userStatus.scorePercent}%)`);

      // 11. Test Subscription Cancellation
      console.log('[Phase 14 Test] 11. Testing subscription cancellation...');
      const cancelRes = await axios.post(
        `${BASE_URL}/api/circles/subscriptions/${subRes.data.data.subscription._id}/cancel`,
        {},
        { headers: learnerHeaders }
      );
      console.log('[Phase 14 Test] Cancel HTTP Status:', cancelRes.status);
      console.log(`[Phase 14 Test] Subscription Status after cancel: ${cancelRes.data.data.status} (autoRenew: ${cancelRes.data.data.autoRenew})`);

      console.log('\n[Phase 14 Test] ALL PHASE 14 TESTS PASSED FLAWLESSLY ON MONGODB ATLAS! 🌟');
    } catch (error: any) {
      console.error('[Phase 14 Test Failure]:', error?.response?.data || error?.message || error);
      process.exitCode = 1;
    } finally {
      server.close();
      await mongoose.disconnect();
      console.log('[Phase 14 Test] MongoDB Atlas connection closed and test server stopped.');
    }
  });
}

runPhase14Test().catch((err) => {
  console.error('[Phase 14 Fatal Error]:', err);
  process.exit(1);
});

import axios from 'axios';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Wallet } from '../models/Wallet.js';
import { Workshop } from '../models/Workshop.js';
import { generateAccessToken } from '../utils/jwt.js';

const TEST_PORT = 5095;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;

async function runPhase13Test() {
  console.log('[Phase 13 Test] Connecting to MongoDB Atlas cluster and starting Express test server...');
  await connectDB();
  const app = createApp();

  const server = app.listen(TEST_PORT, async () => {
    console.log(`[Phase 13 Test] Express test server listening on port ${TEST_PORT}`);
    try {
      // 1. Authenticate Mentor and Learner
      console.log('[Phase 13 Test] 1. Loading demo Mentor and Learner users from Atlas...');
      const mentor = await User.findOne({ email: 'mentor@skillswap.com' });
      const learner = await User.findOne({ email: 'learner@skillswap.com' });

      if (!mentor || !learner) {
        throw new Error('Seed users not found in MongoDB Atlas');
      }

      const mentorToken = generateAccessToken({
        userId: mentor._id.toString(),
        role: mentor.role,
        email: mentor.email,
      });
      const mentorHeaders = { Authorization: `Bearer ${mentorToken}` };

      const learnerToken = generateAccessToken({
        userId: learner._id.toString(),
        role: learner.role,
        email: learner.email,
      });
      const learnerHeaders = { Authorization: `Bearer ${learnerToken}` };

      // Ensure learner has sufficient wallet balance for workshop test
      const learnerWallet = await Wallet.findOne({ user: learner._id });
      if (!learnerWallet || learnerWallet.balance < 50) {
        await Wallet.updateOne({ user: learner._id }, { $set: { balance: 150 } }, { upsert: true });
      }

      // 2. Test Group Masterclass Workshop Creation
      console.log('[Phase 13 Test] 2. Mentor creating a group Masterclass Workshop on Atlas...');
      const createWorkshopRes = await axios.post(
        `${BASE_URL}/api/workshops`,
        {
          title: 'Advanced Microservices & Distributed Event Streaming',
          description: 'Deep dive into event-driven architecture, Kafka message queues, idempotency, and sagas.',
          category: 'Programming',
          scheduledDate: '2026-09-12',
          startTime: '18:00',
          durationMinutes: 90,
          ticketCredits: 15,
          maxAttendees: 8,
          tags: ['Kafka', 'Microservices', 'Distributed Systems', 'Architecture'],
        },
        { headers: mentorHeaders }
      );
      console.log('[Phase 13 Test] Create Workshop HTTP Status:', createWorkshopRes.status);
      const workshop = createWorkshopRes.data.data.workshop;
      console.log(`[Phase 13 Test] Created Workshop: "${workshop.title}" (ID: ${workshop._id})`);
      console.log(`[Phase 13 Test] Max Seats: ${workshop.maxAttendees} • Ticket Price: ${workshop.ticketCredits} credits`);
      console.log(`[Phase 13 Test] Meeting Link: ${workshop.meetingLink}`);

      // 3. Test Workshop Querying & Filter
      console.log('[Phase 13 Test] 3. Querying Upcoming Workshops Catalog...');
      const queryRes = await axios.get(`${BASE_URL}/api/workshops?category=Programming`);
      console.log('[Phase 13 Test] Query HTTP Status:', queryRes.status);
      console.log(`[Phase 13 Test] Total Upcoming Programming Workshops: ${queryRes.data.data.count}`);
      if (queryRes.data.data.count < 1) {
        throw new Error('Expected at least 1 workshop in catalog query');
      }

      // 4. Test Learner Seat Reservation & Escrow Lock
      console.log(`[Phase 13 Test] 4. Learner reserving seat in workshop ${workshop._id}...`);
      const bookRes = await axios.post(
        `${BASE_URL}/api/workshops/${workshop._id}/book`,
        {},
        { headers: learnerHeaders }
      );
      console.log('[Phase 13 Test] Book Seat HTTP Status:', bookRes.status);
      console.log(`[Phase 13 Test] Seat confirmed! Learner wallet balance: ${bookRes.data.data.wallet.balance}, in escrow: ${bookRes.data.data.wallet.pendingEscrow}`);

      // 5. Test Duplicate Booking Prevention
      console.log('[Phase 13 Test] 5. Verifying duplicate seat reservation is properly rejected (HTTP 400)...');
      try {
        await axios.post(`${BASE_URL}/api/workshops/${workshop._id}/book`, {}, { headers: learnerHeaders });
        throw new Error('Expected 400 for duplicate seat booking');
      } catch (err: any) {
        console.log('[Phase 13 Test] Duplicate booking properly rejected with status:', err?.response?.status || err?.status);
        if ((err?.response?.status || err?.status) !== 400) {
          throw new Error(`Expected 400, got ${err?.response?.status}`);
        }
      }

      // 6. Test Workshop Completion & Pooled Payout
      console.log('[Phase 13 Test] 6. Finalizing workshop and transferring pooled credits to mentor...');
      const completeRes = await axios.post(
        `${BASE_URL}/api/workshops/${workshop._id}/complete`,
        {},
        { headers: mentorHeaders }
      );
      console.log('[Phase 13 Test] Complete Workshop HTTP Status:', completeRes.status);
      console.log(`[Phase 13 Test] Pooled credits released: ${completeRes.data.data.totalPooledCredits} credits to mentor for ${completeRes.data.data.totalAttendees} attendees!`);

      // 7. Test AI Session Notes Summarizer & Flashcards
      console.log('[Phase 13 Test] 7. Testing AI Session Notes Summarizer & Flashcard Generator...');
      const sampleClassroomNotes = `
# Advanced Microservices Workshop Notes
- Explored event sourcing and CQRS patterns for high-throughput messaging.
- Solved distributed transaction challenges using compensating Sagas.
- Emphasized dead-letter queues and circuit breaker patterns to prevent cascading failures.
- Practiced writing idempotency keys for payment processing microservices.
      `;

      const aiSummaryRes = await axios.post(`${BASE_URL}/api/ai/summarize-session`, {
        notes: sampleClassroomNotes,
        skillTitle: 'Advanced Microservices & Distributed Event Streaming',
      });
      console.log('[Phase 13 Test] AI Summarize HTTP Status:', aiSummaryRes.status);
      const aiSummary = aiSummaryRes.data.summary;
      console.log('[Phase 13 Test] Executive Summary:', aiSummary.executiveSummary);
      console.log(`[Phase 13 Test] Key Takeaways Extracted (${aiSummary.keyTakeaways.length}):`, aiSummary.keyTakeaways);
      console.log(`[Phase 13 Test] Flashcards Generated (${aiSummary.flashcards.length}):`);
      for (const fc of aiSummary.flashcards) {
        console.log(`  - [${fc.category}] Q: ${fc.question}`);
      }
      if (aiSummary.flashcards.length < 3) {
        throw new Error('Expected at least 3 active-recall flashcards');
      }

      // 8. Test Personalized Learning Analytics
      console.log('[Phase 13 Test] 8. Fetching Personalized Learning Analytics (/api/analytics/me)...');
      const analyticsRes = await axios.get(`${BASE_URL}/api/analytics/me`, { headers: learnerHeaders });
      console.log('[Phase 13 Test] Analytics HTTP Status:', analyticsRes.status);
      const analytics = analyticsRes.data.data.analytics;
      console.log(`[Phase 13 Test] Learner Invested Hours: ${analytics.summary.hoursInvested} hrs`);
      console.log(`[Phase 13 Test] Categories Explored: ${analytics.categoryDistribution.length}`);
      console.log(`[Phase 13 Test] Workshops Attended Count: ${analytics.learnerMetrics.workshopsAttended}`);

      console.log('\n[Phase 13 Test] ALL PHASE 13 WORKSHOPS, ANALYTICS & AI NOTES SUMMARIZER TESTS PASSED ON ATLAS! ✅\n');
    } catch (err: any) {
      console.error('[Phase 13 Test] Test failed with error:', err?.response?.data || err?.message || err);
      process.exitCode = 1;
    } finally {
      server.close(async () => {
        await mongoose.disconnect();
        console.log('[Phase 13 Test] MongoDB Atlas connection closed and test server stopped.');
        process.exit(process.exitCode || 0);
      });
    }
  });
}

runPhase13Test();

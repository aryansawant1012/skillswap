import mongoose from 'mongoose';
import http from 'http';
import axios from 'axios';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Skill } from '../models/Skill.js';
import { Review } from '../models/Review.js';
import { Resource } from '../models/Resource.js';
import { ForumPost } from '../models/ForumPost.js';
import { ForumReply } from '../models/ForumReply.js';
import { createApp } from '../app.js';
import { generateAccessToken } from '../utils/jwt.js';

async function testPhase9Features() {
  await connectDB();
  const app = createApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(5099, () => {
      console.log('[Phase 9 Test] Test server running on port 5099');
      resolve();
    });
  });

  const client = axios.create({
    baseURL: 'http://localhost:5099/api',
    validateStatus: () => true,
  });

  try {
    const learner = await User.findOne({ email: 'learner@skillswap.com' });
    const mentor = await User.findOne({ email: 'mentor@skillswap.com' });
    const skill = await Skill.findOne({ mentor: mentor?._id });

    if (!learner || !mentor) {
      throw new Error('Required seed users not found');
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

    // 1. Test Reviews: Create review
    console.log('[Phase 9 Test] 1. Learner submitting verified review for mentor...');
    const createReviewRes = await client.post(
      '/reviews',
      {
        mentorId: mentor._id.toString(),
        skillId: skill?._id?.toString(),
        rating: 5,
        comment: 'Outstanding session on Transformer architectures. Highly recommend!',
        tags: ['Clear Explanations', 'Practical Coding'],
      },
      { headers: { Authorization: `Bearer ${learnerToken}` } }
    );

    console.log('[Phase 9 Test] Create Review HTTP Status:', createReviewRes.status);
    if (createReviewRes.status !== 201) {
      throw new Error(`Failed to submit review: ${JSON.stringify(createReviewRes.data)}`);
    }

    const reviewId = createReviewRes.data.data._id;

    // 2. Fetch Mentor Reviews and verify star distribution
    console.log('[Phase 9 Test] 2. Fetching mentor reviews and rating distribution...');
    const mentorReviewsRes = await client.get(`/reviews/mentor/${mentor._id}`);
    console.log('[Phase 9 Test] Total reviews count:', mentorReviewsRes.data.data.total);
    console.log('[Phase 9 Test] Average rating:', mentorReviewsRes.data.data.average);
    console.log('[Phase 9 Test] 5-star count:', mentorReviewsRes.data.data.distribution['5']);

    if (mentorReviewsRes.data.data.total === 0 || mentorReviewsRes.data.data.distribution['5'] === 0) {
      throw new Error('Review was not aggregated into distribution breakdown');
    }

    // 3. Mark review helpful
    console.log('[Phase 9 Test] 3. Toggling review helpful vote...');
    const helpfulRes = await client.post(
      `/reviews/${reviewId}/helpful`,
      {},
      { headers: { Authorization: `Bearer ${learnerToken}` } }
    );
    console.log('[Phase 9 Test] Helpful vote count:', helpfulRes.data.data.helpfulCount);

    // 4. Test Resources: Publish Learning Resource
    console.log('[Phase 9 Test] 4. Publishing learning resource...');
    const createResRes = await client.post(
      '/resources',
      {
        title: 'Complete Distributed Systems Cheat Sheet',
        description: 'Comprehensive guide to CAP theorem, Raft consensus, and event sourcing.',
        category: 'programming',
        resourceType: 'cheatsheet',
        externalUrl: 'https://github.com/skillswap/distributed-systems',
        tags: ['Distributed Systems', 'Architecture', 'Raft'],
      },
      { headers: { Authorization: `Bearer ${mentorToken}` } }
    );

    console.log('[Phase 9 Test] Create resource HTTP Status:', createResRes.status);
    if (createResRes.status !== 201) {
      throw new Error(`Failed to create resource: ${JSON.stringify(createResRes.data)}`);
    }

    const resourceId = createResRes.data.data._id;

    // 5. Test Upvoting Resource
    console.log('[Phase 9 Test] 5. Upvoting learning resource...');
    const upvoteResRes = await client.post(
      `/resources/${resourceId}/upvote`,
      {},
      { headers: { Authorization: `Bearer ${learnerToken}` } }
    );
    console.log('[Phase 9 Test] Resource upvotes:', upvoteResRes.data.data.upvoteCount);

    // 6. Test Forum: Create Discussion Post
    console.log('[Phase 9 Test] 6. Creating community discussion thread...');
    const createPostRes = await client.post(
      '/forum/posts',
      {
        title: 'What is the optimal caching strategy for high-throughput WebSocket apps?',
        content: 'When handling 10,000 concurrent WebRTC calls, should signaling use Redis Pub/Sub or local in-memory maps?',
        category: 'programming',
        tags: ['webrtc', 'websockets', 'redis'],
      },
      { headers: { Authorization: `Bearer ${learnerToken}` } }
    );

    console.log('[Phase 9 Test] Create forum post HTTP Status:', createPostRes.status);
    if (createPostRes.status !== 201) {
      throw new Error(`Failed to create post: ${JSON.stringify(createPostRes.data)}`);
    }

    const postId = createPostRes.data.data._id;

    // 7. Test Forum: Reply to Post
    console.log('[Phase 9 Test] 7. Mentor replying to discussion thread...');
    const replyRes = await client.post(
      `/forum/posts/${postId}/replies`,
      {
        content:
          'For multi-instance horizontal scaling, Redis Pub/Sub with Redis Streams or Socket.IO Redis Adapter is industry standard. For single instance, in-memory Map is 10x faster and eliminates network hop latency.',
      },
      { headers: { Authorization: `Bearer ${mentorToken}` } }
    );

    console.log('[Phase 9 Test] Post reply HTTP Status:', replyRes.status);
    if (replyRes.status !== 201) {
      throw new Error(`Failed to post reply: ${JSON.stringify(replyRes.data)}`);
    }

    const replyId = replyRes.data.data._id;

    // 8. Test Forum: Author accepts answer
    console.log('[Phase 9 Test] 8. Original author accepting best answer...');
    const acceptRes = await client.post(
      `/forum/replies/${replyId}/accept`,
      {},
      { headers: { Authorization: `Bearer ${learnerToken}` } }
    );

    console.log('[Phase 9 Test] Accept answer HTTP Status:', acceptRes.status);
    if (acceptRes.status !== 200 || !acceptRes.data.data.isAcceptedAnswer) {
      throw new Error('Failed to mark accepted solution');
    }

    // 9. Verify thread details endpoint returns accepted answer and incremented views
    const threadDetailsRes = await client.get(`/forum/posts/${postId}`);
    console.log('[Phase 9 Test] Thread views:', threadDetailsRes.data.data.post.views);
    console.log('[Phase 9 Test] Thread isResolved:', threadDetailsRes.data.data.post.isResolved);
    console.log('[Phase 9 Test] Total replies:', threadDetailsRes.data.data.replies.length);

    if (!threadDetailsRes.data.data.post.isResolved) {
      throw new Error('Post should be marked resolved');
    }

    console.log('[Phase 9 Test] ALL PHASE 9 REVIEWS, RESOURCES & COMMUNITY FORUM TESTS PASSED! ✅');
  } finally {
    server.close();
    await mongoose.disconnect();
    console.log('[Phase 9 Test] Database disconnected and test server closed.');
  }
}

testPhase9Features().catch((err) => {
  console.error('[Phase 9 Test Error]:', err);
  process.exit(1);
});

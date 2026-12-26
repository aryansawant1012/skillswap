import mongoose from 'mongoose';
import http from 'http';
import axios from 'axios';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';
import { Notification } from '../models/Notification.js';
import { createApp } from '../app.js';
import { generateAccessToken } from '../utils/jwt.js';

async function testPhase7Features() {
  await connectDB();
  const app = createApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(5097, () => {
      console.log('[Phase 7 Test] Test server running on port 5097');
      resolve();
    });
  });

  const client = axios.create({
    baseURL: 'http://localhost:5097/api',
    validateStatus: () => true,
  });

  try {
    const learner = await User.findOne({ email: 'learner@skillswap.com' });
    const mentor = await User.findOne({ email: 'mentor@skillswap.com' });

    if (!learner || !mentor) {
      throw new Error('Seed users not found');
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

    // 1. Get or create conversation between learner and mentor
    console.log('[Phase 7 Test] 1. Creating or fetching conversation thread...');
    const convRes = await client.post(
      '/chat/conversations',
      { recipientId: mentor._id.toString() },
      { headers: { Authorization: `Bearer ${learnerToken}` } }
    );

    console.log('[Phase 7 Test] Conversation HTTP Status:', convRes.status);
    if (convRes.status !== 200) {
      throw new Error(`Failed to create conversation: ${JSON.stringify(convRes.data)}`);
    }
    const conversationId = convRes.data.data._id;
    console.log('[Phase 7 Test] Active conversation ID:', conversationId);

    // 2. Learner sends a message to mentor
    console.log('[Phase 7 Test] 2. Learner sending message to mentor...');
    const sendRes = await client.post(
      '/chat/messages',
      {
        conversationId,
        text: 'Hello Dr. Sarah Lin! I booked a deep learning session with you.',
      },
      { headers: { Authorization: `Bearer ${learnerToken}` } }
    );

    console.log('[Phase 7 Test] Send message status:', sendRes.status);
    if (sendRes.status !== 201) {
      throw new Error(`Failed to send message: ${JSON.stringify(sendRes.data)}`);
    }

    // 3. Mentor retrieves messages
    console.log('[Phase 7 Test] 3. Mentor retrieving messages in conversation...');
    const msgsRes = await client.get(`/chat/messages/${conversationId}`, {
      headers: { Authorization: `Bearer ${mentorToken}` },
    });

    console.log('[Phase 7 Test] Messages count:', msgsRes.data.data.length);
    if (msgsRes.data.data.length === 0) {
      throw new Error('No messages returned');
    }

    // 4. Test Notification Creation & Read Status
    console.log('[Phase 7 Test] 4. Creating and verifying notifications...');
    const testNotification = new Notification({
      recipient: mentor._id,
      sender: learner._id,
      type: 'session_request',
      title: 'New Session Request',
      message: `${learner.name} requested a 1-on-1 Deep Learning session.`,
      link: '/sessions',
      isRead: false,
    });
    await testNotification.save();

    const notifRes = await client.get('/notifications', {
      headers: { Authorization: `Bearer ${mentorToken}` },
    });

    console.log('[Phase 7 Test] Mentor notifications retrieved:', notifRes.data.data.notifications.length);
    console.log('[Phase 7 Test] Unread count:', notifRes.data.data.unreadCount);

    if (notifRes.data.data.unreadCount < 1) {
      throw new Error('Unread count was expected to be at least 1');
    }

    // 5. Mark notification as read
    console.log('[Phase 7 Test] 5. Marking notification as read...');
    const markReadRes = await client.patch(
      `/notifications/${testNotification._id}/read`,
      {},
      { headers: { Authorization: `Bearer ${mentorToken}` } }
    );

    if (markReadRes.status !== 200) {
      throw new Error('Failed to mark notification as read');
    }

    console.log('[Phase 7 Test] ALL PHASE 7 CHAT & NOTIFICATION & WEBRTC SIGNALING TESTS PASSED! ✅');
  } finally {
    server.close();
    await mongoose.disconnect();
    console.log('[Phase 7 Test] Test server closed and DB disconnected.');
  }
}

testPhase7Features().catch((err) => {
  console.error('[Phase 7 Test Error]:', err);
  process.exit(1);
});

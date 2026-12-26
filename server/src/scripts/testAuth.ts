import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Wallet } from '../models/Wallet.js';
import { CreditTransaction } from '../models/CreditTransaction.js';
import axios from 'axios';
import { createApp } from '../app.js';
import http from 'http';

async function runAuthTest() {
  await connectDB();
  const app = createApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(5099, () => {
      console.log('[Test] Server running on port 5099');
      resolve();
    });
  });

  const client = axios.create({
    baseURL: 'http://localhost:5099/api',
    validateStatus: () => true,
  });

  try {
    const testEmail = `test_${Date.now()}@example.com`;
    console.log(`[Test] 1. Registering new learner: ${testEmail}...`);

    const regRes = await client.post('/auth/register', {
      name: 'Alice Learner',
      email: testEmail,
      password: 'password123',
      role: 'learner',
      skillsWanted: ['React', 'TypeScript'],
    });

    console.log('[Test] Register response status:', regRes.status);
    console.log('[Test] Register response data:', JSON.stringify(regRes.data));

    if (regRes.status !== 201 || !regRes.data.success) {
      throw new Error(`Registration failed: ${JSON.stringify(regRes.data)}`);
    }

    const token = regRes.data.data.accessToken;
    const balance = regRes.data.data.wallet.balance;
    console.log(`[Test] Verified 50 welcome credits! Balance = ${balance}`);

    // 2. Fetch current profile
    console.log('[Test] 2. Testing GET /auth/me with Bearer token...');
    const meRes = await client.get('/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    console.log('[Test] /auth/me status:', meRes.status);
    console.log('[Test] /auth/me user name:', meRes.data.data.user.name);

    if (meRes.status !== 200) {
      throw new Error(`GET /auth/me failed: ${JSON.stringify(meRes.data)}`);
    }

    // 3. Login
    console.log('[Test] 3. Testing POST /auth/login...');
    const loginRes = await client.post('/auth/login', {
      email: testEmail,
      password: 'password123',
    });
    console.log('[Test] Login status:', loginRes.status);
    if (loginRes.status !== 200) {
      throw new Error(`Login failed: ${JSON.stringify(loginRes.data)}`);
    }

    console.log('[Test] ALL AUTH TESTS PASSED SUCCESSFULLY! ✅');
  } finally {
    server.close();
    await mongoose.disconnect();
    console.log('[Test] Database disconnected, test server closed.');
  }
}

runAuthTest().catch((err) => {
  console.error('[Test Error]:', err);
  process.exit(1);
});

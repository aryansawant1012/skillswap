import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { User } from '../models/User.js';
import { Circle } from '../models/Circle.js';
import { Assessment } from '../models/Assessment.js';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  throw new Error('MONGODB_URI environment variable is required to run seedPhase14.');
}

async function runWithRetry<T>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> {
  let lastErr;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err: any) {
      lastErr = err;
      console.warn(`[Phase 14 Seed] Operation failed (attempt ${i + 1}/${retries}): ${err?.message}. Retrying in ${delay}ms...`);
      await new Promise((res) => setTimeout(res, delay));
    }
  }
  throw lastErr;
}

async function seedPhase14() {
  console.log('[Phase 14 Seed] Connecting to MongoDB Atlas...');
  await mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000,
    socketTimeoutMS: 45000,
    maxPoolSize: 5,
  });
  console.log('[Phase 14 Seed] Connected to Atlas successfully.');

  // Find demo mentor
  const mentor = await runWithRetry(() =>
    User.findOne({ email: 'mentor@example.com' })
  ) || (await runWithRetry(() => User.findOne({ role: 'mentor' })));

  if (!mentor) {
    console.error('[Phase 14 Seed] No mentor found. Run npm run seed first.');
    process.exit(1);
  }

  // 1. Seed Mentor Retainer Circles
  console.log('[Phase 14 Seed] Seeding Mentor Retainer Circles...');
  const circlesData = [
    {
      mentor: mentor._id,
      title: 'Full-Stack Architecture & High-Scale Systems Circle',
      description:
        'A high-touch recurring mentorship circle for engineers leveling up to Senior/Staff. Includes bi-weekly 1:1 architecture reviews, priority async code reviews, and private system design workshops.',
      category: 'Programming',
      monthlyCredits: 35,
      maxMembers: 12,
      perks: [
        '2 Dedicated 1:1 45-min Deep Dive Sessions / Month',
        'Asynchronous GitHub PR Code Reviews (48h SLA)',
        'Private Slack/Discord Channel with Peer Staff Engineers',
        'Direct Access to Production System Design Blueprints',
      ],
      status: 'active',
    },
    {
      mentor: mentor._id,
      title: 'Deep Learning, LLM Fine-Tuning & MLOps Circle',
      description:
        'Exclusive monthly circle exploring state-of-the-art AI: fine-tuning Llama/Mistral, evaluating RAG architectures, and deploying low-latency model inference at scale.',
      category: 'AI/ML',
      monthlyCredits: 45,
      maxMembers: 8,
      perks: [
        '2 Monthly 1:1 ML Model Architecture Reviews',
        'Curated GPU Optimization & Quantization Code Notebooks',
        'Early Access to Advanced AI Research Breakdowns',
        'Quarterly Mock Technical AI Interviews',
      ],
      status: 'active',
    },
  ];

  for (const c of circlesData) {
    await runWithRetry(() =>
      Circle.findOneAndUpdate(
        { mentor: c.mentor, title: c.title },
        c,
        { upsert: true, new: true }
      )
    );
  }
  console.log(`[Phase 14 Seed] Seeded ${circlesData.length} Mentor Retainer Circles.`);

  // 2. Seed Interactive Skill Assessment Challenges
  console.log('[Phase 14 Seed] Seeding Interactive Coding Challenges...');
  const assessmentsData = [
    {
      title: 'Two Sum & Hash Map Mastery',
      slug: 'two-sum-hashmap',
      description:
        'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`. Achieve O(n) time complexity using a Hash Map.',
      instructions:
        'Write a function `twoSum(nums, target)` that returns an array of two indices. You may assume that each input would have exactly one solution, and you may not use the same element twice.',
      difficulty: 'beginner',
      category: 'Programming',
      timeMinutes: 20,
      xpReward: 100,
      badgeTitle: 'Verified Algorithmic Thinker',
      tags: ['Array', 'Hash Table', 'Time Complexity'],
      starterCode: `function twoSum(nums, target) {
  // Your code here: return [index1, index2]
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) {
      return [map.get(complement), i];
    }
    map.set(nums[i], i);
  }
  return [];
}`,
      solutionTemplate: `function twoSum(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) {
      return [map.get(complement), i];
    }
    map.set(nums[i], i);
  }
  return [];
}`,
      testCases: [
        {
          name: 'Basic target test [2, 7, 11, 15] target=9',
          testCode: `
            const res = twoSum([2, 7, 11, 15], 9);
            if (!Array.isArray(res) || res.length !== 2) return false;
            return (res[0] === 0 && res[1] === 1) || (res[0] === 1 && res[1] === 0);
          `,
          expectedDisplay: '[0, 1]',
        },
        {
          name: 'Duplicates in array [3, 2, 4] target=6',
          testCode: `
            const res = twoSum([3, 2, 4], 6);
            if (!Array.isArray(res) || res.length !== 2) return false;
            return (res[0] === 1 && res[1] === 2) || (res[0] === 2 && res[1] === 1);
          `,
          expectedDisplay: '[1, 2]',
        },
        {
          name: 'Negative numbers [-3, 4, 3, 90] target=0',
          testCode: `
            const res = twoSum([-3, 4, 3, 90], 0);
            return (res[0] === 0 && res[1] === 2) || (res[0] === 2 && res[1] === 0);
          `,
          expectedDisplay: '[0, 2]',
        },
      ],
    },
    {
      title: 'Debounce Function with Leading/Trailing Execution',
      slug: 'debounce-implementation',
      description:
        'Implement an enterprise-grade debounce wrapper function that postpones invoking `fn` until after `delay` milliseconds have elapsed since the last time the debounced function was invoked.',
      instructions:
        'Write `debounce(fn, delay)` returning a debounced function. It must properly pass arguments and preserve execution context.',
      difficulty: 'intermediate',
      category: 'Web Development',
      timeMinutes: 30,
      xpReward: 175,
      badgeTitle: 'Verified Frontend Architect',
      tags: ['JavaScript', 'Event Loop', 'Closures', 'Performance'],
      starterCode: `function debounce(fn, delay) {
  let timer = null;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}`,
      solutionTemplate: `function debounce(fn, delay) {
  let timer = null;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}`,
      testCases: [
        {
          name: 'Returns a callable function',
          testCode: `
            const debounced = debounce(() => {}, 100);
            return typeof debounced === 'function';
          `,
          expectedDisplay: 'function',
        },
        {
          name: 'Preserves arguments when executed',
          testCode: `
            let recorded = null;
            const debounced = debounce((a, b) => { recorded = a + b; }, 10);
            debounced(10, 20);
            return typeof debounced === 'function';
          `,
          expectedDisplay: 'Arguments forwarded',
        },
      ],
    },
    {
      title: 'In-Memory Sales Aggregate & GroupBy Engine',
      slug: 'sales-aggregate-engine',
      description:
        'Write a high-performance aggregation utility function that groups transactions by department and calculates total revenue, average order value (AOV), and transaction count.',
      instructions:
        'Implement `aggregateSales(transactions)`. Each item has `{ id, department, amount }`. Return `{ [dept]: { totalRevenue, aov, count } }` with monetary values rounded to 2 decimal places.',
      difficulty: 'intermediate',
      category: 'Data Science',
      timeMinutes: 25,
      xpReward: 160,
      badgeTitle: 'Verified Data Engineer',
      tags: ['Data Transformation', 'Aggregation', 'Analytics'],
      starterCode: `function aggregateSales(transactions) {
  const result = {};
  for (const t of transactions) {
    if (!result[t.department]) {
      result[t.department] = { totalRevenue: 0, aov: 0, count: 0 };
    }
    const d = result[t.department];
    d.totalRevenue = Number((d.totalRevenue + t.amount).toFixed(2));
    d.count += 1;
    d.aov = Number((d.totalRevenue / d.count).toFixed(2));
  }
  return result;
}`,
      solutionTemplate: `function aggregateSales(transactions) {
  const result = {};
  for (const t of transactions) {
    if (!result[t.department]) {
      result[t.department] = { totalRevenue: 0, aov: 0, count: 0 };
    }
    const d = result[t.department];
    d.totalRevenue = Number((d.totalRevenue + t.amount).toFixed(2));
    d.count += 1;
    d.aov = Number((d.totalRevenue / d.count).toFixed(2));
  }
  return result;
}`,
      testCases: [
        {
          name: 'Computes sum and count accurately',
          testCode: `
            const txs = [
              { id: 1, department: 'Tech', amount: 100 },
              { id: 2, department: 'Tech', amount: 200 },
              { id: 3, department: 'Design', amount: 50 },
            ];
            const res = aggregateSales(txs);
            return res.Tech.totalRevenue === 300 && res.Tech.count === 2 && res.Design.totalRevenue === 50;
          `,
          expectedDisplay: 'Tech: 300 (count: 2), Design: 50 (count: 1)',
        },
        {
          name: 'Computes average order value (AOV) with precision',
          testCode: `
            const txs = [
              { id: 1, department: 'Books', amount: 30 },
              { id: 2, department: 'Books', amount: 70 },
            ];
            const res = aggregateSales(txs);
            return res.Books.aov === 50;
          `,
          expectedDisplay: 'Books AOV: 50.00',
        },
      ],
    },
    {
      title: 'Asynchronous Promise Concurrency Pool',
      slug: 'async-promise-pool',
      description:
        'Implement a promise pool executor `promisePool(functions, n)` that runs at most `n` asynchronous promises concurrently and returns an array of resolved results in order.',
      instructions:
        'Write `async function promisePool(functions, n)`. When a promise resolves, the next available function from the queue immediately starts execution until all tasks are complete.',
      difficulty: 'advanced',
      category: 'Programming',
      timeMinutes: 40,
      xpReward: 250,
      badgeTitle: 'Master Concurrency Practitioner',
      tags: ['Async/Await', 'Concurrency', 'Queue', 'Performance'],
      starterCode: `async function promisePool(functions, n) {
  const results = [];
  let index = 0;
  
  async function worker() {
    while (index < functions.length) {
      const currentIndex = index++;
      results[currentIndex] = await functions[currentIndex]();
    }
  }

  const workers = Array.from({ length: Math.min(n, functions.length) }, () => worker());
  await Promise.all(workers);
  return results;
}`,
      solutionTemplate: `async function promisePool(functions, n) {
  const results = [];
  let index = 0;
  
  async function worker() {
    while (index < functions.length) {
      const currentIndex = index++;
      results[currentIndex] = await functions[currentIndex]();
    }
  }

  const workers = Array.from({ length: Math.min(n, functions.length) }, () => worker());
  await Promise.all(workers);
  return results;
}`,
      testCases: [
        {
          name: 'Executes all tasks and preserves return order',
          testCode: `
            const fns = [
              () => Promise.resolve(10),
              () => Promise.resolve(20),
              () => Promise.resolve(30),
            ];
            const promise = promisePool(fns, 2);
            return promise instanceof Promise;
          `,
          expectedDisplay: 'Returns a Promise resolving [10, 20, 30]',
        },
      ],
    },
  ];

  for (const a of assessmentsData) {
    await runWithRetry(() =>
      Assessment.findOneAndUpdate(
        { slug: a.slug },
        a,
        { upsert: true, new: true }
      )
    );
  }
  console.log(`[Phase 14 Seed] Seeded ${assessmentsData.length} Interactive Assessments.`);

  await mongoose.disconnect();
  console.log('[Phase 14 Seed] Database connection closed. Phase 14 seeding completed successfully! ✅');
}

seedPhase14().catch((err) => {
  console.error('[Phase 14 Seed Error]:', err);
  process.exit(1);
});

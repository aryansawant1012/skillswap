import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Skill } from '../models/Skill.js';
import { Review } from '../models/Review.js';
import { Resource } from '../models/Resource.js';
import { ForumPost } from '../models/ForumPost.js';
import { ForumReply } from '../models/ForumReply.js';

export async function seedCommunityData() {
  await connectDB();
  console.log('[Community Seed] Seeding reviews, resources, and forum discussions...');

  const mentor = await User.findOne({ email: 'mentor@skillswap.com' });
  const learner = await User.findOne({ email: 'learner@skillswap.com' });
  const admin = await User.findOne({ email: 'admin@skillswap.com' });
  const skill = await Skill.findOne({ mentor: mentor?._id });

  if (!mentor || !learner || !admin) {
    throw new Error('Required users not found for community seeding');
  }

  // 1. Seed Verified Reviews
  await Review.deleteMany({});
  const sampleReviews = [
    {
      mentor: mentor._id,
      reviewer: learner._id,
      skill: skill?._id,
      rating: 5,
      comment:
        'Dr. Sarah Lin broke down complex PyTorch convolutional networks into intuitive mental models. The 1-on-1 live coding session helped me debug my gradient descent bottlenecks in under an hour. Truly world-class mentorship!',
      tags: ['Practical Coding', 'Clear Explanations', 'Patient Mentor', 'Deep Learning'],
      helpfulCount: 8,
      isVerified: true,
    },
    {
      mentor: mentor._id,
      reviewer: admin._id,
      skill: skill?._id,
      rating: 5,
      comment:
        'Incredible depth of knowledge in Transformer architectures and fine-tuning strategies. Practical real-world tips and patient answers to all edge cases.',
      tags: ['Clear Explanations', 'Inspiring', 'Industry Expert'],
      helpfulCount: 4,
      isVerified: true,
    },
  ];
  await Review.insertMany(sampleReviews);
  console.log('[Community Seed] Reviews seeded.');

  // Recalculate mentor ratingAvg & count
  mentor.ratingAvg = 5.0;
  mentor.ratingCount = 2;
  await mentor.save();

  // 2. Seed Learning Resources
  await Resource.deleteMany({});
  const sampleResources = [
    {
      uploader: mentor._id,
      skill: skill?._id,
      title: 'PyTorch 2.x Deep Learning Cheat Sheet & Architecture Recipes',
      description:
        'A comprehensive 15-page cheat sheet summarizing tensor broadcasting, custom autograd functions, distributed data parallel training, and mixed-precision techniques.',
      category: 'ai-ml',
      resourceType: 'cheatsheet',
      fileUrl: 'https://arxiv.org/abs/2103.00020',
      externalUrl: 'https://pytorch.org/tutorials/',
      tags: ['PyTorch', 'Deep Learning', 'Tensors', 'Cheat Sheet'],
      downloads: 42,
      upvoteCount: 19,
    },
    {
      uploader: admin._id,
      title: 'Microservices & Distributed Systems Production Architecture Guide',
      description:
        'Standard operational blueprints for building scalable event-driven architectures with idempotency keys, circuit breakers, and distributed tracing.',
      category: 'programming',
      resourceType: 'document',
      fileUrl: '',
      externalUrl: 'https://martinfowler.com/architecture/',
      tags: ['Architecture', 'System Design', 'Microservices', 'Scale'],
      downloads: 87,
      upvoteCount: 35,
    },
    {
      uploader: learner._id,
      title: 'React 19 Hooks & Server Components Fast-Track Reference',
      description:
        'Visual summary of useActionState, useOptimistic, server actions, and TanStack query caching strategies compiled during peer learning exchanges.',
      category: 'programming',
      resourceType: 'cheatsheet',
      fileUrl: '',
      externalUrl: 'https://react.dev',
      tags: ['React', 'TypeScript', 'Frontend', 'WebDev'],
      downloads: 29,
      upvoteCount: 14,
    },
  ];
  await Resource.insertMany(sampleResources);
  console.log('[Community Seed] Resources seeded.');

  // 3. Seed Forum Discussions & Replies
  await ForumPost.deleteMany({});
  await ForumReply.deleteMany({});

  const post1 = new ForumPost({
    author: learner._id,
    title: 'How should one prepare for Machine Learning System Design interviews in 2026?',
    content:
      'I am preparing for upcoming Senior AI Engineer interviews. While algorithmic ML is straightforward, I often struggle with end-to-end system design: offline feature stores, real-time embeddings serving, vector DB indexing, and model monitoring against data drift. What methodology or framework do top mentors recommend?',
    category: 'ai-ml',
    tags: ['ai-ml', 'system-design', 'interviews', 'career'],
    upvoteCount: 16,
    views: 142,
    repliesCount: 2,
    isResolved: true,
  });
  await post1.save();

  const reply1 = new ForumReply({
    post: post1._id,
    author: mentor._id,
    content:
      'Focus on the 5-step ML System Design Framework:\n1. Requirements & Constraints (Latency SLA, Throughput, Online vs Batch)\n2. Data Architecture (Feature Store, Streaming Ingestion with Kafka/Flink)\n3. Modeling & Training (Objective function, Loss, Offline validation)\n4. Serving & Inference (ONNX Runtime, Triton server, Vector search with HNSW)\n5. Observability (EvidentlyAI for drift detection, A/B canary rollout).\nMastering these five blocks will distinguish you immediately!',
    upvoteCount: 12,
    isAcceptedAnswer: true,
  });
  await reply1.save();

  post1.resolvedReply = reply1._id;
  await post1.save();

  const reply2 = new ForumReply({
    post: post1._id,
    author: admin._id,
    content:
      'Also remember to always calculate back-of-the-envelope storage and compute costs! Interviewers love seeing candidate awareness of GPU memory bandwidth and quantization (int8/fp4).',
    upvoteCount: 4,
    isAcceptedAnswer: false,
  });
  await reply2.save();

  const post2 = new ForumPost({
    author: mentor._id,
    title: 'Best practices for handling concurrent credit wallets without distributed transactions?',
    content:
      'In peer learning platforms, multiple users might book or release escrow concurrently. How do you maintain absolute race-condition safety on single-node or sharded MongoDB instances without heavy distributed two-phase locking?',
    category: 'programming',
    tags: ['mongodb', 'backend', 'concurrency', 'fintech'],
    upvoteCount: 9,
    views: 88,
    repliesCount: 1,
    isResolved: false,
  });
  await post2.save();

  const reply3 = new ForumReply({
    post: post2._id,
    author: admin._id,
    content:
      'Use atomic conditional operators in single queries: `User.updateOne({ _id: userId, balance: { $gte: amount } }, { $inc: { balance: -amount, pendingEscrow: amount } })`. If matchedCount === 0, you immediately know insufficient funds occurred, guaranteeing zero negative balances without needing multi-document locks.',
    upvoteCount: 7,
    isAcceptedAnswer: false,
  });
  await reply3.save();

  console.log('[Community Seed] Community forum discussions and replies populated successfully! ✅');
}

if (process.argv[1]?.includes('seedCommunity')) {
  seedCommunityData()
    .then(async () => {
      await mongoose.disconnect();
      console.log('[Community Seed] Database disconnected.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[Community Seed Error]:', err);
      process.exit(1);
    });
}

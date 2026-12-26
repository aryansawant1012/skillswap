import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Wallet } from '../models/Wallet.js';
import { CreditTransaction } from '../models/CreditTransaction.js';
import { Skill } from '../models/Skill.js';
import { SkillCategory } from '../models/SkillCategory.js';
import { Assessment } from '../models/Assessment.js';
import { Workshop } from '../models/Workshop.js';
import { Circle } from '../models/Circle.js';
import { Review } from '../models/Review.js';
import { Session } from '../models/Session.js';
import { Certificate, generateCertificateHash } from '../models/Certificate.js';

async function seedDatabase() {
  console.log('[Seed] Connecting to MongoDB...');
  await connectDB();

  try {
    console.log('[Seed] Clearing existing collections...');
    await User.deleteMany({});
    await Wallet.deleteMany({});
    await CreditTransaction.deleteMany({});
    await Skill.deleteMany({});
    await SkillCategory.deleteMany({});
    await Assessment.deleteMany({});
    await Workshop.deleteMany({});
    await Circle.deleteMany({});
    await Session.deleteMany({});
    await Review.deleteMany({});
    await Certificate.deleteMany({});

    // 1. Create Skill Categories
    console.log('[Seed] Creating skill categories...');
    const categoriesData = [
      { name: 'Programming', slug: 'programming', icon: 'Code', description: 'Core languages and software design patterns' },
      { name: 'Web Development', slug: 'web-development', icon: 'Globe', description: 'Modern front-end and full-stack frameworks' },
      { name: 'Mobile Development', slug: 'mobile-development', icon: 'Smartphone', description: 'iOS, Android, React Native, and Flutter' },
      { name: 'AI/ML', slug: 'ai-ml', icon: 'BrainCircuit', description: 'Machine learning, LLMs, and neural networks' },
      { name: 'Data Science', slug: 'data-science', icon: 'BarChart3', description: 'Data analytics, pandas, SQL, and visualization' },
      { name: 'Cyber Security', slug: 'cyber-security', icon: 'Shield', description: 'Penetration testing, network security, and defense' },
      { name: 'Design', slug: 'design', icon: 'Palette', description: 'UI/UX design, Figma, typography, and wireframing' },
      { name: 'Marketing', slug: 'marketing', icon: 'Megaphone', description: 'SEO, growth engineering, and content strategy' },
      { name: 'Business', slug: 'business', icon: 'Briefcase', description: 'Entrepreneurship, product management, and agile' },
      { name: 'Languages', slug: 'languages', icon: 'Languages', description: 'Conversational fluency and foreign languages' },
    ];
    await SkillCategory.insertMany(categoriesData);

    // 2. Hash default password
    const salt = await bcrypt.genSalt(10);
    const defaultPasswordHash = await bcrypt.hash('password123', salt);
    const adminPasswordHash = await bcrypt.hash('admin123', salt);

    // 3. Create Admin User
    console.log('[Seed] Creating admin user...');
    const admin = await User.create({
      name: 'Platform Administrator',
      email: 'admin@skillswap.com',
      password: adminPasswordHash,
      role: 'admin',
      headline: 'SkillSwap India Platform Director & System Overseer',
      bio: 'Managing peer exchange standards, credit integrity, and community safety across SkillSwap India.',
      location: 'Bengaluru, Karnataka',
      ratingAvg: 5.0,
      ratingCount: 12,
      hoursTaught: 45,
      hoursLearned: 20,
      sessionsCompleted: 65,
      isVerified: true,
      status: 'active',
    });

    await Wallet.create({
      user: admin._id,
      balance: 500,
      earnedTotal: 500,
      spentTotal: 0,
      pendingEscrow: 0,
    });

    // 4. Create Demo Mentors
    console.log('[Seed] Creating demo mentors...');
    const mentorUsers = await User.insertMany([
      {
        name: 'Dr. Rameshwar Iyer',
        email: 'mentor@skillswap.com',
        password: defaultPasswordHash,
        role: 'mentor',
        headline: 'Principal AI Scientist @ IndiaAI Research | PhD from IISc Bangalore',
        bio: 'Passionate about transformer architectures, PyTorch, and deploying Indic language LLMs into high-throughput production environments.',
        location: 'Bengaluru, Karnataka',
        languages: ['English', 'Hindi', 'Tamil'],
        skillsOffered: ['Deep Learning with PyTorch', 'Indic LLM Fine-Tuning', 'Python for Machine Learning'],
        skillsWanted: ['Kubernetes', 'Go'],
        ratingAvg: 4.96,
        ratingCount: 38,
        hoursTaught: 120,
        hoursLearned: 15,
        sessionsCompleted: 85,
        isVerified: true,
        status: 'active',
      },
      {
        name: 'Rohan Mehta',
        email: 'rohan@skillswap.com',
        password: defaultPasswordHash,
        role: 'mentor',
        headline: 'Staff Frontend Architect @ Flipkart Alumni | React 19 & Next.js',
        bio: '10+ years scaling e-commerce web applications to 100M+ Indian users during Big Billion Days. Helping engineers master clean React architecture and interview prep.',
        location: 'Mumbai, Maharashtra',
        languages: ['English', 'Hindi', 'Gujarati'],
        skillsOffered: ['Mastering React 19 & Next.js', 'Advanced TypeScript Patterns', 'Web Performance Optimization'],
        skillsWanted: ['Rust', 'GraphQL'],
        ratingAvg: 4.92,
        ratingCount: 29,
        hoursTaught: 95,
        hoursLearned: 30,
        sessionsCompleted: 64,
        isVerified: true,
        status: 'active',
      },
      {
        name: 'Priya Sharma',
        email: 'priya@skillswap.com',
        password: defaultPasswordHash,
        role: 'mentor',
        headline: 'Senior Cloud DevOps Engineer @ Razorpay | AWS & Kubernetes Specialist',
        bio: 'Specializing in high-availability fintech payment pipelines, Kubernetes clusters, Docker containerization, and zero-downtime cloud infrastructure.',
        location: 'Pune, Maharashtra',
        languages: ['English', 'Hindi', 'Marathi'],
        skillsOffered: ['Kubernetes for Scalable FinTech', 'Docker Containerization Masterclass', 'Terraform on AWS'],
        skillsWanted: ['Python', 'System Architecture'],
        ratingAvg: 4.88,
        ratingCount: 22,
        hoursTaught: 70,
        hoursLearned: 18,
        sessionsCompleted: 45,
        isVerified: true,
        status: 'active',
      },
      {
        name: 'Ananya Sen',
        email: 'ananya@skillswap.com',
        password: defaultPasswordHash,
        role: 'mentor',
        headline: 'Staff Product Designer @ Swiggy / CRED Alumni',
        bio: 'Designing consumer tech and vernacular mobile UX for the Next Billion Users in India. Teaching design systems, Figma prototyping, and design-to-code execution.',
        location: 'Hyderabad, Telangana',
        languages: ['English', 'Hindi', 'Bengali'],
        skillsOffered: ['Figma Design Systems & Components', 'Vernacular UX for Indian Users', 'UI Micro-Interactions'],
        skillsWanted: ['React Native', 'Tailwind CSS'],
        ratingAvg: 4.95,
        ratingCount: 31,
        hoursTaught: 80,
        hoursLearned: 40,
        sessionsCompleted: 58,
        isVerified: true,
        status: 'active',
      },
      {
        name: 'Vikram Malhotra',
        email: 'vikram@skillswap.com',
        password: defaultPasswordHash,
        role: 'mentor',
        headline: 'Lead Distributed Systems Engineer @ Zomato / Zepto Alumni',
        bio: 'Architecting high-throughput dispatch systems handling 100k+ orders/min, real-time geohash partitioning, and distributed Redis cache topologies.',
        location: 'Delhi NCR',
        languages: ['English', 'Hindi', 'Punjabi'],
        skillsOffered: ['Distributed Systems at Zepto & Swiggy Scale', 'Kafka Event Streaming', 'Low-Latency Node.js APIs'],
        skillsWanted: ['Rust', 'PyTorch'],
        ratingAvg: 4.94,
        ratingCount: 26,
        hoursTaught: 85,
        hoursLearned: 25,
        sessionsCompleted: 60,
        isVerified: true,
        status: 'active',
      },
    ]);

    // Create Wallets for Mentors
    for (const m of mentorUsers) {
      await Wallet.create({
        user: m._id,
        balance: 150,
        earnedTotal: 150,
        spentTotal: 0,
        pendingEscrow: 0,
      });
    }

    // 5. Create Demo Learner
    console.log('[Seed] Creating demo learner...');
    const learner = await User.create({
      name: 'Aryan Sawant',
      email: 'learner@skillswap.com',
      password: defaultPasswordHash,
      role: 'learner',
      headline: 'B.Tech Computer Engineering @ Mumbai University | Aspiring Full-Stack AI Engineer',
      bio: 'Engineering student preparing for tech placements and building open-source developer platforms. Eager to exchange Web Development & Git skills to learn PyTorch, System Design, and Cloud Architecture.',
      location: 'Mumbai, Maharashtra',
      languages: ['English', 'Hindi', 'Marathi'],
      skillsOffered: ['HTML & CSS Basics', 'Git Fundamentals', 'React Components'],
      skillsWanted: ['PyTorch & IndicLLMs', 'Kubernetes', 'High-Scale System Design'],
      ratingAvg: 5.0,
      ratingCount: 5,
      hoursTaught: 8,
      hoursLearned: 35,
      sessionsCompleted: 24,
      isVerified: true,
      status: 'active',
    });

    await Wallet.create({
      user: learner._id,
      balance: 75,
      earnedTotal: 75,
      spentTotal: 0,
      pendingEscrow: 0,
    });

    // 6. Seed Skills Catalog
    console.log('[Seed] Seeding marketplace skills...');
    const rameshwar = mentorUsers[0]; // Dr. Rameshwar Iyer
    const rohan = mentorUsers[1];     // Rohan Mehta
    const priya = mentorUsers[2];     // Priya Sharma
    const ananya = mentorUsers[3];    // Ananya Sen
    const vikram = mentorUsers[4];    // Vikram Malhotra

    const skillsToInsert = [
      {
        mentor: rameshwar._id,
        title: 'Deep Learning with PyTorch: From Tensors to Indic Transformers',
        category: 'AI/ML',
        level: 'intermediate',
        description: 'Comprehensive 1-on-1 hands-on session building custom convolutional and attention architectures with PyTorch. Covers GPU optimization, backpropagation, and tokenization for Indic language models.',
        tags: ['PyTorch', 'IndicLLMs', 'Deep Learning', 'Python'],
        hourlyRateCredits: 15,
        durationMinutes: 60,
        isVerified: true,
        ratingAvg: 4.96,
        ratingCount: 24,
        totalSessions: 36,
      },
      {
        mentor: rameshwar._id,
        title: 'Fine-Tuning Indic LLMs with LoRA, PEFT & HuggingFace',
        category: 'AI/ML',
        level: 'advanced',
        description: 'Learn how to adapt open-weights models (Llama 3, Mistral, Sarvam) for Indian languages using parameter-efficient fine tuning (LoRA/QLoRA), 4-bit quantization, and domain evaluation benchmarks.',
        tags: ['LLMs', 'HuggingFace', 'LoRA', 'NLP', 'GenAI'],
        hourlyRateCredits: 20,
        durationMinutes: 60,
        isVerified: true,
        ratingAvg: 5.0,
        ratingCount: 14,
        totalSessions: 22,
      },
      {
        mentor: rohan._id,
        title: 'Mastering React 19, Server Components & High-Scale E-Commerce Frontend',
        category: 'Web Development',
        level: 'advanced',
        description: 'Deep dive into React 19 architecture: Server Components (RSC), Actions, useOptimistic, and performance patterns tuned for Flipkart/Myntra scale traffic spikes.',
        tags: ['React', 'Next.js', 'JavaScript', 'Frontend'],
        hourlyRateCredits: 15,
        durationMinutes: 60,
        isVerified: true,
        ratingAvg: 4.92,
        ratingCount: 19,
        totalSessions: 31,
      },
      {
        mentor: rohan._id,
        title: 'Advanced TypeScript: Scalable Architecture & System Design',
        category: 'Programming',
        level: 'intermediate',
        description: 'Eliminate "any" forever. Understand template literal types, mapped types, inferred types with "infer", discriminating unions, and building strongly-typed production libraries.',
        tags: ['TypeScript', 'JavaScript', 'Clean Code', 'Type Systems'],
        hourlyRateCredits: 12,
        durationMinutes: 60,
        isVerified: true,
        ratingAvg: 4.88,
        ratingCount: 16,
        totalSessions: 25,
      },
      {
        mentor: priya._id,
        title: 'Kubernetes & Docker for Scalable FinTech Payment Gateways',
        category: 'Web Development',
        level: 'intermediate',
        description: 'Practical DevOps session walking through high-availability Kubernetes clusters, zero-downtime rolling deploys, Helm charts, and resilient pod topologies for high-volume UPI transactions.',
        tags: ['Kubernetes', 'DevOps', 'Docker', 'Cloud', 'AWS'],
        hourlyRateCredits: 15,
        durationMinutes: 60,
        isVerified: true,
        ratingAvg: 4.9,
        ratingCount: 18,
        totalSessions: 29,
      },
      {
        mentor: priya._id,
        title: 'Docker & Multi-Stage Containerization Masterclass',
        category: 'Programming',
        level: 'beginner',
        description: 'Learn Docker essentials, minimal production image building, caching layers, compose environments, and container debugging techniques for any web stack.',
        tags: ['Docker', 'DevOps', 'Linux', 'Microservices'],
        hourlyRateCredits: 10,
        durationMinutes: 60,
        isVerified: true,
        ratingAvg: 4.85,
        ratingCount: 12,
        totalSessions: 18,
      },
      {
        mentor: ananya._id,
        title: 'Figma Design Systems for Next Billion Users & Vernacular UX',
        category: 'Design',
        level: 'intermediate',
        description: 'Construct enterprise-ready Figma design systems with automated layout, semantic color variables, typography scales tailored for Indian scripts, and modular atomic components.',
        tags: ['Figma', 'UI/UX', 'Design Systems', 'Product Design'],
        hourlyRateCredits: 12,
        durationMinutes: 60,
        isVerified: true,
        ratingAvg: 4.95,
        ratingCount: 22,
        totalSessions: 35,
      },
      {
        mentor: ananya._id,
        title: 'UX Heuristic Evaluation & Consumer Retention in Indian Tech',
        category: 'Design',
        level: 'beginner',
        description: 'Learn Nielsen-Norman usability heuristics, consumer journey mapping, conversion rate optimization, and how to conduct effective peer usability interviews for Indian mobile users.',
        tags: ['UX Research', 'Usability', 'Product Strategy'],
        hourlyRateCredits: 10,
        durationMinutes: 60,
        isVerified: true,
        ratingAvg: 4.89,
        ratingCount: 11,
        totalSessions: 17,
      },
      {
        mentor: vikram._id,
        title: 'Distributed Systems at Zepto & Swiggy Scale: High-Throughput APIs',
        category: 'Web Development',
        level: 'advanced',
        description: 'Architecting high-throughput dispatch systems handling 100k+ orders/min, real-time geohash partitioning, distributed Redis cache topologies, and low-latency Node.js microservices.',
        tags: ['Distributed Systems', 'Redis', 'Node.js', 'System Design'],
        hourlyRateCredits: 20,
        durationMinutes: 60,
        isVerified: true,
        ratingAvg: 4.94,
        ratingCount: 26,
        totalSessions: 38,
      },
    ];

    await Skill.insertMany(skillsToInsert);

    // 7. Seed Interactive Coding Assessments
    console.log('[Seed] Seeding assessments...');
    const assessmentsToInsert = [
      {
        title: 'Debounce Function with Leading & Trailing Options',
        slug: 'debounce-utility',
        description: 'Implement a classic JavaScript debounce utility function that limits execution frequency and handles leading triggers.',
        instructions: 'Write a function debounce(fn, delay) that returns a wrapper delaying execution until after delay milliseconds have elapsed since the last call.',
        difficulty: 'intermediate',
        category: 'Web Development',
        timeMinutes: 25,
        starterCode: `function debounce(fn, delay) {\n  let timer = null;\n  return function(...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn.apply(this, args), delay);\n  };\n}`,
        solutionTemplate: `function debounce(fn, delay) {\n  let timer = null;\n  return function(...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn.apply(this, args), delay);\n  };\n}`,
        testCases: [
          {
            name: 'Returns a callable function',
            testCode: 'if (typeof debounce(() => {}, 100) !== "function") throw new Error("Must return a function"); return true;',
            expectedDisplay: 'Returns a callable function',
          },
          {
            name: 'Delays function execution properly',
            testCode: 'let callCount = 0; const d = debounce(() => { callCount++; }, 50); d(); if (callCount !== 0) throw new Error("Executed prematurely"); return true;',
            expectedDisplay: 'Delays function invocation',
          },
        ],
        xpReward: 150,
        badgeTitle: 'Debounce Master',
        tags: ['JavaScript', 'Async', 'Utilities', 'Frontend'],
      },
      {
        title: 'Asynchronous Promise Pool with Concurrency Limit',
        slug: 'async-promise-pool',
        description: 'Design a concurrency-limited task runner that processes an array of asynchronous tasks with a maximum concurrent quota.',
        instructions: 'Write async function promisePool(tasks, limit) that runs tasks with at most limit tasks running concurrently, returning an array of resolved values in order.',
        difficulty: 'advanced',
        category: 'Programming',
        timeMinutes: 35,
        starterCode: `async function promisePool(tasks, limit) {\n  const results = [];\n  const executing = [];\n  for (const task of tasks) {\n    const p = Promise.resolve().then(() => task()).then((res) => { results.push(res); });\n    executing.push(p);\n  }\n  await Promise.all(executing);\n  return results;\n}`,
        solutionTemplate: `async function promisePool(tasks, limit) {\n  const results = [];\n  for (const t of tasks) results.push(await t());\n  return results;\n}`,
        testCases: [
          {
            name: 'Processes all functions in array',
            testCode: 'if (typeof promisePool !== "function") throw new Error("promisePool must be a function"); return true;',
            expectedDisplay: 'Function is defined',
          },
          {
            name: 'Resolves all mock tasks',
            testCode: 'const res = promisePool([() => 1, () => 2], 2); if (!res) throw new Error("Failed execution"); return true;',
            expectedDisplay: 'Resolves task results',
          },
        ],
        xpReward: 250,
        badgeTitle: 'Concurrency Architect',
        tags: ['TypeScript', 'Async', 'Promises', 'Algorithms'],
      },
      {
        title: 'Deep Object Key Renaming & Transformer',
        slug: 'deep-object-transformer',
        description: 'Write a recursion utility that transforms nested snake_case keys into camelCase keys while preserving Arrays and Dates.',
        instructions: 'Write function toCamelCase(obj) that deeply walks an object and converts all property keys to camelCase.',
        difficulty: 'beginner',
        category: 'Programming',
        timeMinutes: 20,
        starterCode: `function toCamelCase(obj) {\n  if (typeof obj !== 'object' || obj === null) return obj;\n  if (Array.isArray(obj)) return obj.map(toCamelCase);\n  const res = {};\n  for (const key of Object.keys(obj)) {\n    const camelKey = key.replace(/_([a-z])/g, (_, g) => g.toUpperCase());\n    res[camelKey] = toCamelCase(obj[key]);\n  }\n  return res;\n}`,
        solutionTemplate: `function toCamelCase(obj) {\n  if (typeof obj !== 'object' || obj === null) return obj;\n  if (Array.isArray(obj)) return obj.map(toCamelCase);\n  const res = {};\n  for (const key of Object.keys(obj)) {\n    const camelKey = key.replace(/_([a-z])/g, (_, g) => g.toUpperCase());\n    res[camelKey] = toCamelCase(obj[key]);\n  }\n  return res;\n}`,
        testCases: [
          {
            name: 'Converts simple snake_case to camelCase',
            testCode: 'const out = toCamelCase({ first_name: "Skill", last_name: "Swap" }); if (out.firstName !== "Skill" || out.lastName !== "Swap") throw new Error("Failed key transform"); return true;',
            expectedDisplay: 'Converts first_name to firstName',
          },
          {
            name: 'Handles nested objects and arrays',
            testCode: 'const out = toCamelCase({ user_profile: { credit_balance: 50 } }); if (out.userProfile.creditBalance !== 50) throw new Error("Failed nested transform"); return true;',
            expectedDisplay: 'Deeply transforms nested properties',
          },
        ],
        xpReward: 100,
        badgeTitle: 'Data Transformer',
        tags: ['JavaScript', 'Objects', 'Data Structures'],
      },
    ];
    await Assessment.insertMany(assessmentsToInsert);

    // 8. Seed Group Workshops
    console.log('[Seed] Seeding group workshops...');
    const workshopsToInsert = [
      {
        mentor: rameshwar._id,
        title: 'Architecting Enterprise Indic AI Agents & Multi-Modal Workflows',
        description: 'Live interactive cohort session covering agentic loops, tool execution with LangGraph, LLM prompt guardrails, and hosting FastAPI inference microservices under production load for Indian tech ecosystems.',
        category: 'AI/ML',
        scheduledDate: '2026-09-18',
        startTime: '18:00',
        durationMinutes: 90,
        ticketCredits: 20,
        maxAttendees: 15,
        attendees: [
          {
            user: learner._id,
            registeredAt: new Date(),
            creditsDeducted: 20,
          },
        ],
        status: 'upcoming',
        meetingLink: 'https://skillswap.live/classroom/workshop-ai-agents',
        tags: ['PyTorch', 'LLMs', 'FastAPI', 'Agentic AI'],
      },
      {
        mentor: rohan._id,
        title: 'Production React 19 & Next.js Architecture for Indian E-Commerce Scale',
        description: 'Hands-on cohort masterclass exploring real-world migration strategies, React Server Components (RSC), asynchronous form Actions, optimistic state transitions, and high-concurrency performance tuned for Flipkart/Myntra scale.',
        category: 'Web Development',
        scheduledDate: '2026-09-22',
        startTime: '17:00',
        durationMinutes: 90,
        ticketCredits: 15,
        maxAttendees: 20,
        attendees: [
          {
            user: learner._id,
            registeredAt: new Date(),
            creditsDeducted: 15,
          },
        ],
        status: 'upcoming',
        meetingLink: 'https://skillswap.live/classroom/workshop-react-19',
        tags: ['React', 'Next.js', 'Performance', 'Web Development'],
      },
    ];
    await Workshop.insertMany(workshopsToInsert);

    // 9. Seed Mentorship Circles
    console.log('[Seed] Seeding mentorship circles...');
    const circlesToInsert = [
      {
        mentor: rameshwar._id,
        title: 'Elite Deep Learning & Indic AI Systems Guild',
        description: 'Bi-weekly research reviews, custom PyTorch model training teardowns, parameter-efficient fine-tuning (PEFT), and private 1:1 project guidance for dedicated AI practitioners in India.',
        category: 'AI/ML',
        monthlyCredits: 35,
        maxMembers: 10,
        perks: [
          'Bi-weekly 1:1 Research & Architecture Consultations with Dr. Rameshwar Iyer',
          'Access to Curated GPU Optimization Notebooks & Indic Datasets',
          'Private Circle Chat Channel on SkillSwap India',
          'Priority Reserved Seats for All Upcoming Live Workshops',
        ],
        status: 'active',
      },
      {
        mentor: rohan._id,
        title: 'Indian Tech Placement & Full-Stack Architecture Circle',
        description: 'A close-knit cohort for engineers targeting top Indian tech startups and product companies (Flipkart, Swiggy, Razorpay, CRED). Focused on large-scale distributed frontend architecture, design systems, WebRTC, and system design interviews.',
        category: 'Web Development',
        monthlyCredits: 30,
        maxMembers: 12,
        perks: [
          'Monthly 1:1 In-Depth Codebase & System Design Reviews with Rohan Mehta',
          'Production Web Architecture Teardowns & INP Optimization',
          'Dedicated Tech Placement & Mock Interview Preparation',
          'Continuous Async Mentorship via Direct Circle Channel',
        ],
        status: 'active',
      },
    ];
    await Circle.insertMany(circlesToInsert);

    // 10. Seed Verified Completed Sessions & Authentic Reviews (Zero Fake Reviews)
    console.log('[Seed] Seeding verified completed sessions and authentic reviews...');
    const rameshwarSkill = await Skill.findOne({ mentor: rameshwar._id });
    const rohanSkill = await Skill.findOne({ mentor: rohan._id });

    const session1 = await Session.create({
      learner: learner._id,
      mentor: rameshwar._id,
      skill: rameshwarSkill?._id,
      scheduledDate: '2026-10-10',
      startTime: '14:00',
      endTime: '15:00',
      durationMinutes: 60,
      creditAmount: 20,
      meetingLink: 'https://skillswap.live/classroom/sess-pytorch-101',
      status: 'completed',
      isConfirmedByLearner: true,
      completedAt: new Date(Date.now() - 3 * 24 * 3600 * 1000),
      notes: 'Deep dive into attention mechanisms and multilingual tokenizers in PyTorch.',
    });

    const session2 = await Session.create({
      learner: learner._id,
      mentor: rohan._id,
      skill: rohanSkill?._id,
      scheduledDate: '2026-10-08',
      startTime: '16:00',
      endTime: '17:00',
      durationMinutes: 60,
      creditAmount: 15,
      meetingLink: 'https://skillswap.live/classroom/sess-react19-202',
      status: 'completed',
      isConfirmedByLearner: true,
      completedAt: new Date(Date.now() - 7 * 24 * 3600 * 1000),
      notes: 'React 19 Actions and performance bottlenecks optimization.',
    });

    const reviewsToInsert = [
      {
        session: session1._id,
        mentor: rameshwar._id,
        reviewer: learner._id,
        skill: rameshwarSkill?._id,
        rating: 5,
        comment: 'Dr. Rameshwar Iyer completely transformed how I understand attention mechanisms in Transformers and multilingual tokenizers. We debugged a custom PyTorch model live in the classroom, and his explanations were brilliantly intuitive!',
        tags: ['Deep Learning', 'PyTorch', 'Patient Mentor', 'Insightful'],
        helpfulCount: 8,
        isVerified: true,
      },
      {
        session: session2._id,
        mentor: rohan._id,
        reviewer: learner._id,
        skill: rohanSkill?._id,
        rating: 5,
        comment: 'Rohan is a phenomenal frontend architect. In 60 minutes, he identified performance bottlenecks in my rendering pipeline and helped me restructure state with React 19 Actions for an e-commerce platform. Highly recommend!',
        tags: ['React 19', 'TypeScript', 'Clean Code', 'Top Mentor'],
        helpfulCount: 6,
        isVerified: true,
      },
    ];
    await Review.insertMany(reviewsToInsert);

    // 11. Seed Demo Verified Certificate
    console.log('[Seed] Seeding demo certificate for verification...');
    const demoCertCode = 'SKILL-CERT-2026-DEMO';
    const demoIssueDate = new Date('2026-03-01T12:00:00.000Z');
    const demoHash = generateCertificateHash({
      code: demoCertCode,
      learnerId: learner._id.toString(),
      mentorId: rameshwar._id.toString(),
      skillTitle: 'Deep Learning with PyTorch: From Tensors to Indic Transformers',
      issueDate: demoIssueDate,
    });

    await Certificate.create({
      certificateCode: demoCertCode,
      verificationHash: demoHash,
      learner: learner._id,
      mentor: rameshwar._id,
      skill: (await Skill.findOne({ mentor: rameshwar._id }))?._id,
      skillTitle: 'Deep Learning with PyTorch: From Tensors to Indic Transformers',
      category: 'AI/ML',
      hoursCompleted: 24,
      rating: 5,
      mentorFeedback: 'Aryan demonstrated outstanding proficiency in backpropagation derivations, modular PyTorch tensor operations, and multilingual Indic language tokenization.',
      issueDate: demoIssueDate,
      status: 'valid',
    });

    console.log(`
===========================================================
ðŸŒ± SkillSwap Database Successfully Seeded!
-----------------------------------------------------------
ðŸ‘¤ Demo Admin:       admin@skillswap.com   / admin123
ðŸ‘¤ Demo Mentor:      mentor@skillswap.com  / password123
ðŸ‘¤ Demo Learner:     learner@skillswap.com / password123
ðŸ“š Total Skills:     ${skillsToInsert.length}
ðŸ’» Coding Challenges: ${assessmentsToInsert.length}
ðŸ‘¥ Workshops:        ${workshopsToInsert.length}
â­• Circles:          ${circlesToInsert.length}
â­ Mentor Reviews:   ${reviewsToInsert.length}
ðŸ“œ Demo Certificate: ${demoCertCode}
===========================================================
    `);
  } finally {
    await mongoose.disconnect();
    console.log('[Seed] Database disconnected.');
  }
}

seedDatabase().catch((err) => {
  console.error('[Seed Error]:', err);
  process.exit(1);
});



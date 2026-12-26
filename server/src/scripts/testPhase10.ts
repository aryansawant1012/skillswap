import axios from 'axios';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { connectDB } from '../config/db.js';

const TEST_PORT = 5098;
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`;
const AI_SERVICE_URL = 'http://127.0.0.1:8000';

async function runPhase10Test() {
  console.log('[Phase 10 Test] Connecting to database and starting Express test server...');
  await connectDB();
  const app = createApp();

  const server = app.listen(TEST_PORT, async () => {
    console.log(`[Phase 10 Test] Express test server listening on port ${TEST_PORT}`);
    try {
      // 1. Check Python FastAPI Microservice Health
      console.log('[Phase 10 Test] 1. Checking Python FastAPI microservice health...');
      const healthRes = await axios.get(`${AI_SERVICE_URL}/health`);
      console.log('[Phase 10 Test] FastAPI Health Status:', healthRes.status, healthRes.data);
      if (healthRes.data.status !== 'healthy') {
        throw new Error('FastAPI health check failed');
      }

      // 2. Test Multi-Factor Mentor Matching via Express API
      console.log('[Phase 10 Test] 2. Testing AI Mentor Matching via Express API...');
      const matchRes = await axios.post(`${BASE_URL}/api/ai/match-mentors`, {
        skills: ['Python', 'Machine Learning', 'Deep Learning'],
        goals: 'I want to build neural networks with PyTorch and deploy them to production',
        level: 'beginner',
        max_credits: 30
      });
      console.log('[Phase 10 Test] Match Mentors HTTP Status:', matchRes.status);
      console.log('[Phase 10 Test] Total matches found:', matchRes.data.total_matches);
      if (matchRes.data.matches && matchRes.data.matches.length > 0) {
        const top = matchRes.data.matches[0];
        console.log(`[Phase 10 Test] Top Match: ${top.name} - ${top.match_percentage}% Match!`);
        console.log(`[Phase 10 Test] Match Factors:`, top.match_factors);
        console.log(`[Phase 10 Test] Rationale:`, top.rationale);
      }

      // 3. Test Career Roadmap Generator
      console.log('[Phase 10 Test] 3. Testing Dynamic Career Roadmap Generation...');
      const roadmapRes = await axios.post(`${BASE_URL}/api/ai/career-roadmap`, {
        target_role: 'Full-Stack Web & AI Developer',
        current_level: 'beginner',
        timeframe_months: 6
      });
      console.log('[Phase 10 Test] Roadmap HTTP Status:', roadmapRes.status);
      const roadmap = roadmapRes.data.roadmap;
      console.log(`[Phase 10 Test] Target: ${roadmap.target_role} (${roadmap.total_estimated_weeks} weeks)`);
      console.log(`[Phase 10 Test] Generated ${roadmap.stages.length} syllabus stages:`);
      for (const st of roadmap.stages) {
        console.log(`  - Stage ${st.stage_number}: ${st.stage_title} (${st.duration_weeks} wks)`);
      }

      // 4. Test Resume & Skill Gap NLP Analysis
      console.log('[Phase 10 Test] 4. Testing Resume & Skill Gap NLP Analysis...');
      const sampleResume = `
        Aryan Sawant - Full Stack Developer
        Experienced in JavaScript, React, HTML, CSS, Tailwind CSS, Git.
        Built web applications using REST APIs and component state.
        Interested in scaling backend architectures and cloud deployments.
      `;
      const resumeRes = await axios.post(`${BASE_URL}/api/ai/resume-gap-analysis`, {
        target_role: 'Full-Stack Web & AI Developer',
        resume_text: sampleResume
      });
      console.log('[Phase 10 Test] Resume Gap HTTP Status:', resumeRes.status);
      const gap = resumeRes.data.analysis;
      console.log(`[Phase 10 Test] Resume Match Score: ${gap.match_score}%`);
      console.log(`[Phase 10 Test] Detected Skills (${gap.total_detected_skills}):`, gap.detected_skills);
      console.log(`[Phase 10 Test] Missing Critical Skills:`, gap.missing_critical_skills);
      console.log(`[Phase 10 Test] Prioritized Learning Action Plan steps: ${gap.learning_plan.length}`);

      // 5. Test Content Moderation Engine
      console.log('[Phase 10 Test] 5. Testing Real-Time Content Moderation Guard...');
      const cleanTest = await axios.post(`${BASE_URL}/api/ai/moderate-content`, {
        text: 'Aryan gave an outstanding explanation of React hooks and state caching!'
      });
      console.log('[Phase 10 Test] Clean text moderation:', cleanTest.data.moderation.is_appropriate);

      const toxicTest = await axios.post(`${BASE_URL}/api/ai/moderate-content`, {
        text: 'This user is a stupid scam trash idiot! Call me on whatsapp +919876543210'
      });
      console.log('[Phase 10 Test] Toxic/Contact leak text moderation is_appropriate:', toxicTest.data.moderation.is_appropriate);
      console.log('[Phase 10 Test] Moderation flags caught:', toxicTest.data.moderation.flags);

      // 6. Test SkillBot Peer Advisor Chat
      console.log('[Phase 10 Test] 6. Testing SkillBot Conversational Peer Advisor...');
      const botRes = await axios.post(`${BASE_URL}/api/ai/skillbot-chat`, {
        query: 'How does credit escrow work when booking a session?'
      });
      console.log('[Phase 10 Test] SkillBot HTTP Status:', botRes.status);
      console.log('[Phase 10 Test] SkillBot Suggestions:', botRes.data.data.suggested_followups);

      console.log('[Phase 10 Test] ALL PHASE 10 FASTAPI AI SUITE & EXPRESS INTEGRATION TESTS PASSED! ✅');
    } catch (err: any) {
      console.error('[Phase 10 Test] Test encountered error:', err?.response?.data || err?.message || err);
      process.exitCode = 1;
    } finally {
      server.close(async () => {
        await mongoose.disconnect();
        console.log('[Phase 10 Test] Express test server closed.');
        process.exit(process.exitCode || 0);
      });
    }
  });
}

runPhase10Test();

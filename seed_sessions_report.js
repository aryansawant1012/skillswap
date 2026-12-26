const mongoose = require('mongoose');

async function seedActiveSessions() {
  await mongoose.connect('mongodb://127.0.0.1:27017/skillswap_db');
  
  const learner = await mongoose.connection.db.collection('users').findOne({ email: 'learner@skillswap.com' });
  const mentor = await mongoose.connection.db.collection('users').findOne({ email: 'mentor@skillswap.com' });
  const skill1 = await mongoose.connection.db.collection('skills').findOne({ mentor: mentor._id });

  console.log('Learner:', learner?.name, learner?._id);
  console.log('Mentor:', mentor?.name, mentor?._id);
  console.log('Skill 1:', skill1?.title);

  // Clear existing sessions for this learner/mentor
  await mongoose.connection.db.collection('sessions').deleteMany({
    $or: [{ learner: learner._id }, { mentor: mentor._id }]
  });

  const now = new Date();
  const scheduledTime = new Date(now.getTime() + 2 * 3600 * 1000); // 2 hours from now

  await mongoose.connection.db.collection('sessions').insertMany([
    {
      learner: learner._id,
      mentor: mentor._id,
      skill: skill1._id,
      status: 'scheduled',
      scheduledAt: scheduledTime,
      durationMinutes: 60,
      creditsCost: skill1.hourlyCredits || 15,
      escrowLocked: true,
      meetingUrl: 'https://meet.skillswap.in/room/session-dl-01',
      topic: 'Deep Dive: PyTorch Attention Mechanisms and CUDA Acceleration',
      createdAt: now,
      updatedAt: now,
    },
    {
      learner: learner._id,
      mentor: mentor._id,
      skill: skill1._id,
      status: 'requested',
      scheduledAt: new Date(now.getTime() + 24 * 3600 * 1000),
      durationMinutes: 60,
      creditsCost: 15,
      escrowLocked: false,
      topic: 'Indic LLM Tokenization and LoRA Fine-Tuning Setup',
      createdAt: now,
      updatedAt: now,
    },
    {
      learner: learner._id,
      mentor: mentor._id,
      skill: skill1._id,
      status: 'completed',
      scheduledAt: new Date(now.getTime() - 48 * 3600 * 1000),
      durationMinutes: 60,
      creditsCost: 15,
      escrowLocked: false,
      topic: 'Introduction to Tensors and Matrix Operations',
      rating: 5,
      feedback: 'Incredible mentor! Explained backward propagation clearly.',
      createdAt: new Date(now.getTime() - 48 * 3600 * 1000),
      updatedAt: new Date(now.getTime() - 47 * 3600 * 1000),
    }
  ]);

  console.log('Seeded 3 realistic active sessions!');
  await mongoose.disconnect();
}

seedActiveSessions();

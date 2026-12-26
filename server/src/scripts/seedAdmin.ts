import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Wallet } from '../models/Wallet.js';

async function seedAdmin() {
  console.log('[Seed Admin] Connecting to MongoDB...');
  await connectDB();

  try {
    const adminEmail = 'admin@skillswap.com';
    let admin = await User.findOne({ email: adminEmail });

    if (admin) {
      console.log('[Seed Admin] Admin user already exists. Updating role and password...');
      admin.role = 'admin';
      admin.password = 'AdminPass123!';
      admin.isVerified = true;
      admin.status = 'active';
      await admin.save();
    } else {
      console.log('[Seed Admin] Creating dedicated platform administrator account...');
      admin = await User.create({
        name: 'SkillSwap Admin',
        email: adminEmail,
        password: 'AdminPass123!',
        role: 'admin',
        headline: 'System Administrator & Trust Safety Officer',
        bio: 'Official platform operations and community safety administrator for SkillSwap.',
        isVerified: true,
        status: 'active',
        skillsOffered: ['Platform Governance', 'Community Moderation'],
        skillsWanted: [],
        ratingAvg: 5.0,
        ratingCount: 1,
        xp: 5000,
        level: 5,
        levelTitle: 'Grandmaster',
        badgesCount: 8,
      });
    }

    // Ensure Admin Wallet exists
    let wallet = await Wallet.findOne({ user: admin._id });
    if (!wallet) {
      wallet = await Wallet.create({
        user: admin._id,
        balance: 500,
        pendingEscrow: 0,
        earnedTotal: 0,
        spentTotal: 0,
      });
      console.log('[Seed Admin] Created admin wallet with 500 credit reserve.');
    } else {
      wallet.balance = Math.max(wallet.balance, 500);
      await wallet.save();
    }

    console.log('[Seed Admin] Admin account successfully initialized:');
    console.log(`  - Email: ${admin.email}`);
    console.log(`  - Password: AdminPass123!`);
    console.log(`  - Role: ${admin.role}`);
    console.log(`  - Wallet Balance: ${wallet.balance} credits`);
  } catch (err) {
    console.error('[Seed Admin] Error seeding admin:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log('[Seed Admin] Database disconnected.');
  }
}

seedAdmin();

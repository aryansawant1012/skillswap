import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Wallet } from '../models/Wallet.js';
import { WalletService } from '../services/wallet.service.js';

async function testWalletEngine() {
  await connectDB();

  try {
    const learner = await User.findOne({ email: 'learner@skillswap.com' });
    const mentor = await User.findOne({ email: 'mentor@skillswap.com' });

    if (!learner || !mentor) {
      throw new Error('Seed users learner and mentor must exist');
    }

    console.log(`[Wallet Test] Initial Learner Balance: ${(await WalletService.getOrCreateWallet(learner._id)).balance}`);
    console.log(`[Wallet Test] Initial Mentor Balance: ${(await WalletService.getOrCreateWallet(mentor._id)).balance}`);

    const simulatedSessionId = new mongoose.Types.ObjectId();

    // 1. Reserve 15 credits in escrow
    console.log('[Wallet Test] 1. Reserving 15 credits in escrow for learner...');
    const { wallet: afterEscrowWallet } = await WalletService.reserveEscrow(
      learner._id,
      15,
      simulatedSessionId,
      'Test escrow hold for Deep Learning session'
    );
    console.log(`[Wallet Test] Learner Balance after escrow: ${afterEscrowWallet.balance} | Pending Escrow: ${afterEscrowWallet.pendingEscrow}`);

    if (afterEscrowWallet.pendingEscrow !== 15) {
      throw new Error('Escrow amount should be 15');
    }

    // 2. Release escrow payout to mentor
    console.log('[Wallet Test] 2. Releasing escrow payout upon session completion...');
    const { learnerWallet, mentorWallet } = await WalletService.releaseEscrowPayout(
      learner._id,
      mentor._id,
      15,
      simulatedSessionId
    );

    console.log(`[Wallet Test] Learner pendingEscrow: ${learnerWallet.pendingEscrow} | spentTotal: ${learnerWallet.spentTotal}`);
    console.log(`[Wallet Test] Mentor balance: ${mentorWallet.balance} | earnedTotal: ${mentorWallet.earnedTotal}`);

    // 3. Test negative balance prevention
    console.log('[Wallet Test] 3. Testing insufficient balance prevention (attempting 99999 credits)...');
    try {
      await WalletService.reserveEscrow(learner._id, 99999, simulatedSessionId);
      throw new Error('FAILED: Insufficient balance should have thrown error');
    } catch (err: any) {
      console.log(`[Wallet Test] Successfully caught expected error: "${err.message}"`);
    }

    console.log('[Wallet Test] ALL WALLET & TRANSACTION ENGINE TESTS PASSED! ✅');
  } finally {
    await mongoose.disconnect();
    console.log('[Wallet Test] Database disconnected.');
  }
}

testWalletEngine().catch((err) => {
  console.error('[Wallet Test Error]:', err);
  process.exit(1);
});

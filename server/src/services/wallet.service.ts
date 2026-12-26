import mongoose from 'mongoose';
import { Wallet, IWallet } from '../models/Wallet.js';
import { CreditTransaction, ICreditTransaction, TransactionType } from '../models/CreditTransaction.js';
import { ApiError } from '../utils/apiError.js';

export class WalletService {
  /**
   * Get or create wallet for user
   */
  static async getOrCreateWallet(userId: string | mongoose.Types.ObjectId): Promise<IWallet> {
    let wallet = await Wallet.findOne({ user: userId });
    if (!wallet) {
      wallet = await Wallet.create({
        user: userId,
        balance: 50,
        earnedTotal: 50,
        spentTotal: 0,
        pendingEscrow: 0,
      });
    }
    return wallet;
  }

  /**
   * Reserve credits in escrow when booking a session
   * Learner: balance decreases by amount, pendingEscrow increases by amount
   */
  static async reserveEscrow(
    learnerId: string | mongoose.Types.ObjectId,
    amount: number,
    sessionId: string | mongoose.Types.ObjectId,
    description = 'Credits held in escrow for upcoming session'
  ): Promise<{ wallet: IWallet; transaction: ICreditTransaction }> {
    if (amount <= 0) {
      throw ApiError.badRequest('Credit amount must be greater than zero');
    }

    // Atomic find and update to prevent race conditions & negative balances
    const wallet = await Wallet.findOneAndUpdate(
      { user: learnerId, balance: { $gte: amount } },
      {
        $inc: {
          balance: -amount,
          pendingEscrow: amount,
        },
      },
      { new: true }
    );

    if (!wallet) {
      const currentWallet = await Wallet.findOne({ user: learnerId });
      const currentBalance = currentWallet ? currentWallet.balance : 0;
      throw ApiError.badRequest(
        `Insufficient credit balance. You have ${currentBalance} credits, but ${amount} credits are required.`
      );
    }

    const transaction = await CreditTransaction.create({
      wallet: wallet._id,
      user: learnerId,
      type: 'session_escrow',
      amount: -amount,
      balanceAfter: wallet.balance,
      status: 'completed',
      referenceSession: sessionId,
      description,
    });

    return { wallet, transaction };
  }

  /**
   * Release escrowed credits to mentor upon successful session completion
   * Learner: pendingEscrow decreases by amount, spentTotal increases by amount
   * Mentor: balance increases by amount, earnedTotal increases by amount
   */
  static async releaseEscrowPayout(
    learnerId: string | mongoose.Types.ObjectId,
    mentorId: string | mongoose.Types.ObjectId,
    amount: number,
    sessionId: string | mongoose.Types.ObjectId,
    description = 'Session completed: credits released to mentor'
  ): Promise<{ learnerWallet: IWallet; mentorWallet: IWallet }> {
    // 1. Update Learner: reduce pendingEscrow, increase spentTotal
    const learnerWallet = await Wallet.findOneAndUpdate(
      { user: learnerId, pendingEscrow: { $gte: amount } },
      {
        $inc: {
          pendingEscrow: -amount,
          spentTotal: amount,
        },
      },
      { new: true }
    );

    if (!learnerWallet) {
      throw ApiError.badRequest('Failed to release escrow: insufficient pending credits in escrow.');
    }

    // 2. Update Mentor: increase balance and earnedTotal
    const mentorWallet = await Wallet.findOneAndUpdate(
      { user: mentorId },
      {
        $inc: {
          balance: amount,
          earnedTotal: amount,
        },
      },
      { new: true, upsert: true }
    );

    // 3. Create Audit Records
    await CreditTransaction.create([
      {
        wallet: learnerWallet._id,
        user: learnerId,
        type: 'session_payout',
        amount: -amount,
        balanceAfter: learnerWallet.balance,
        status: 'completed',
        referenceSession: sessionId,
        description: `Session completed payout: ${amount} credits finalized`,
      },
      {
        wallet: mentorWallet._id,
        user: mentorId,
        type: 'session_payout',
        amount: amount,
        balanceAfter: mentorWallet.balance,
        status: 'completed',
        referenceSession: sessionId,
        description: `Session teaching reward: earned ${amount} credits`,
      },
    ]);

    return { learnerWallet, mentorWallet };
  }

  /**
   * Refund escrowed credits back to learner on cancellation
   */
  static async refundEscrow(
    learnerId: string | mongoose.Types.ObjectId,
    amount: number,
    sessionId: string | mongoose.Types.ObjectId,
    description = 'Session cancelled: credits refunded from escrow'
  ): Promise<{ wallet: IWallet; transaction: ICreditTransaction }> {
    const wallet = await Wallet.findOneAndUpdate(
      { user: learnerId, pendingEscrow: { $gte: amount } },
      {
        $inc: {
          pendingEscrow: -amount,
          balance: amount,
        },
      },
      { new: true }
    );

    if (!wallet) {
      throw ApiError.badRequest('Failed to refund: escrow amount mismatch.');
    }

    const transaction = await CreditTransaction.create({
      wallet: wallet._id,
      user: learnerId,
      type: 'session_refund',
      amount: amount,
      balanceAfter: wallet.balance,
      status: 'completed',
      referenceSession: sessionId,
      description,
    });

    return { wallet, transaction };
  }
}

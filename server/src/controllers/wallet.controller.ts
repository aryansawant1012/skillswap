import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { Wallet } from '../models/Wallet.js';
import { CreditTransaction } from '../models/CreditTransaction.js';
import { WalletService } from '../services/wallet.service.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AuthRequest } from '../middleware/auth.js';
import { ENV } from '../config/env.js';

export const getWallet = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const wallet = await WalletService.getOrCreateWallet(req.user._id);

    sendSuccess(
      res,
      {
        balance: wallet.balance,
        earnedTotal: wallet.earnedTotal,
        spentTotal: wallet.spentTotal,
        pendingEscrow: wallet.pendingEscrow,
        user: {
          _id: req.user._id,
          name: req.user.name,
          role: req.user.role,
        },
      },
      'Wallet fetched'
    );
  } catch (error) {
    next(error);
  }
};

export const getTransactions = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 10));
    const type = req.query.type as string;

    const filter: Record<string, unknown> = { user: req.user._id };
    if (type && type !== 'all') {
      filter.type = type;
    }

    const total = await CreditTransaction.countDocuments(filter);
    const transactions = await CreditTransaction.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    sendSuccess(res, transactions, 'Transactions fetched', 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

export const CREDIT_PACKAGES = [
  {
    id: 'starter',
    name: 'Starter Tier',
    credits: 25,
    bonusCredits: 0,
    totalCredits: 25,
    priceUsd: 5.0,
    priceInr: 499,
    popular: false,
    description: 'Perfect for quick mentorship advice or 30-minute code review.',
    perks: ['Instant credit delivery', 'Access to all mentors', 'Never expires'],
  },
  {
    id: 'scholar',
    name: 'Scholar Tier',
    credits: 60,
    bonusCredits: 5,
    totalCredits: 65,
    priceUsd: 10.0,
    priceInr: 999,
    popular: true,
    badge: 'Most Popular',
    description: 'Ideal for booking full 1-hour sessions with experienced mentors.',
    perks: ['+5 Bonus credits included', 'Verified certificate eligible', 'Priority support'],
  },
  {
    id: 'pro',
    name: 'Pro Learner Tier',
    credits: 150,
    bonusCredits: 20,
    totalCredits: 170,
    priceUsd: 20.0,
    priceInr: 1999,
    popular: false,
    badge: 'Best Value',
    description: 'Great for weekly ongoing mentorship and multi-stage career roadmaps.',
    perks: ['+20 Bonus credits included', 'Multi-session discount', 'Exclusive community badge'],
  },
  {
    id: 'master',
    name: 'Mastery Tier',
    credits: 400,
    bonusCredits: 80,
    totalCredits: 480,
    priceUsd: 45.0,
    priceInr: 4499,
    popular: false,
    badge: 'Maximum Savings',
    description: 'Complete skill transformation package with top-tier industry veterans.',
    perks: ['+80 Bonus credits (20% extra)', 'Direct VIP mentor scheduling', 'All certificate endorsements'],
  },
];

export const getCreditPackages = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    sendSuccess(res, { packages: CREDIT_PACKAGES }, 'Available credit packages retrieved');
  } catch (error) {
    next(error);
  }
};

export const topUpCredits = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    if (ENV.NODE_ENV === 'production') {
      throw new ApiError(
        501,
        'Direct credit top-up is disabled in production. Use the verified payment gateway webhook flow.'
      );
    }

    const { packageId, paymentMethod = 'card', customAmount } = req.body;

    let creditsToAdd = 0;
    let priceCharged = 0;
    let priceChargedInr = 0;
    let packageName = 'Custom Top-Up';

    if (packageId) {
      const selectedPkg = CREDIT_PACKAGES.find((p) => p.id === packageId);
      if (!selectedPkg) throw ApiError.badRequest('Invalid package ID selected');
      creditsToAdd = selectedPkg.totalCredits;
      priceCharged = selectedPkg.priceUsd;
      priceChargedInr = selectedPkg.priceInr;
      packageName = selectedPkg.name;
    } else if (customAmount !== undefined && customAmount !== null) {
      const parsedAmount = Number(customAmount);
      if (!Number.isInteger(parsedAmount) || parsedAmount < 1 || parsedAmount > 1000) {
        throw ApiError.badRequest('customAmount must be an integer between 1 and 1000 credits');
      }
      creditsToAdd = parsedAmount;
      priceCharged = Number((creditsToAdd * 0.2).toFixed(2)); // $0.20 per credit
      priceChargedInr = Math.round(creditsToAdd * 16); // ~₹16 per credit
    } else {
      throw ApiError.badRequest('Please specify a packageId or custom amount');
    }

    const baseWallet = await WalletService.getOrCreateWallet(req.user._id);

    // Atomically apply credit top-up
    const wallet = await Wallet.findOneAndUpdate(
      { _id: baseWallet._id },
      { $inc: { balance: creditsToAdd, earnedTotal: creditsToAdd } },
      { new: true }
    );
    if (!wallet) throw ApiError.notFound('Wallet not found');

    // Create completed credit transaction
    const tx = await CreditTransaction.create({
      wallet: wallet._id,
      user: req.user._id,
      type: 'credit_purchase',
      amount: creditsToAdd,
      balanceAfter: wallet.balance,
      status: 'completed',
      description: `Purchased ${creditsToAdd} Credits via ${paymentMethod.toUpperCase()} (${packageName})`,
      metadata: {
        packageId,
        paymentMethod,
        priceChargedUsd: priceCharged,
        priceChargedInr,
        simulatedTxId: `UPI-TXN-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      },
    });

    sendSuccess(
      res,
      {
        wallet: {
          balance: wallet.balance,
          earnedTotal: wallet.earnedTotal,
          spentTotal: wallet.spentTotal,
          pendingEscrow: wallet.pendingEscrow,
        },
        transaction: tx,
        addedCredits: creditsToAdd,
        priceCharged,
        priceChargedInr,
      },
      `Successfully added ${creditsToAdd} credits to your wallet!`,
      200
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Verified Razorpay payment webhook handler (payment.captured).
 * Verifies HMAC-SHA256 signature using RAZORPAY_WEBHOOK_SECRET and guarantees idempotency
 * via metadata.paymentId before crediting the user's wallet.
 */
export const razorpayWebhook = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const secret = ENV.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) {
      throw new ApiError(501, 'Razorpay webhook is not configured (missing RAZORPAY_WEBHOOK_SECRET).');
    }

    const signature = req.headers['x-razorpay-signature'];
    const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;

    if (!signature || typeof signature !== 'string' || !rawBody) {
      throw ApiError.unauthorized('Missing webhook signature or raw request body');
    }

    const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      throw ApiError.unauthorized('Invalid webhook signature');
    }

    const event = req.body;
    if (event?.event !== 'payment.captured') {
      sendSuccess(res, { ignored: true }, 'Event ignored');
      return;
    }

    const payment = event?.payload?.payment?.entity;
    const paymentId: string | undefined = payment?.id;
    const userId: string | undefined = payment?.notes?.userId;
    const packageId: string | undefined = payment?.notes?.packageId;

    if (!paymentId || !userId || !packageId) {
      throw ApiError.badRequest('Webhook payload missing required paymentId, userId, or packageId');
    }

    const selectedPkg = CREDIT_PACKAGES.find((p) => p.id === packageId);
    if (!selectedPkg) {
      throw ApiError.badRequest('Unknown credit package in webhook payload');
    }

    // Verify captured amount matches package price in paise
    const expectedPaise = selectedPkg.priceInr * 100;
    if (Number(payment.amount) !== expectedPaise || payment.currency !== 'INR') {
      throw ApiError.badRequest('Captured payment amount or currency does not match package');
    }

    // Idempotency check: prevent crediting the same paymentId twice
    const existing = await CreditTransaction.findOne({ 'metadata.paymentId': paymentId });
    if (existing) {
      sendSuccess(res, { duplicate: true, transactionId: existing._id }, 'Payment already processed');
      return;
    }

    const baseWallet = await WalletService.getOrCreateWallet(userId);
    const wallet = await Wallet.findOneAndUpdate(
      { _id: baseWallet._id },
      { $inc: { balance: selectedPkg.totalCredits, earnedTotal: selectedPkg.totalCredits } },
      { new: true }
    );
    if (!wallet) throw ApiError.notFound('Wallet not found');

    const tx = await CreditTransaction.create({
      wallet: wallet._id,
      user: userId,
      type: 'credit_purchase',
      amount: selectedPkg.totalCredits,
      balanceAfter: wallet.balance,
      status: 'completed',
      description: `Purchased ${selectedPkg.totalCredits} Credits via Razorpay (${selectedPkg.name})`,
      metadata: {
        paymentId,
        packageId,
        paymentMethod: payment.method || 'razorpay',
        priceChargedInr: selectedPkg.priceInr,
        priceChargedUsd: selectedPkg.priceUsd,
      },
    });

    sendSuccess(res, { walletBalance: wallet.balance, transaction: tx }, 'Webhook processed', 200);
  } catch (error) {
    next(error);
  }
};

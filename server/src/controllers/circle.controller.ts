import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { Circle } from '../models/Circle.js';
import { Subscription } from '../models/Subscription.js';
import { Wallet } from '../models/Wallet.js';
import { CreditTransaction } from '../models/CreditTransaction.js';
import { WalletService } from '../services/wallet.service.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * Get all active mentor circles
 * GET /api/circles
 */
export const getCircles = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { category, search } = req.query;
    const filter: Record<string, any> = { status: 'active' };

    if (category && category !== 'all') {
      filter.category = category;
    }
    if (search) {
      filter.$or = [
        { title: { $regex: String(search), $options: 'i' } },
        { description: { $regex: String(search), $options: 'i' } },
      ];
    }

    const circles = await Circle.find(filter)
      .populate('mentor', 'name avatar headline ratingAvg ratingCount')
      .sort({ createdAt: -1 })
      .lean();

    // Attach active member counts
    const enriched = await Promise.all(
      circles.map(async (c) => {
        const activeSubscribers = await Subscription.countDocuments({
          circle: c._id,
          status: 'active',
        });
        return {
          ...c,
          activeSubscribers,
          seatsLeft: Math.max(0, c.maxMembers - activeSubscribers),
        };
      })
    );

    sendSuccess(res, enriched, 'Circles retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Get single circle details
 * GET /api/circles/:id
 */
export const getCircleById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const circle = await Circle.findById(id)
      .populate('mentor', 'name avatar headline ratingAvg ratingCount hoursTaught')
      .lean();

    if (!circle) throw ApiError.notFound('Circle not found');

    const activeSubscribers = await Subscription.countDocuments({
      circle: circle._id,
      status: 'active',
    });

    let isUserSubscribed = false;
    if (req.user) {
      const userSub = await Subscription.findOne({
        circle: circle._id,
        learner: req.user._id,
        status: 'active',
      });
      isUserSubscribed = !!userSub;
    }

    sendSuccess(
      res,
      {
        ...circle,
        activeSubscribers,
        seatsLeft: Math.max(0, circle.maxMembers - activeSubscribers),
        isUserSubscribed,
      },
      'Circle details retrieved'
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Create a new mentorship retainer circle
 * POST /api/circles
 */
export const createCircle = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const {
      title,
      description,
      category,
      monthlyCredits = 35,
      maxMembers = 10,
      perks,
    } = req.body;

    if (!title || !description || !category) {
      throw ApiError.badRequest('Title, description, and category are required');
    }

    // Mentor can have only 2 active circles
    const existing = await Circle.countDocuments({ mentor: req.user._id, status: 'active' });
    if (existing >= 2 && req.user.role !== 'admin') {
      throw ApiError.badRequest('Mentors can manage a maximum of 2 active retainer circles simultaneously');
    }

    const circle = await Circle.create({
      mentor: req.user._id,
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      monthlyCredits: Number(monthlyCredits),
      maxMembers: Number(maxMembers),
      perks: Array.isArray(perks) && perks.length > 0 ? perks : undefined,
      status: 'active',
    });

    const populated = await Circle.findById(circle._id).populate(
      'mentor',
      'name avatar headline ratingAvg'
    );

    sendSuccess(res, populated, 'Mentorship Retainer Circle created successfully', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Subscribe to a circle
 * POST /api/circles/:id/subscribe
 */
export const subscribeToCircle = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();
    const currentUser = req.user;

    const { id } = req.params;
    const circle = await Circle.findById(id);
    if (!circle || circle.status !== 'active') {
      throw ApiError.notFound('Active circle not found');
    }

    if (circle.mentor.toString() === currentUser._id.toString()) {
      throw ApiError.badRequest('You cannot subscribe to your own circle');
    }

    // Check existing active subscription
    const existingSub = await Subscription.findOne({
      circle: circle._id,
      learner: currentUser._id,
      status: 'active',
    });
    if (existingSub) {
      throw ApiError.badRequest('You already have an active subscription to this circle');
    }

    // Check circle capacity
    const currentSubscribers = await Subscription.countDocuments({
      circle: circle._id,
      status: 'active',
    });
    if (currentSubscribers >= circle.maxMembers) {
      throw ApiError.badRequest('This mentorship circle has reached full capacity');
    }

    // Check learner credit balance
    const wallet = await WalletService.getOrCreateWallet(currentUser._id);
    if (wallet.balance < circle.monthlyCredits) {
      throw ApiError.badRequest(
        `Insufficient credits. Subscription costs ${circle.monthlyCredits} credits/month, but you have ${wallet.balance}. Please top up.`
      );
    }

    // Deduct credits from learner wallet
    wallet.balance -= circle.monthlyCredits;
    wallet.spentTotal += circle.monthlyCredits;
    await wallet.save();

    // Deposit directly to mentor wallet
    const mentorWallet = await WalletService.getOrCreateWallet(circle.mentor);
    mentorWallet.balance += circle.monthlyCredits;
    mentorWallet.earnedTotal += circle.monthlyCredits;
    await mentorWallet.save();

    // Create credit transactions
    await CreditTransaction.create({
      wallet: wallet._id,
      user: currentUser._id,
      type: 'session_escrow',
      amount: -circle.monthlyCredits,
      balanceAfter: wallet.balance,
      status: 'completed',
      description: `Monthly Subscription: "${circle.title}"`,
      metadata: { circleId: circle._id },
    });

    await CreditTransaction.create({
      wallet: mentorWallet._id,
      user: circle.mentor,
      type: 'session_payout',
      amount: circle.monthlyCredits,
      balanceAfter: mentorWallet.balance,
      status: 'completed',
      description: `Retainer subscription payout for "${circle.title}"`,
      metadata: { circleId: circle._id, subscriberId: currentUser._id },
    });

    // 30 days period
    const currentPeriodStart = new Date();
    const currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const subscription = await Subscription.create({
      circle: circle._id,
      mentor: circle.mentor,
      learner: currentUser._id,
      monthlyCredits: circle.monthlyCredits,
      status: 'active',
      currentPeriodStart,
      currentPeriodEnd,
      autoRenew: true,
      sessionsUsedThisPeriod: 0,
      maxSessionsPerPeriod: 2,
    });

    const populated = await Subscription.findById(subscription._id)
      .populate('circle')
      .populate('mentor', 'name avatar headline ratingAvg');

    sendSuccess(
      res,
      {
        subscription: populated,
        walletBalance: wallet.balance,
      },
      `Successfully subscribed to ${circle.title}! ${circle.monthlyCredits} credits deducted.`
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Get current learner's subscriptions
 * GET /api/circles/my-subscriptions
 */
export const getMySubscriptions = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const subscriptions = await Subscription.find({ learner: req.user._id })
      .populate('circle')
      .populate('mentor', 'name avatar headline ratingAvg')
      .sort({ createdAt: -1 });

    sendSuccess(res, subscriptions, 'Subscriptions retrieved');
  } catch (err) {
    next(err);
  }
};

/**
 * Get mentor's circle dashboard & recurring revenue
 * GET /api/circles/mentor-dashboard
 */
export const getMentorDashboard = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const circles = await Circle.find({ mentor: req.user._id }).lean();
    const circleIds = circles.map((c) => c._id);

    const activeSubscriptions = await Subscription.find({
      circle: { $in: circleIds },
      status: 'active',
    })
      .populate('learner', 'name email avatar headline')
      .populate('circle', 'title monthlyCredits')
      .sort({ createdAt: -1 });

    const totalSubscribers = activeSubscriptions.length;
    const monthlyRecurringCredits = activeSubscriptions.reduce(
      (sum, s) => sum + s.monthlyCredits,
      0
    );

    sendSuccess(
      res,
      {
        circles,
        activeSubscriptions,
        totalSubscribers,
        monthlyRecurringCredits,
      },
      'Mentor circle dashboard retrieved'
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Cancel recurring subscription
 * POST /api/circles/subscriptions/:id/cancel
 */
export const cancelSubscription = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { id } = req.params;
    const sub = await Subscription.findById(id);

    if (!sub) throw ApiError.notFound('Subscription not found');

    if (
      sub.learner.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      throw ApiError.forbidden('You can only cancel your own subscriptions');
    }

    sub.status = 'cancelled';
    sub.autoRenew = false;
    await sub.save();

    sendSuccess(
      res,
      sub,
      'Subscription cancelled. You will retain access until the end of the current 30-day billing cycle.'
    );
  } catch (err) {
    next(err);
  }
};

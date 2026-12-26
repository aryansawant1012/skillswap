import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import axios from 'axios';
import { User } from '../models/User.js';
import { Wallet } from '../models/Wallet.js';
import { CreditTransaction } from '../models/CreditTransaction.js';
import { Session } from '../models/Session.js';
import { Skill } from '../models/Skill.js';
import { Resource } from '../models/Resource.js';
import { ForumPost } from '../models/ForumPost.js';
import { ForumReply } from '../models/ForumReply.js';
import { Review } from '../models/Review.js';
import { Notification } from '../models/Notification.js';
import { AuthRequest } from '../middleware/auth.js';

export class AdminController {
  /**
   * Aggregates platform-wide telemetry, user ratios, credit velocities, and category breakdowns.
   */
  static async getPlatformAnalytics(req: Request, res: Response, next: NextFunction) {
    try {
      // 1. User metrics
      const [totalUsers, mentorsCount, learnersCount, adminsCount, activeUsers, suspendedUsers] =
        await Promise.all([
          User.countDocuments(),
          User.countDocuments({ role: 'mentor' }),
          User.countDocuments({ role: 'learner' }),
          User.countDocuments({ role: 'admin' }),
          User.countDocuments({ status: 'active' }),
          User.countDocuments({ status: 'suspended' }),
        ]);

      // 2. Wallet metrics
      const walletAgg = await Wallet.aggregate([
        {
          $group: {
            _id: null,
            totalCirculation: { $sum: '$balance' },
            totalEscrow: { $sum: '$pendingEscrow' },
            totalEarned: { $sum: '$earnedTotal' },
            totalSpent: { $sum: '$spentTotal' },
          },
        },
      ]);
      const walletStats = walletAgg[0] || {
        totalCirculation: 0,
        totalEscrow: 0,
        totalEarned: 0,
        totalSpent: 0,
      };

      // 3. Sessions metrics
      const [
        totalSessions,
        scheduledSessions,
        completedSessions,
        cancelledSessions,
        disputedSessions,
      ] = await Promise.all([
        Session.countDocuments(),
        Session.countDocuments({ status: { $in: ['scheduled', 'ongoing', 'accepted'] } }),
        Session.countDocuments({ status: 'completed' }),
        Session.countDocuments({ status: 'cancelled' }),
        Session.countDocuments({ status: 'disputed' }),
      ]);

      // Calculate total completed mentorship hours
      const hoursAgg = await Session.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, totalMinutes: { $sum: '$durationMinutes' } } },
      ]);
      const totalMinutes = hoursAgg[0]?.totalMinutes || 0;
      const totalHoursTaught = Math.round((totalMinutes / 60) * 10) / 10;

      // 4. Skills & Category Distribution
      const categoryDistribution = await Skill.aggregate([
        { $match: { isPublished: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]);

      // 5. Community Content Totals
      const [totalResources, totalDiscussions, totalReplies, totalReviews] = await Promise.all([
        Resource.countDocuments(),
        ForumPost.countDocuments(),
        ForumReply.countDocuments(),
        Review.countDocuments(),
      ]);

      // 6. Recent Platform Activity Log (last 8 transactions)
      const recentTransactions = await CreditTransaction.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('user', 'name email avatar')
        .lean();

      return res.status(200).json({
        success: true,
        data: {
          users: {
            total: totalUsers,
            mentors: mentorsCount,
            learners: learnersCount,
            admins: adminsCount,
            active: activeUsers,
            suspended: suspendedUsers,
          },
          economy: {
            totalInCirculation: walletStats.totalCirculation,
            lockedInEscrow: walletStats.totalEscrow,
            cumulativeTransacted: walletStats.totalEarned,
          },
          sessions: {
            total: totalSessions,
            activeOrScheduled: scheduledSessions,
            completed: completedSessions,
            cancelled: cancelledSessions,
            disputed: disputedSessions,
            totalHoursTaught,
          },
          community: {
            resources: totalResources,
            discussions: totalDiscussions,
            replies: totalReplies,
            reviews: totalReviews,
          },
          categoryDistribution: categoryDistribution.map((c) => ({
            category: c._id || 'General',
            count: c.count,
          })),
          recentActivity: recentTransactions,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Searchable, filterable list of all registered platform users.
   */
  static async getUsersList(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Math.max(1, parseInt(req.query.page as string) || 1);
      const limit = Math.max(1, Math.min(50, parseInt(req.query.limit as string) || 15));
      const search = (req.query.search as string) || '';
      const role = req.query.role as string;
      const status = req.query.status as string;

      const filter: any = {};
      if (search) {
        const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        filter.$or = [
          { name: { $regex: escapedSearch, $options: 'i' } },
          { email: { $regex: escapedSearch, $options: 'i' } },
        ];
      }
      if (role && role !== 'all') {
        filter.role = role;
      }
      if (status && status !== 'all') {
        filter.status = status;
      }

      const total = await User.countDocuments(filter);
      const users = await User.find(filter)
        .select('-password -refreshTokenHash')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean();

      // Attach wallets to users
      const userIds = users.map((u) => u._id);
      const wallets = await Wallet.find({ user: { $in: userIds } }).lean();
      const walletMap = new Map(wallets.map((w) => [w.user.toString(), w]));

      const enrichedUsers = users.map((u) => ({
        ...u,
        wallet: walletMap.get(u._id.toString()) || { balance: 0, pendingEscrow: 0 },
      }));

      return res.status(200).json({
        success: true,
        data: {
          users: enrichedUsers,
          total,
          page,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Toggle user account status (active <-> suspended).
   */
  static async updateUserStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!['active', 'suspended'].includes(status)) {
        return res.status(400).json({ error: 'Status must be active or suspended' });
      }

      const user = await User.findByIdAndUpdate(id, { status }, { new: true }).select(
        '-password -refreshTokenHash'
      );
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      return res.status(200).json({
        success: true,
        message: `User status updated to ${status}`,
        user,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Update user role (learner, mentor, admin).
   */
  static async updateUserRole(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { role } = req.body;

      if (!['learner', 'mentor', 'admin'].includes(role)) {
        return res.status(400).json({ error: 'Role must be learner, mentor, or admin' });
      }

      const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select(
        '-password -refreshTokenHash'
      );
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      return res.status(200).json({
        success: true,
        message: `User role changed to ${role}`,
        user,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Admin grants bonus credits directly to a user's wallet with an audit trail.
   */
  static async grantBonusCredits(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { amount, reason } = req.body;

      const creditAmount = Number(amount);
      if (!creditAmount || creditAmount <= 0) {
        return res.status(400).json({ error: 'Valid positive credit amount required' });
      }

      let wallet = await Wallet.findOne({ user: id });
      if (!wallet) {
        wallet = await Wallet.create({ user: id, balance: 0, pendingEscrow: 0 });
      }

      wallet.balance += creditAmount;
      await wallet.save();

      // Create audit trail transaction
      const transaction = await CreditTransaction.create({
        wallet: wallet._id,
        user: id,
        type: 'admin_adjustment',
        amount: creditAmount,
        balanceAfter: wallet.balance,
        description: reason || 'Administrative Credit Grant',
      });

      // Send notification to recipient
      await Notification.create({
        recipient: id,
        sender: req.user?._id,
        type: 'credit_transfer',
        title: 'Special Credit Grant Received!',
        message: `SkillSwap Administration awarded you ${creditAmount} credits: ${reason || 'Community contribution bonus'}.`,
        link: '/wallet',
      });

      return res.status(200).json({
        success: true,
        message: `Successfully granted ${creditAmount} credits`,
        wallet: {
          balance: wallet.balance,
          pendingEscrow: wallet.pendingEscrow,
        },
        transaction,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * List all sessions requiring administrative dispute resolution.
   */
  static async getDisputes(req: Request, res: Response, next: NextFunction) {
    try {
      const disputes = await Session.find({ status: 'disputed' })
        .populate('mentor', 'name email avatar')
        .populate('learner', 'name email avatar')
        .populate('skill', 'title category hourlyRateCredits')
        .sort({ updatedAt: -1 })
        .lean();

      return res.status(200).json({
        success: true,
        data: disputes,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Arbitrate and settle a disputed session escrow.
   */
  static async resolveDispute(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { sessionId } = req.params;
      const { decision, resolutionNotes } = req.body;

      if (!['refund_learner', 'payout_mentor'].includes(decision)) {
        return res.status(400).json({ error: 'Decision must be refund_learner or payout_mentor' });
      }

      const session = await Session.findById(sessionId);
      if (!session) {
        return res.status(404).json({ error: 'Session not found' });
      }

      const learnerWallet = await Wallet.findOne({ user: session.learner });
      const mentorWallet = await Wallet.findOne({ user: session.mentor });

      if (!learnerWallet || !mentorWallet) {
        return res.status(400).json({ error: 'Participant wallets could not be located' });
      }

      const amount = session.creditAmount;

      if (decision === 'refund_learner') {
        // Escrow refund to learner
        learnerWallet.pendingEscrow = Math.max(0, learnerWallet.pendingEscrow - amount);
        learnerWallet.balance += amount;
        await learnerWallet.save();

        session.status = 'cancelled';
        session.notes = `${session.notes || ''} | [Admin Arbitration]: Refunded to learner. ${resolutionNotes || ''}`;
        await session.save();

        await CreditTransaction.create({
          wallet: learnerWallet._id,
          user: session.learner,
          type: 'session_refund',
          amount,
          balanceAfter: learnerWallet.balance,
          description: `Dispute Resolution Refund: ${session.meetingLink || 'Session'}`,
        });

        await Notification.create({
          recipient: session.learner,
          type: 'session_update',
          title: 'Dispute Resolved in Your Favor',
          message: `Administration refunded ${amount} credits back to your wallet. Note: ${resolutionNotes || 'Arbitration settled.'}`,
          link: '/wallet',
        });
      } else {
        // Payout to mentor
        learnerWallet.pendingEscrow = Math.max(0, learnerWallet.pendingEscrow - amount);
        learnerWallet.spentTotal += amount;
        await learnerWallet.save();

        mentorWallet.balance += amount;
        mentorWallet.earnedTotal += amount;
        await mentorWallet.save();

        session.status = 'completed';
        session.notes = `${session.notes || ''} | [Admin Arbitration]: Paid out to mentor. ${resolutionNotes || ''}`;
        await session.save();

        await CreditTransaction.create({
          wallet: mentorWallet._id,
          user: session.mentor,
          type: 'session_payout',
          amount,
          balanceAfter: mentorWallet.balance,
          description: `Dispute Resolution Payout: ${session.meetingLink || 'Session'}`,
        });

        await Notification.create({
          recipient: session.mentor,
          type: 'session_update',
          title: 'Dispute Settled & Payout Released',
          message: `Administration released ${amount} credits to your wallet. Note: ${resolutionNotes || 'Arbitration settled.'}`,
          link: '/wallet',
        });
      }

      return res.status(200).json({
        success: true,
        message: `Dispute resolved successfully: ${decision}`,
        session,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Get recent content items across the platform for moderation.
   */
  static async getModerationQueue(req: Request, res: Response, next: NextFunction) {
    try {
      const [recentPosts, recentReviews, recentResources] = await Promise.all([
        ForumPost.find()
          .sort({ createdAt: -1 })
          .limit(10)
          .populate('author', 'name email avatar')
          .lean(),
        Review.find()
          .sort({ createdAt: -1 })
          .limit(10)
          .populate('mentor learner', 'name email avatar')
          .lean(),
        Resource.find()
          .sort({ createdAt: -1 })
          .limit(10)
          .populate('uploader', 'name email avatar')
          .lean(),
      ]);

      return res.status(200).json({
        success: true,
        data: {
          posts: recentPosts,
          reviews: recentReviews,
          resources: recentResources,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Administrative deletion of inappropriate content.
   */
  static async deleteContent(req: Request, res: Response, next: NextFunction) {
    try {
      const { contentType, id } = req.body;

      if (contentType === 'post') {
        await ForumPost.findByIdAndDelete(id);
        await ForumReply.deleteMany({ post: id });
      } else if (contentType === 'reply') {
        await ForumReply.findByIdAndDelete(id);
      } else if (contentType === 'resource') {
        await Resource.findByIdAndDelete(id);
      } else if (contentType === 'review') {
        await Review.findByIdAndDelete(id);
      } else {
        return res.status(400).json({ error: 'Invalid contentType' });
      }

      return res.status(200).json({
        success: true,
        message: `${contentType} successfully removed by admin`,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Live diagnostics of MongoDB, Python FastAPI microservice, and Express server.
   */
  static async getSystemHealth(req: Request, res: Response, next: NextFunction) {
    try {
      // 1. Check MongoDB Ping
      let mongoStatus = 'connected';
      let mongoLatencyMs = 0;
      const startMongo = Date.now();
      try {
        if (mongoose.connection.db) {
          await mongoose.connection.db.admin().ping();
          mongoLatencyMs = Date.now() - startMongo;
        }
      } catch {
        mongoStatus = 'degraded';
      }

      // 2. Check Python FastAPI AI Microservice
      let aiStatus = 'offline';
      let aiLatencyMs = 0;
      const aiUrl = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000';
      const startAi = Date.now();
      try {
        const aiRes = await axios.get(`${aiUrl}/health`, { timeout: 3000 });
        if (aiRes.status === 200) {
          aiStatus = 'healthy';
          aiLatencyMs = Date.now() - startAi;
        }
      } catch {
        aiStatus = 'unreachable';
      }

      const mem = process.memoryUsage();

      return res.status(200).json({
        success: true,
        health: {
          gateway: {
            status: 'operational',
            uptimeSeconds: Math.floor(process.uptime()),
            memoryRssMB: Math.round(mem.rss / (1024 * 1024)),
            memoryHeapUsedMB: Math.round(mem.heapUsed / (1024 * 1024)),
            nodeVersion: process.version,
          },
          database: {
            status: mongoStatus,
            latencyMs: mongoLatencyMs,
            dbName: mongoose.connection.name,
          },
          aiMicroservice: {
            status: aiStatus,
            url: aiUrl,
            latencyMs: aiLatencyMs,
          },
        },
      });
    } catch (err) {
      next(err);
    }
  }
}

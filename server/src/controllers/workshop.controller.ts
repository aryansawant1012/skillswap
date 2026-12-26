import { Request, Response, NextFunction } from 'express';
import { Workshop } from '../models/Workshop.js';
import { User } from '../models/User.js';
import { Wallet } from '../models/Wallet.js';
import { CreditTransaction } from '../models/CreditTransaction.js';
import { WalletService } from '../services/wallet.service.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AuthRequest } from '../middleware/auth.js';

/**
 * Get all workshops with optional filtering
 * GET /api/workshops
 */
export const getWorkshops = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { category, status = 'upcoming', search } = req.query;

    const filter: Record<string, unknown> = {};

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: String(search), $options: 'i' } },
        { description: { $regex: String(search), $options: 'i' } },
        { tags: { $in: [new RegExp(String(search), 'i')] } },
      ];
    }

    const workshops = await Workshop.find(filter)
      .populate('mentor', 'name headline avatar ratingAvg hoursTaught')
      .sort({ scheduledDate: 1, startTime: 1 });

    sendSuccess(
      res,
      {
        workshops,
        count: workshops.length,
      },
      'Workshops retrieved successfully'
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Get a specific workshop by ID
 * GET /api/workshops/:id
 */
export const getWorkshopById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const workshop = await Workshop.findById(id)
      .populate('mentor', 'name headline avatar ratingAvg bio hoursTaught')
      .populate('attendees.user', 'name headline avatar');

    if (!workshop) {
      throw ApiError.notFound('Workshop not found');
    }

    sendSuccess(res, { workshop }, 'Workshop details retrieved');
  } catch (err) {
    next(err);
  }
};

/**
 * Create a new group workshop
 * POST /api/workshops
 */
export const createWorkshop = async (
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
      scheduledDate,
      startTime,
      durationMinutes = 90,
      ticketCredits = 15,
      maxAttendees = 10,
      tags = [],
    } = req.body;

    if (!title || !description || !category || !scheduledDate || !startTime) {
      throw ApiError.badRequest('Title, description, category, scheduledDate, and startTime are required');
    }

    const meetingLink = `https://meet.skillswap.com/workshop-${Date.now().toString(36)}`;

    const workshop = await Workshop.create({
      mentor: req.user._id,
      title: title.trim(),
      description: description.trim(),
      category: category.trim(),
      scheduledDate,
      startTime,
      durationMinutes: Number(durationMinutes),
      ticketCredits: Number(ticketCredits),
      maxAttendees: Number(maxAttendees),
      attendees: [],
      status: 'upcoming',
      meetingLink,
      tags: Array.isArray(tags) ? tags : [],
    });

    const populated = await Workshop.findById(workshop._id).populate(
      'mentor',
      'name headline avatar ratingAvg'
    );

    sendSuccess(res, { workshop: populated }, 'Group masterclass workshop created successfully', 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Book a ticket for a group workshop
 * POST /api/workshops/:id/book
 */
export const bookWorkshopTicket = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();
    const currentUser = req.user;

    const { id } = req.params;
    const workshop = await Workshop.findById(id);

    if (!workshop) {
      throw ApiError.notFound('Workshop not found');
    }

    if (workshop.status !== 'upcoming') {
      throw ApiError.badRequest(`Cannot book ticket for a workshop that is ${workshop.status}`);
    }

    if (workshop.mentor.toString() === currentUser._id.toString()) {
      throw ApiError.badRequest('You cannot book a ticket for your own workshop');
    }

    // Check capacity
    if (workshop.attendees.length >= workshop.maxAttendees) {
      throw ApiError.badRequest('This workshop has reached maximum seat capacity');
    }

    // Check if already registered
    const alreadyRegistered = workshop.attendees.some(
      (a) => a.user.toString() === currentUser._id.toString()
    );
    if (alreadyRegistered) {
      throw ApiError.badRequest('You have already reserved a seat in this workshop');
    }

    // Check and deduct credits from learner wallet into escrow
    const wallet = await WalletService.getOrCreateWallet(currentUser._id);
    if (wallet.balance < workshop.ticketCredits) {
      throw ApiError.badRequest(
        `Insufficient credit balance. You need ${workshop.ticketCredits} credits, but have ${wallet.balance}. Please top up.`
      );
    }

    // Deduct available balance and place into escrow
    wallet.balance -= workshop.ticketCredits;
    wallet.pendingEscrow += workshop.ticketCredits;
    await wallet.save();

    // Create escrow transaction record
    await CreditTransaction.create({
      wallet: wallet._id,
      user: req.user._id,
      type: 'session_escrow',
      amount: -workshop.ticketCredits,
      balanceAfter: wallet.balance,
      status: 'completed',
      description: `Workshop seat reservation: "${workshop.title}" on ${workshop.scheduledDate}`,
      metadata: {
        workshopId: workshop._id,
        scheduledDate: workshop.scheduledDate,
      },
    });

    // Add learner to attendees list
    workshop.attendees.push({
      user: req.user._id,
      registeredAt: new Date(),
      creditsDeducted: workshop.ticketCredits,
    });
    await workshop.save();

    const updated = await Workshop.findById(workshop._id)
      .populate('mentor', 'name headline avatar ratingAvg')
      .populate('attendees.user', 'name headline avatar');

    sendSuccess(
      res,
      {
        workshop: updated,
        wallet: {
          balance: wallet.balance,
          pendingEscrow: wallet.pendingEscrow,
        },
      },
      `Successfully reserved seat! ${workshop.ticketCredits} credits placed into secure escrow.`
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Finalize & complete a group workshop
 * POST /api/workshops/:id/complete
 */
export const completeWorkshop = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { id } = req.params;
    const workshop = await Workshop.findById(id);

    if (!workshop) throw ApiError.notFound('Workshop not found');

    if (workshop.mentor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw ApiError.forbidden('Only the workshop mentor or administrator can complete this masterclass');
    }

    if (workshop.status === 'completed') {
      throw ApiError.badRequest('Workshop is already completed');
    }

    const totalAttendees = workshop.attendees.length;
    const totalPooledCredits = totalAttendees * workshop.ticketCredits;

    // 1. Release escrow from each attendee's wallet
    for (const attendee of workshop.attendees) {
      const attendeeWallet = await Wallet.findOne({ user: attendee.user });
      if (attendeeWallet) {
        attendeeWallet.pendingEscrow = Math.max(0, attendeeWallet.pendingEscrow - attendee.creditsDeducted);
        attendeeWallet.spentTotal += attendee.creditsDeducted;
        await attendeeWallet.save();
      }
    }

    // 2. Transfer pooled credits to mentor wallet
    if (totalPooledCredits > 0) {
      const mentorWallet = await WalletService.getOrCreateWallet(workshop.mentor);
      mentorWallet.balance += totalPooledCredits;
      mentorWallet.earnedTotal += totalPooledCredits;
      await mentorWallet.save();

      await CreditTransaction.create({
        wallet: mentorWallet._id,
        user: workshop.mentor,
        type: 'session_payout',
        amount: totalPooledCredits,
        balanceAfter: mentorWallet.balance,
        status: 'completed',
        description: `Pooled workshop revenue for "${workshop.title}" (${totalAttendees} attendees)`,
        metadata: {
          workshopId: workshop._id,
          totalAttendees,
          creditsPerTicket: workshop.ticketCredits,
        },
      });
    }

    // 3. Update mentor stats
    const hoursTaught = (workshop.durationMinutes || 90) / 60;
    await User.findByIdAndUpdate(workshop.mentor, {
      $inc: { hoursTaught, sessionsCompleted: 1 },
    });

    workshop.status = 'completed';
    await workshop.save();

    sendSuccess(
      res,
      {
        workshop,
        totalPooledCredits,
        totalAttendees,
      },
      `Workshop completed successfully! ${totalPooledCredits} credits paid out to mentor.`
    );
  } catch (err) {
    next(err);
  }
};

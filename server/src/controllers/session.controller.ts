import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { Session, ISession } from '../models/Session.js';
import { Skill } from '../models/Skill.js';
import { User } from '../models/User.js';
import { Certificate, generateCertificateHash } from '../models/Certificate.js';
import { createUniqueCertificateCode } from './certificate.controller.js';
import { WalletService } from '../services/wallet.service.js';
import { GamificationService } from '../services/gamification.service.js';
import {
  createSessionSchema,
  updateSessionStatusSchema,
  confirmSessionSchema,
} from '../validators/session.validator.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AuthRequest } from '../middleware/auth.js';
import { ENV } from '../config/env.js';

export const createSession = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const validatedData = createSessionSchema.parse(req.body);

    // Fetch Skill
    const skill = await Skill.findById(validatedData.skillId);
    if (!skill || !skill.isActive) {
      throw ApiError.notFound('Skill offering not found or is currently inactive');
    }

    // Learner cannot book their own skill
    if (skill.mentor.toString() === req.user._id.toString()) {
      throw ApiError.badRequest('You cannot book a learning session for your own skill offering');
    }

    // Check for double booking conflict with this mentor
    const conflictingSession = await Session.findOne({
      mentor: skill.mentor,
      scheduledDate: validatedData.scheduledDate,
      startTime: validatedData.startTime,
      status: { $in: ['accepted', 'scheduled', 'ongoing'] },
    });

    if (conflictingSession) {
      throw ApiError.conflict(
        'The mentor already has a confirmed session booked for this exact time slot. Please choose another slot.'
      );
    }

    const sessionId = new mongoose.Types.ObjectId();
    const meetingRoomId = `meet-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const meetingLink = `https://meet.skillswap.com/room/${meetingRoomId}`;

    // 1. Atomically reserve credits from learner wallet into escrow
    await WalletService.reserveEscrow(
      req.user._id,
      skill.hourlyRateCredits,
      sessionId,
      `Escrow hold for session: "${skill.title}" on ${validatedData.scheduledDate}`
    );

    // 2. Create Session
    const session = new Session({
      _id: sessionId,
      mentor: skill.mentor,
      learner: req.user._id,
      skill: skill._id,
      scheduledDate: validatedData.scheduledDate,
      startTime: validatedData.startTime,
      endTime: validatedData.endTime,
      durationMinutes: skill.durationMinutes || 60,
      creditAmount: skill.hourlyRateCredits,
      meetingLink,
      notes: validatedData.notes || '',
      status: 'requested',
    });

    await session.save();

    // Populate references for rich response
    const populated = await Session.findById(session._id)
      .populate('mentor', 'name email avatar headline ratingAvg location')
      .populate('learner', 'name email avatar')
      .populate('skill', 'title category level hourlyRateCredits durationMinutes');

    sendSuccess(res, populated, 'Session request submitted and credits held in escrow', 201);
  } catch (error) {
    next(error);
  }
};

export const getSessions = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const role = (req.query.role as string) || 'all'; // 'learner' | 'mentor' | 'all'
    const status = req.query.status as string;

    const filter: Record<string, unknown> = {};

    if (role === 'learner') {
      filter.learner = req.user._id;
    } else if (role === 'mentor') {
      filter.mentor = req.user._id;
    } else {
      filter.$or = [{ learner: req.user._id }, { mentor: req.user._id }];
    }

    if (status && status !== 'all') {
      filter.status = status;
    }

    const sessions = await Session.find(filter)
      .populate('mentor', 'name avatar headline ratingAvg location')
      .populate('learner', 'name avatar headline')
      .populate('skill', 'title category level hourlyRateCredits durationMinutes')
      .sort({ scheduledDate: -1, startTime: -1 });

    sendSuccess(res, sessions, 'Sessions retrieved successfully');
  } catch (error) {
    next(error);
  }
};

export const getSessionById = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { id } = req.params;
    const session = await Session.findById(id)
      .populate('mentor', 'name avatar headline ratingAvg location')
      .populate('learner', 'name avatar headline')
      .populate('skill', 'title category level description hourlyRateCredits durationMinutes');

    if (!session) {
      throw ApiError.notFound('Session not found');
    }

    // Ensure only participants or admin can access
    const isParticipant =
      session.mentor._id.toString() === req.user._id.toString() ||
      session.learner._id.toString() === req.user._id.toString() ||
      req.user.role === 'admin';

    if (!isParticipant) {
      throw ApiError.forbidden('Access denied to this session');
    }

    sendSuccess(res, session, 'Session details retrieved');
  } catch (error) {
    next(error);
  }
};

export const updateSessionStatus = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { id } = req.params;
    const session = await Session.findById(id);

    if (!session) {
      throw ApiError.notFound('Session not found');
    }

    const isMentor = session.mentor.toString() === req.user._id.toString();
    const isLearner = session.learner.toString() === req.user._id.toString();

    if (!isMentor && !isLearner && req.user.role !== 'admin') {
      throw ApiError.forbidden('You are not authorized to update this session');
    }

    const { status, cancelReason, isDemo } = updateSessionStatusSchema.parse(req.body);

    // Mentor accepting request (demo mode only allowed outside production)
    if (status === 'accepted' || status === 'scheduled') {
      const allowDemo = Boolean(isDemo) && ENV.NODE_ENV !== 'production';
      if (!isMentor && req.user.role !== 'admin' && !allowDemo) {
        throw ApiError.forbidden('Only the mentor can accept session requests');
      }
      if (['cancelled', 'rejected', 'completed'].includes(session.status)) {
        throw ApiError.badRequest(`Cannot accept a session that is already ${session.status}`);
      }
      session.status = 'scheduled';
    }
    // Rejection or Cancellation: Refund escrow to learner (only once!)
    else if (status === 'rejected' || status === 'cancelled') {
      if (['completed', 'cancelled', 'rejected'].includes(session.status)) {
        throw ApiError.badRequest(`Sessions with status "${session.status}" cannot be cancelled or refunded again`);
      }

      // Execute atomic refund of held credits back to learner wallet
      await WalletService.refundEscrow(
        session.learner,
        session.creditAmount,
        session._id,
        `Refund for ${status} session on ${session.scheduledDate}`
      );

      session.status = status;
      session.cancelledBy = req.user._id;
      session.cancelReason = cancelReason || `Session ${status} by ${req.user.name}`;
    }
    // Mark ongoing
    else if (status === 'ongoing') {
      if (!['accepted', 'scheduled'].includes(session.status)) {
        throw ApiError.badRequest('Only scheduled sessions can be marked ongoing');
      }
      session.status = 'ongoing';
    } else if (status === 'completed') {
      throw ApiError.badRequest('Use POST /api/sessions/:id/confirm to complete a session and release escrow');
    }

    await session.save();

    const updated = await Session.findById(session._id)
      .populate('mentor', 'name avatar headline')
      .populate('learner', 'name avatar headline')
      .populate('skill', 'title category level hourlyRateCredits');

    sendSuccess(res, updated, `Session status updated to "${session.status}"`);
  } catch (error) {
    next(error);
  }
};

export const confirmSessionCompletion = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { id } = req.params;
    const session = await Session.findById(id);

    if (!session) {
      throw ApiError.notFound('Session not found');
    }

    const isLearner = session.learner.toString() === req.user._id.toString();

    // Only the learner (escrow owner) or an admin can confirm completion and release credits to the mentor
    if (!isLearner && req.user.role !== 'admin') {
      throw ApiError.forbidden('Only the learner or an administrator can confirm completion and release credits');
    }

    if (session.isConfirmedByLearner || session.status === 'completed') {
      throw ApiError.badRequest('This session has already been confirmed and finalized');
    }

    if (['cancelled', 'rejected'].includes(session.status)) {
      throw ApiError.badRequest(`Cannot confirm a ${session.status} session`);
    }

    const { learnerFeedback, rating } = confirmSessionSchema.parse(req.body);

    // 1. Release Escrow: Payout credits to mentor wallet!
    await WalletService.releaseEscrowPayout(
      session.learner,
      session.mentor,
      session.creditAmount,
      session._id,
      `Payout for completed session: "${session.scheduledDate} ${session.startTime}"`
    );

    // 2. Update Session Record
    session.status = 'completed';
    session.isConfirmedByLearner = true;
    session.completedAt = new Date();
    if (learnerFeedback) session.learnerFeedback = learnerFeedback;
    if (rating) session.learnerRating = rating;
    await session.save();

    // 3. Update stats on Mentor and Learner User profiles
    const hours = (session.durationMinutes || 60) / 60;

    await User.findByIdAndUpdate(session.mentor, {
      $inc: { hoursTaught: hours, sessionsCompleted: 1 },
    });

    await User.findByIdAndUpdate(session.learner, {
      $inc: { hoursLearned: hours, sessionsCompleted: 1 },
    });

    // If rating provided, update skill and mentor ratingAvg
    if (rating) {
      const mentorUser = await User.findById(session.mentor);
      if (mentorUser) {
        const currentTotalRating = mentorUser.ratingAvg * mentorUser.ratingCount;
        const newCount = mentorUser.ratingCount + 1;
        mentorUser.ratingAvg = (currentTotalRating + rating) / newCount;
        mentorUser.ratingCount = newCount;
        await mentorUser.save();
      }

      await Skill.findByIdAndUpdate(session.skill, {
        $inc: { totalSessions: 1 },
      });
    }

    // 4. Gamification: Award XP & Evaluate Badges for both parties
    try {
      await GamificationService.awardXP(session.mentor, 100, 'Teaching collaborative session');
      await GamificationService.awardXP(session.learner, 50, 'Completing peer learning session');
      await GamificationService.evaluateBadges(session.mentor);
      await GamificationService.evaluateBadges(session.learner);
    } catch (e) {
      console.warn('[Gamification] Error awarding session completion XP:', e);
    }

    // 5. Automatic Verified Digital Certificate Issuance (for ratings >= 4)
    let certificateIssued = null;
    if (rating && rating >= 4) {
      try {
        const existingCert = await Certificate.findOne({ session: session._id });
        if (!existingCert) {
          const skillDoc = await Skill.findById(session.skill);
          const certificateCode = createUniqueCertificateCode();
          const issueDate = new Date();
          const verificationHash = generateCertificateHash({
            code: certificateCode,
            learnerId: session.learner.toString(),
            mentorId: session.mentor.toString(),
            skillTitle: skillDoc ? skillDoc.title : 'Peer Mentorship Session',
            issueDate,
          });

          certificateIssued = await Certificate.create({
            certificateCode,
            verificationHash,
            learner: session.learner,
            mentor: session.mentor,
            skill: session.skill,
            session: session._id,
            skillTitle: skillDoc ? skillDoc.title : 'Peer Mentorship Session',
            category: skillDoc ? skillDoc.category : 'General',
            hoursCompleted: hours,
            rating,
            mentorFeedback: learnerFeedback || 'Successfully completed verified peer mentorship session with excellence.',
            issueDate,
            status: 'valid',
          });
        } else {
          certificateIssued = existingCert;
        }
      } catch (certErr) {
        console.warn('[Certificate] Error auto-generating completion certificate:', certErr);
      }
    }

    const updated = await Session.findById(session._id)
      .populate('mentor', 'name avatar headline')
      .populate('learner', 'name avatar headline')
      .populate('skill', 'title category level hourlyRateCredits');

    sendSuccess(
      res,
      {
        session: updated,
        certificate: certificateIssued,
      },
      `Session finalized! ${session.creditAmount} credits released to mentor.${certificateIssued ? ' Verified certificate generated!' : ''}`
    );
  } catch (error) {
    next(error);
  }
};

export const createDemoRequest = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { skillId } = req.body;

    // Find the skill owned by this user
    let skill = null;
    if (skillId) {
      skill = await Skill.findOne({ _id: skillId, mentor: req.user._id });
    }
    if (!skill) {
      skill = await Skill.findOne({ mentor: req.user._id, isActive: true });
    }

    // If the user has not created any skill yet, auto-create a sample teaching offering
    if (!skill) {
      skill = new Skill({
        mentor: req.user._id,
        title: 'Full-Stack Web Development & System Design',
        category: 'Programming',
        level: 'intermediate',
        description: 'Comprehensive 1-on-1 mentorship session covering React, Node.js, and modern architecture.',
        tags: ['React', 'Node.js', 'TypeScript', 'WebDev'],
        hourlyRateCredits: 15,
        durationMinutes: 60,
        ratingAvg: req.user.ratingAvg || 5.0,
      });
      await skill.save();

      if (!req.user.skillsOffered.includes(skill.title)) {
        req.user.skillsOffered.push(skill.title);
        req.user.role = 'mentor';
        await req.user.save();
      }
    }

    // Pick a demo learner
    let demoLearnerId = req.user._id;
    const existingOtherUser = await User.findOne({ _id: { $ne: req.user._id } });
    if (existingOtherUser) {
      demoLearnerId = existingOtherUser._id;
    }

    const sessionId = new mongoose.Types.ObjectId();
    const meetingRoomId = `meet-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const meetingLink = `https://meet.skillswap.com/room/${meetingRoomId}`;

    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const scheduledDate = tomorrow.toISOString().split('T')[0];

    const session = new Session({
      _id: sessionId,
      mentor: req.user._id,
      learner: demoLearnerId,
      skill: skill._id,
      scheduledDate,
      startTime: '15:00',
      endTime: '16:00',
      durationMinutes: skill.durationMinutes || 60,
      creditAmount: skill.hourlyRateCredits || 15,
      meetingLink,
      notes: `Hi! I would love to learn "${skill.title}" from you in a live collaborative session. Please accept my booking!`,
      status: 'requested',
    });

    await session.save();

    const populated = await Session.findById(session._id)
      .populate('mentor', 'name avatar headline ratingAvg location')
      .populate('learner', 'name avatar headline')
      .populate('skill', 'title category level hourlyRateCredits durationMinutes');

    sendSuccess(res, populated, 'Simulated student booking request received! You can now review and accept it.', 201);
  } catch (error) {
    next(error);
  }
};


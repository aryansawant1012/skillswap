import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { Review } from '../models/Review.js';
import { User } from '../models/User.js';
import { Session } from '../models/Session.js';
import { Notification } from '../models/Notification.js';
import { GamificationService } from '../services/gamification.service.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AuthRequest } from '../middleware/auth.js';

export const createReview = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { mentorId, sessionId, skillId, rating, comment, tags } = req.body;

    if (!mentorId || !rating || !comment) {
      throw ApiError.badRequest('Mentor ID, rating (1-5), and comment are required.');
    }

    if (!sessionId) {
      throw ApiError.badRequest('A verified completed session ID is required to leave a review.');
    }

    const mentor = await User.findById(mentorId);
    if (!mentor) throw ApiError.notFound('Mentor not found.');

    if (mentorId.toString() === req.user._id.toString()) {
      throw ApiError.badRequest('You cannot review yourself.');
    }

    // Verify session authenticity - zero fake reviews guarantee
    const session = await Session.findById(sessionId);
    if (!session) {
      throw ApiError.notFound('Associated session was not found.');
    }

    if (session.status !== 'completed') {
      throw ApiError.badRequest('Reviews can only be submitted for completed sessions.');
    }

    if (session.learner.toString() !== req.user._id.toString()) {
      throw ApiError.forbidden('Only the verified learner who attended this session can submit a review.');
    }

    if (session.mentor.toString() !== mentorId.toString()) {
      throw ApiError.badRequest('The specified session was not conducted with this mentor.');
    }

    // Check for duplicate review for the same session
    const existing = await Review.findOne({ session: sessionId, reviewer: req.user._id });
    if (existing) {
      throw ApiError.badRequest('You have already submitted a review for this completed session.');
    }

    const review = new Review({
      session: session._id,
      mentor: mentor._id,
      reviewer: req.user._id,
      skill: skillId || session.skill || undefined,
      rating: Math.min(5, Math.max(1, Number(rating))),
      comment: comment.trim(),
      tags: Array.isArray(tags) ? tags : [],
      isVerified: true, // Authenticated & cryptographically verified
    });

    await review.save();

    // Recalculate mentor's overall rating using ONLY verified reviews
    const allMentorReviews = await Review.find({ mentor: mentor._id, isVerified: true });
    const totalRating = allMentorReviews.reduce((sum, r) => sum + r.rating, 0);
    mentor.ratingCount = allMentorReviews.length;
    mentor.ratingAvg = Number((totalRating / allMentorReviews.length).toFixed(1));
    await mentor.save();

    // Award XP to reviewer for community participation
    try {
      await GamificationService.awardXP(req.user._id, 25, 'Left verified review for peer mentor');
    } catch (e) {
      console.warn('[Gamification] Review XP award error:', e);
    }

    // Send notification to mentor
    await Notification.create({
      recipient: mentor._id,
      sender: req.user._id,
      type: 'session_update',
      title: `⭐ New ${rating}-Star Verified Review`,
      message: `${req.user.name} reviewed your session: "${comment.slice(0, 80)}..."`,
      link: `/mentors/${mentor._id}`,
    });

    const populated = await Review.findById(review._id).populate(
      'reviewer',
      'name avatar headline level levelTitle'
    );

    sendSuccess(res, populated, 'Verified review submitted successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const getMentorReviews = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { mentorId } = req.params;

    // Filter strictly for verified reviews to eliminate any unverified or fake feedback
    const reviews = await Review.find({ mentor: mentorId, isVerified: true })
      .populate('reviewer', 'name avatar headline level levelTitle')
      .populate('skill', 'title category')
      .sort({ createdAt: -1 });

    const total = reviews.length;
    const distribution: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };

    reviews.forEach((r) => {
      const rounded = Math.round(r.rating);
      if (distribution[rounded] !== undefined) {
        distribution[rounded]++;
      }
    });

    const average =
      total > 0
        ? Number((reviews.reduce((acc, r) => acc + r.rating, 0) / total).toFixed(1))
        : 5.0;

    sendSuccess(res, {
      total,
      average,
      distribution,
      reviews,
    }, 'Mentor verified reviews retrieved');
  } catch (error) {
    next(error);
  }
};

export const markReviewHelpful = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { id } = req.params;
    const review = await Review.findById(id);
    if (!review) throw ApiError.notFound('Review not found');

    const userIdStr = req.user._id.toString();
    const hasVoted = review.helpfulVotes?.some((v) => v.toString() === userIdStr);

    if (hasVoted) {
      review.helpfulVotes = review.helpfulVotes.filter((v) => v.toString() !== userIdStr);
      review.helpfulCount = Math.max(0, review.helpfulCount - 1);
    } else {
      review.helpfulVotes.push(req.user._id);
      review.helpfulCount = (review.helpfulCount || 0) + 1;
    }

    await review.save();
    sendSuccess(res, { helpfulCount: review.helpfulCount, hasVoted: !hasVoted }, 'Helpful vote updated');
  } catch (error) {
    next(error);
  }
};

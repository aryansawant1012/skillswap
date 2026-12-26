import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { Certificate, generateCertificateHash } from '../models/Certificate.js';
import { Session } from '../models/Session.js';
import { User } from '../models/User.js';
import { Skill } from '../models/Skill.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AuthRequest } from '../middleware/auth.js';

// Helper to generate formatted unique human-readable certificate code
export const createUniqueCertificateCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let segment1 = '';
  let segment2 = '';
  for (let i = 0; i < 4; i++) {
    segment1 += chars.charAt(Math.floor(Math.random() * chars.length));
    segment2 += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `SKILL-${new Date().getFullYear()}-${segment1}-${segment2}`;
};

/**
 * Get all certificates earned by the authenticated learner
 * GET /api/certificates/my
 */
export const getMyCertificates = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const certificates = await Certificate.find({ learner: req.user._id })
      .populate('mentor', 'name headline avatar ratingAvg')
      .populate('skill', 'title category level')
      .sort({ createdAt: -1 });

    sendSuccess(res, { certificates, count: certificates.length }, 'Earned certificates retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * Public Certificate Verification
 * GET /api/certificates/verify/:code
 */
export const verifyCertificate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const rawCode = req.params.code;
    if (!rawCode) throw ApiError.badRequest('Certificate code is required');

    const cleanCode = rawCode.trim().toUpperCase();

    const cert = await Certificate.findOne({ certificateCode: cleanCode })
      .populate('learner', 'name email avatar')
      .populate('mentor', 'name headline avatar ratingAvg hoursTaught')
      .populate('skill', 'title category level description');

    if (!cert) {
      throw ApiError.notFound(`Certificate with code "${cleanCode}" was not found or is invalid.`);
    }

    if (cert.status === 'revoked') {
      res.status(410).json({
        success: false,
        message: 'This certificate has been officially revoked by platform administration.',
        data: {
          certificateCode: cert.certificateCode,
          status: 'revoked',
        },
      });
      return;
    }

    // Verify hash integrity
    const computedHash = generateCertificateHash({
      code: cert.certificateCode,
      learnerId: (cert.learner as any)._id.toString(),
      mentorId: (cert.mentor as any)._id.toString(),
      skillTitle: cert.skillTitle,
      issueDate: cert.issueDate,
    });

    const isAuthentic = computedHash === cert.verificationHash;

    sendSuccess(
      res,
      {
        certificate: {
          _id: cert._id,
          certificateCode: cert.certificateCode,
          verificationHash: cert.verificationHash,
          isAuthentic,
          issueDate: cert.issueDate,
          skillTitle: cert.skillTitle,
          category: cert.category,
          hoursCompleted: cert.hoursCompleted,
          rating: cert.rating,
          mentorFeedback: cert.mentorFeedback,
          learner: {
            name: (cert.learner as any)?.name,
            avatar: (cert.learner as any)?.avatar,
          },
          mentor: {
            name: (cert.mentor as any)?.name,
            headline: (cert.mentor as any)?.headline,
            avatar: (cert.mentor as any)?.avatar,
            ratingAvg: (cert.mentor as any)?.ratingAvg,
          },
          verificationUrl: `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify/${cert.certificateCode}`,
        },
      },
      'Certificate verified successfully'
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Issue a Certificate (Direct API invocation or administrative issuance)
 * POST /api/certificates/issue
 */
export const issueCertificate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { learnerId, skillId, sessionId, hoursCompleted, rating, mentorFeedback } = req.body;

    if (!learnerId || !skillId) {
      throw ApiError.badRequest('learnerId and skillId are required');
    }

    const learner = await User.findById(learnerId);
    if (!learner) throw ApiError.notFound('Learner not found');

    const skill = await Skill.findById(skillId);
    if (!skill) throw ApiError.notFound('Skill not found');

    const mentorId = req.user._id;

    // Check if session already produced a certificate
    if (sessionId) {
      const existing = await Certificate.findOne({ session: sessionId });
      if (existing) {
        sendSuccess(res, { certificate: existing, alreadyIssued: true }, 'Certificate already exists for this session');
        return;
      }
    }

    const certificateCode = createUniqueCertificateCode();
    const issueDate = new Date();

    const verificationHash = generateCertificateHash({
      code: certificateCode,
      learnerId: learner._id.toString(),
      mentorId: mentorId.toString(),
      skillTitle: skill.title,
      issueDate,
    });

    const certificate = await Certificate.create({
      certificateCode,
      verificationHash,
      learner: learner._id,
      mentor: mentorId,
      skill: skill._id,
      session: sessionId || undefined,
      skillTitle: skill.title,
      category: skill.category,
      hoursCompleted: hoursCompleted ? Number(hoursCompleted) : 1,
      rating: rating ? Number(rating) : 5,
      mentorFeedback: mentorFeedback || 'Demonstrated outstanding dedication and skill mastery.',
      issueDate,
      status: 'valid',
    });

    sendSuccess(res, { certificate }, 'Certificate issued successfully', 201);
  } catch (err) {
    next(err);
  }
};

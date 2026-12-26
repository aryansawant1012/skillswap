import { Request, Response, NextFunction } from 'express';
import { User, IUser } from '../models/User.js';
import { Wallet } from '../models/Wallet.js';
import { updateProfileSchema } from '../validators/auth.validator.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AuthRequest } from '../middleware/auth.js';

export const getPublicProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user || user.status === 'suspended') {
      throw ApiError.notFound('User profile not found');
    }

    sendSuccess(
      res,
      {
        _id: user._id,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        headline: user.headline,
        bio: user.bio,
        location: user.location,
        languages: user.languages,
        skillsOffered: user.skillsOffered,
        skillsWanted: user.skillsWanted,
        education: user.education,
        experience: user.experience,
        portfolioUrl: user.portfolioUrl,
        githubUrl: user.githubUrl,
        linkedinUrl: user.linkedinUrl,
        ratingAvg: user.ratingAvg,
        ratingCount: user.ratingCount,
        hoursTaught: user.hoursTaught,
        hoursLearned: user.hoursLearned,
        sessionsCompleted: user.sessionsCompleted,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
      },
      'User profile retrieved'
    );
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized();
    }

    const validatedData = updateProfileSchema.parse(req.body);

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: validatedData },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      throw ApiError.notFound('User not found');
    }

    sendSuccess(res, updatedUser, 'Profile updated successfully');
  } catch (error) {
    next(error);
  }
};

export const getMentors = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 12));
    const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
    const skill = typeof req.query.skill === 'string' ? req.query.skill.trim().slice(0, 100) : '';

    const escapeRegex = (val: string) => val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    const filter: Record<string, unknown> = {
      role: { $in: ['mentor', 'admin'] },
      status: 'active',
    };

    if (search) {
      const safeSearch = escapeRegex(search);
      filter.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { headline: { $regex: safeSearch, $options: 'i' } },
        { skillsOffered: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    if (skill) {
      filter.skillsOffered = { $regex: escapeRegex(skill), $options: 'i' };
    }

    const total = await User.countDocuments(filter);
    const mentors = await User.find(filter)
      .select('-password -refreshTokenHash')
      .sort({ ratingAvg: -1, sessionsCompleted: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    sendSuccess(
      res,
      mentors,
      'Mentors retrieved',
      200,
      {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      }
    );
  } catch (error) {
    next(error);
  }
};

import { Request, Response, NextFunction } from 'express';
import { Skill, ISkill, SKILL_CATEGORIES } from '../models/Skill.js';
import { User } from '../models/User.js';
import { GamificationService } from '../services/gamification.service.js';
import { createSkillSchema, updateSkillSchema } from '../validators/skill.validator.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AuthRequest } from '../middleware/auth.js';

export const getSkills = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 12));
    const search = (req.query.search as string) || '';
    const category = (req.query.category as string) || '';
    const level = (req.query.level as string) || '';
    const minCredits = parseInt(req.query.minCredits as string, 10);
    const maxCredits = parseInt(req.query.maxCredits as string, 10);
    const sortBy = (req.query.sortBy as string) || 'rating';

    const filter: Record<string, unknown> = { isActive: true };

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (level && level !== 'All') {
      filter.level = level;
    }

    if (!isNaN(minCredits) || !isNaN(maxCredits)) {
      filter.hourlyRateCredits = {};
      if (!isNaN(minCredits)) {
        (filter.hourlyRateCredits as Record<string, number>).$gte = minCredits;
      }
      if (!isNaN(maxCredits)) {
        (filter.hourlyRateCredits as Record<string, number>).$lte = maxCredits;
      }
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    // Determine sort
    let sortObj: Record<string, 1 | -1> = { ratingAvg: -1, totalSessions: -1 };
    if (sortBy === 'popularity') {
      sortObj = { totalSessions: -1, ratingAvg: -1 };
    } else if (sortBy === 'credits_asc') {
      sortObj = { hourlyRateCredits: 1 };
    } else if (sortBy === 'credits_desc') {
      sortObj = { hourlyRateCredits: -1 };
    } else if (sortBy === 'newest') {
      sortObj = { createdAt: -1 };
    }

    const total = await Skill.countDocuments(filter);
    const skills = await Skill.find(filter)
      .populate('mentor', 'name avatar ratingAvg ratingCount headline location')
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(limit);

    sendSuccess(res, skills, 'Skills retrieved successfully', 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

export const getSkillById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const skill = await Skill.findById(id).populate(
      'mentor',
      'name email avatar headline bio ratingAvg ratingCount hoursTaught sessionsCompleted location languages'
    );

    if (!skill || !skill.isActive) {
      throw ApiError.notFound('Skill offering not found or inactive');
    }

    sendSuccess(res, skill, 'Skill details fetched');
  } catch (error) {
    next(error);
  }
};

export const createSkill = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized();
    }

    const validatedData = createSkillSchema.parse(req.body);

    const skill = new Skill({
      mentor: req.user._id,
      title: validatedData.title,
      category: validatedData.category,
      level: validatedData.level,
      description: validatedData.description,
      tags: validatedData.tags,
      hourlyRateCredits: validatedData.hourlyRateCredits,
      durationMinutes: validatedData.durationMinutes,
      ratingAvg: req.user.ratingAvg || 5.0,
      ratingCount: 0,
    });

    await skill.save();

    // Ensure skill is registered in mentor's skillsOffered
    if (!req.user.skillsOffered.includes(skill.title)) {
      req.user.skillsOffered.push(skill.title);
      // Automatically empower user with mentor role capabilities if they were a learner
      if (req.user.role === 'learner') {
        req.user.role = 'mentor';
      }
      await req.user.save();
    }

    // Gamification: Award 50 XP for listing a skill and evaluate badges
    try {
      await GamificationService.awardXP(req.user._id, 50, 'Listed a new skill module');
      await GamificationService.evaluateBadges(req.user._id);
    } catch (e) {
      console.warn('[Gamification] Error awarding skill creation XP:', e);
    }

    sendSuccess(res, skill, 'Skill created successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const updateSkill = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized();
    }

    const { id } = req.params;
    const skill = await Skill.findById(id);

    if (!skill) {
      throw ApiError.notFound('Skill not found');
    }

    // Check ownership or admin
    if (skill.mentor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw ApiError.forbidden('You can only edit your own skills');
    }

    const validatedData = updateSkillSchema.parse(req.body);
    Object.assign(skill, validatedData);
    await skill.save();

    sendSuccess(res, skill, 'Skill updated successfully');
  } catch (error) {
    next(error);
  }
};

export const deleteSkill = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized();
    }

    const { id } = req.params;
    const skill = await Skill.findById(id);

    if (!skill) {
      throw ApiError.notFound('Skill not found');
    }

    if (skill.mentor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw ApiError.forbidden('You can only delete your own skills');
    }

    skill.isActive = false;
    await skill.save();

    sendSuccess(res, null, 'Skill deactivated successfully');
  } catch (error) {
    next(error);
  }
};

export const getMySkills = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw ApiError.unauthorized();
    }

    const skills = await Skill.find({ mentor: req.user._id, isActive: true }).sort({
      createdAt: -1,
    });

    sendSuccess(res, skills, 'Mentor skills fetched');
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Count active skills per category
    const categoryCounts = await Skill.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    const countMap = new Map<string, number>();
    categoryCounts.forEach((c) => countMap.set(c._id, c.count));

    const result = SKILL_CATEGORIES.map((cat) => ({
      name: cat,
      skillCount: countMap.get(cat) || 0,
    }));

    sendSuccess(res, result, 'Skill categories fetched');
  } catch (error) {
    next(error);
  }
};

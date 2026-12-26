import { Request, Response, NextFunction } from 'express';
import { Resource } from '../models/Resource.js';
import { GamificationService } from '../services/gamification.service.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AuthRequest } from '../middleware/auth.js';

export const getResources = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 12));
    const search = (req.query.search as string) || '';
    const category = (req.query.category as string) || '';
    const resourceType = (req.query.type as string) || '';
    const sortBy = (req.query.sortBy as string) || 'popular';

    const filter: Record<string, any> = {};

    if (category && category !== 'all') {
      filter.category = category;
    }
    if (resourceType && resourceType !== 'all') {
      filter.resourceType = resourceType;
    }
    if (search) {
      filter.$text = { $search: search };
    }

    let sortOption: Record<string, 1 | -1> = { upvoteCount: -1, createdAt: -1 };
    if (sortBy === 'newest') {
      sortOption = { createdAt: -1 };
    } else if (sortBy === 'downloads') {
      sortOption = { downloads: -1 };
    }

    const total = await Resource.countDocuments(filter);
    const resources = await Resource.find(filter)
      .populate('uploader', 'name avatar headline level levelTitle')
      .populate('skill', 'title category')
      .sort(sortOption)
      .skip((page - 1) * limit)
      .limit(limit);

    sendSuccess(res, resources, 'Resources retrieved successfully', 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

export const createResource = async (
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
      resourceType,
      fileUrl,
      externalUrl,
      tags,
      skillId,
    } = req.body;

    if (!title || !description) {
      throw ApiError.badRequest('Title and description are required');
    }

    const resource = new Resource({
      uploader: req.user._id,
      skill: skillId || undefined,
      title: title.trim(),
      description: description.trim(),
      category: category || 'programming',
      resourceType: resourceType || 'document',
      fileUrl: fileUrl || '',
      externalUrl: externalUrl || '',
      tags: Array.isArray(tags) ? tags : [],
    });

    await resource.save();

    // Award XP for contributing an open learning resource
    try {
      await GamificationService.awardXP(req.user._id, 50, 'Shared a community learning resource');
      await GamificationService.evaluateBadges(req.user._id);
    } catch (e) {
      console.warn('[Gamification] Resource share XP award error:', e);
    }

    const populated = await Resource.findById(resource._id).populate(
      'uploader',
      'name avatar headline level levelTitle'
    );

    sendSuccess(res, populated, 'Resource shared successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const toggleUpvoteResource = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { id } = req.params;
    const resource = await Resource.findById(id);
    if (!resource) throw ApiError.notFound('Resource not found');

    const userIdStr = req.user._id.toString();
    const hasUpvoted = resource.upvotes?.some((uid) => uid.toString() === userIdStr);

    if (hasUpvoted) {
      resource.upvotes = resource.upvotes.filter((uid) => uid.toString() !== userIdStr);
      resource.upvoteCount = Math.max(0, resource.upvoteCount - 1);
    } else {
      resource.upvotes.push(req.user._id);
      resource.upvoteCount = (resource.upvoteCount || 0) + 1;
    }

    await resource.save();
    sendSuccess(res, { upvoteCount: resource.upvoteCount, hasUpvoted: !hasUpvoted }, 'Upvote updated');
  } catch (error) {
    next(error);
  }
};

export const recordDownload = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const resource = await Resource.findByIdAndUpdate(
      id,
      { $inc: { downloads: 1 } },
      { new: true }
    );
    if (!resource) throw ApiError.notFound('Resource not found');
    sendSuccess(res, { downloads: resource.downloads }, 'Download recorded');
  } catch (error) {
    next(error);
  }
};

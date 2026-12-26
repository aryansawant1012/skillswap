import { Request, Response, NextFunction } from 'express';
import { ForumPost } from '../models/ForumPost.js';
import { ForumReply } from '../models/ForumReply.js';
import { Notification } from '../models/Notification.js';
import { GamificationService } from '../services/gamification.service.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AuthRequest } from '../middleware/auth.js';

export const getForumPosts = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 15));
    const search = (req.query.search as string) || '';
    const category = (req.query.category as string) || '';
    const sortBy = (req.query.sortBy as string) || 'popular';

    const filter: Record<string, any> = {};

    if (category && category !== 'all') {
      filter.category = category;
    }
    if (search) {
      filter.$text = { $search: search };
    }

    let sortObj: Record<string, 1 | -1> = { upvoteCount: -1, createdAt: -1 };
    if (sortBy === 'newest') {
      sortObj = { createdAt: -1 };
    } else if (sortBy === 'unanswered') {
      filter.repliesCount = 0;
      sortObj = { createdAt: -1 };
    }

    const total = await ForumPost.countDocuments(filter);
    const posts = await ForumPost.find(filter)
      .populate('author', 'name avatar headline level levelTitle role')
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(limit);

    sendSuccess(res, posts, 'Forum posts retrieved', 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

export const getForumPostById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const post = await ForumPost.findByIdAndUpdate(
      id,
      { $inc: { views: 1 } },
      { new: true }
    ).populate('author', 'name avatar headline level levelTitle role');

    if (!post) throw ApiError.notFound('Discussion post not found');

    const replies = await ForumReply.find({ post: id })
      .populate('author', 'name avatar headline level levelTitle role')
      .sort({ isAcceptedAnswer: -1, upvoteCount: -1, createdAt: 1 });

    sendSuccess(res, { post, replies }, 'Post details fetched');
  } catch (error) {
    next(error);
  }
};

export const createForumPost = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { title, content, category, tags } = req.body;

    if (!title || !content) {
      throw ApiError.badRequest('Title and content are required');
    }

    const post = new ForumPost({
      author: req.user._id,
      title: title.trim(),
      content: content.trim(),
      category: category || 'general',
      tags: Array.isArray(tags) ? tags : [],
    });

    await post.save();

    // Award XP for creating a valuable discussion thread
    try {
      await GamificationService.awardXP(req.user._id, 30, 'Created a community discussion');
      await GamificationService.evaluateBadges(req.user._id);
    } catch (e) {
      console.warn('[Gamification] Forum post XP error:', e);
    }

    const populated = await ForumPost.findById(post._id).populate(
      'author',
      'name avatar headline level levelTitle role'
    );

    sendSuccess(res, populated, 'Discussion posted successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const createReply = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { id } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      throw ApiError.badRequest('Reply content is required');
    }

    const post = await ForumPost.findById(id);
    if (!post) throw ApiError.notFound('Discussion post not found');

    const reply = new ForumReply({
      post: post._id,
      author: req.user._id,
      content: content.trim(),
    });

    await reply.save();

    // Increment replies counter on post
    post.repliesCount = (post.repliesCount || 0) + 1;
    await post.save();

    // Award XP to reply author for contributing answers
    try {
      await GamificationService.awardXP(req.user._id, 20, 'Answered a peer discussion');
    } catch (e) {
      console.warn('[Gamification] Reply XP award error:', e);
    }

    // Send in-app notification to thread author (if not self)
    if (post.author.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: post.author,
        sender: req.user._id,
        type: 'new_message',
        title: 'New Reply on Discussion',
        message: `${req.user.name} replied to your topic: "${post.title.slice(0, 60)}..."`,
        link: '/community',
      });
    }

    const populated = await ForumReply.findById(reply._id).populate(
      'author',
      'name avatar headline level levelTitle role'
    );

    sendSuccess(res, populated, 'Reply posted successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const toggleUpvotePost = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { id } = req.params;
    const post = await ForumPost.findById(id);
    if (!post) throw ApiError.notFound('Discussion post not found');

    const userIdStr = req.user._id.toString();
    const hasUpvoted = post.upvotes?.some((uid) => uid.toString() === userIdStr);

    if (hasUpvoted) {
      post.upvotes = post.upvotes.filter((uid) => uid.toString() !== userIdStr);
      post.upvoteCount = Math.max(0, post.upvoteCount - 1);
    } else {
      post.upvotes.push(req.user._id);
      post.upvoteCount = (post.upvoteCount || 0) + 1;
    }

    await post.save();
    sendSuccess(res, { upvoteCount: post.upvoteCount, hasUpvoted: !hasUpvoted }, 'Post upvote updated');
  } catch (error) {
    next(error);
  }
};

export const acceptAnswer = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { replyId } = req.params;
    const reply = await ForumReply.findById(replyId);
    if (!reply) throw ApiError.notFound('Reply not found');

    const post = await ForumPost.findById(reply.post);
    if (!post) throw ApiError.notFound('Parent discussion post not found');

    // Only post author can mark an answer as accepted
    if (post.author.toString() !== req.user._id.toString()) {
      throw ApiError.forbidden('Only the original author can mark an accepted solution');
    }

    // Reset any previously accepted answers for this post
    await ForumReply.updateMany(
      { post: post._id, isAcceptedAnswer: true },
      { $set: { isAcceptedAnswer: false } }
    );

    reply.isAcceptedAnswer = true;
    await reply.save();

    post.isResolved = true;
    post.resolvedReply = reply._id;
    await post.save();

    // Award +100 XP to the hero who provided the accepted solution!
    try {
      await GamificationService.awardXP(reply.author, 100, 'Provided accepted solution on forum');
      await GamificationService.evaluateBadges(reply.author);
    } catch (e) {
      console.warn('[Gamification] Accepted answer XP error:', e);
    }

    // Notify the solver
    await Notification.create({
      recipient: reply.author,
      sender: req.user._id,
      type: 'achievement_unlocked',
      title: '🌟 Solution Accepted! (+100 XP)',
      message: `${req.user.name} marked your answer as the accepted solution on "${post.title}".`,
      link: '/community',
    });

    sendSuccess(res, { isAcceptedAnswer: true, isResolved: true }, 'Solution marked as accepted');
  } catch (error) {
    next(error);
  }
};

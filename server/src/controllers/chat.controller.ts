import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { Conversation, IConversation } from '../models/Conversation.js';
import { Message, IMessage } from '../models/Message.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/apiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { AuthRequest } from '../middleware/auth.js';

export const getConversations = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const conversations = await Conversation.find({
      participants: req.user._id,
    })
      .populate('participants', 'name avatar headline ratingAvg location')
      .sort({ lastMessageAt: -1 });

    const formatted = conversations.map((c) => {
      const otherParticipant = c.participants.find(
        (p: any) => p._id.toString() !== req.user!._id.toString()
      );
      const unreadCount = c.unreadCounts?.get(req.user!._id.toString()) || 0;

      return {
        _id: c._id,
        participant: otherParticipant,
        lastMessage: c.lastMessage,
        lastMessageAt: c.lastMessageAt,
        unreadCount,
      };
    });

    sendSuccess(res, formatted, 'Conversations fetched');
  } catch (error) {
    next(error);
  }
};

export const getOrCreateConversation = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { recipientId } = req.body;
    if (!recipientId) throw ApiError.badRequest('Recipient ID is required');

    if (recipientId.toString() === req.user._id.toString()) {
      throw ApiError.badRequest('Cannot start a conversation with yourself');
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) throw ApiError.notFound('Recipient user not found');

    // Check if conversation already exists between these 2 users
    let conversation = await Conversation.findOne({
      participants: { $all: [req.user._id, recipient._id] },
    }).populate('participants', 'name avatar headline ratingAvg location');

    if (!conversation) {
      conversation = new Conversation({
        participants: [req.user._id, recipient._id],
        lastMessage: 'Conversation started',
        lastMessageAt: new Date(),
        unreadCounts: new Map(),
      });
      await conversation.save();

      conversation = await Conversation.findById(conversation._id).populate(
        'participants',
        'name avatar headline ratingAvg location'
      );
    }

    const otherParticipant = conversation!.participants.find(
      (p: any) => p._id.toString() !== req.user!._id.toString()
    );

    sendSuccess(
      res,
      {
        _id: conversation!._id,
        participant: otherParticipant,
        lastMessage: conversation!.lastMessage,
        lastMessageAt: conversation!.lastMessageAt,
        unreadCount: 0,
      },
      'Conversation ready'
    );
  } catch (error) {
    next(error);
  }
};

export const getMessages = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { conversationId } = req.params;
    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string, 10) || 50));

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) throw ApiError.notFound('Conversation not found');

    const isMember = conversation.participants.some(
      (p) => p.toString() === req.user!._id.toString()
    );
    if (!isMember) throw ApiError.forbidden('Access denied');

    // Clear unread count for current user
    if (conversation.unreadCounts?.has(req.user._id.toString())) {
      conversation.unreadCounts.set(req.user._id.toString(), 0);
      await conversation.save();
    }

    const messages = await Message.find({ conversation: conversationId })
      .populate('sender', 'name avatar')
      .sort({ createdAt: 1 })
      .skip((page - 1) * limit)
      .limit(limit);

    sendSuccess(res, messages, 'Messages retrieved');
  } catch (error) {
    next(error);
  }
};

export const sendMessage = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { conversationId, text, attachmentUrl, attachmentType } = req.body;

    if (!conversationId) throw ApiError.badRequest('Conversation ID is required');
    if (!text && !attachmentUrl) {
      throw ApiError.badRequest('Message text or attachment is required');
    }

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) throw ApiError.notFound('Conversation not found');

    const isMember = conversation.participants.some(
      (p) => p.toString() === req.user!._id.toString()
    );
    if (!isMember) throw ApiError.forbidden('You are not a participant in this conversation');

    const recipientId = conversation.participants.find(
      (p) => p.toString() !== req.user!._id.toString()
    );

    const message = new Message({
      conversation: conversation._id,
      sender: req.user._id,
      text: text || '',
      attachmentUrl: attachmentUrl || '',
      attachmentType: attachmentType || 'none',
      readBy: [req.user._id],
    });
    await message.save();

    // Update conversation last message & unread count for recipient
    conversation.lastMessage = text || 'Sent an attachment';
    conversation.lastMessageAt = new Date();

    if (recipientId) {
      const recipientKey = recipientId.toString();
      const currentUnread = conversation.unreadCounts.get(recipientKey) || 0;
      conversation.unreadCounts.set(recipientKey, currentUnread + 1);
    }
    await conversation.save();

    const populated = await Message.findById(message._id).populate('sender', 'name avatar');

    // Emit real-time Socket.IO event if io is mounted
    const io = req.app.get('io');
    if (io) {
      io.to(conversationId).emit('new_message', populated);
      if (recipientId) {
        io.to(recipientId.toString()).emit('message_notification', {
          conversationId,
          senderName: req.user.name,
          text: message.text,
        });
      }
    }

    sendSuccess(res, populated, 'Message sent successfully', 201);
  } catch (error) {
    next(error);
  }
};

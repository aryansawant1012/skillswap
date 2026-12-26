import mongoose, { Document, Schema, Model } from 'mongoose';

export type ForumCategory = 'general' | 'programming' | 'ai-ml' | 'career' | 'collaboration';

export interface IForumPost extends Document {
  _id: mongoose.Types.ObjectId;
  author: mongoose.Types.ObjectId;
  title: string;
  content: string;
  category: ForumCategory;
  tags: string[];
  upvotes: mongoose.Types.ObjectId[];
  upvoteCount: number;
  views: number;
  repliesCount: number;
  isResolved: boolean;
  resolvedReply?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ForumPostSchema = new Schema<IForumPost>(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['general', 'programming', 'ai-ml', 'career', 'collaboration'],
      default: 'general',
      index: true,
    },
    tags: {
      type: [String],
      default: [],
    },
    upvotes: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    upvoteCount: {
      type: Number,
      default: 0,
      index: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    repliesCount: {
      type: Number,
      default: 0,
    },
    isResolved: {
      type: Boolean,
      default: false,
    },
    resolvedReply: {
      type: Schema.Types.ObjectId,
      ref: 'ForumReply',
    },
  },
  {
    timestamps: true,
  }
);

ForumPostSchema.index({ title: 'text', content: 'text', tags: 'text' });

export const ForumPost: Model<IForumPost> = mongoose.model<IForumPost>('ForumPost', ForumPostSchema);

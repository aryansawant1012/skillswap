import mongoose, { Document, Schema, Model } from 'mongoose';
import { IBadge } from './Badge.js';

export interface IUserBadge extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  badge: mongoose.Types.ObjectId | IBadge;
  unlockedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserBadgeSchema = new Schema<IUserBadge>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    badge: {
      type: Schema.Types.ObjectId,
      ref: 'Badge',
      required: true,
      index: true,
    },
    unlockedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Compound unique index: a user can unlock a specific badge only once
UserBadgeSchema.index({ user: 1, badge: 1 }, { unique: true });

export const UserBadge: Model<IUserBadge> = mongoose.model<IUserBadge>('UserBadge', UserBadgeSchema);

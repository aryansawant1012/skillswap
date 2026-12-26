import mongoose, { Document, Schema, Model } from 'mongoose';

export type BadgeCategory = 'learning' | 'mentorship' | 'community' | 'milestone';

export interface IBadge extends Document {
  _id: mongoose.Types.ObjectId;
  slug: string;
  title: string;
  description: string;
  icon: string;
  category: BadgeCategory;
  xpReward: number;
  criteria: {
    type: string;
    target: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const BadgeSchema = new Schema<IBadge>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    icon: {
      type: String,
      required: true,
      default: 'Award',
    },
    category: {
      type: String,
      enum: ['learning', 'mentorship', 'community', 'milestone'],
      default: 'milestone',
      index: true,
    },
    xpReward: {
      type: Number,
      default: 50,
      min: 0,
    },
    criteria: {
      type: {
        type: String,
        required: true,
      },
      target: {
        type: Number,
        required: true,
        default: 1,
      },
    },
  },
  {
    timestamps: true,
  }
);

export const Badge: Model<IBadge> = mongoose.model<IBadge>('Badge', BadgeSchema);

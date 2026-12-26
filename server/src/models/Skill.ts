import mongoose, { Document, Schema, Model } from 'mongoose';

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export const SKILL_CATEGORIES = [
  'Programming',
  'Web Development',
  'Mobile Development',
  'AI/ML',
  'Data Science',
  'Cyber Security',
  'Design',
  'Marketing',
  'Business',
  'Languages',
  'Photography',
  'Music',
  'Other',
] as const;

export type SkillCategoryType = (typeof SKILL_CATEGORIES)[number];

export interface ISkill extends Document {
  _id: mongoose.Types.ObjectId;
  mentor: mongoose.Types.ObjectId;
  title: string;
  category: SkillCategoryType;
  level: SkillLevel;
  description: string;
  tags: string[];
  hourlyRateCredits: number;
  durationMinutes: number;
  isVerified: boolean;
  isActive: boolean;
  totalSessions: number;
  ratingAvg: number;
  ratingCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const SkillSchema = new Schema<ISkill>(
  {
    mentor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Skill title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    category: {
      type: String,
      enum: SKILL_CATEGORIES,
      required: [true, 'Category is required'],
      index: true,
    },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced', 'expert'],
      default: 'intermediate',
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    hourlyRateCredits: {
      type: Number,
      required: true,
      default: 10,
      min: [5, 'Rate must be at least 5 credits'],
      max: [100, 'Rate cannot exceed 100 credits'],
    },
    durationMinutes: {
      type: Number,
      default: 60,
      enum: [30, 45, 60, 90, 120],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    totalSessions: {
      type: Number,
      default: 0,
    },
    ratingAvg: {
      type: Number,
      default: 5.0,
      min: 1.0,
      max: 5.0,
    },
    ratingCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Full text search index
SkillSchema.index(
  { title: 'text', description: 'text', tags: 'text' },
  { weights: { title: 10, tags: 5, description: 1 } }
);

// Compound index for category and level filtering
SkillSchema.index({ category: 1, level: 1, ratingAvg: -1 });

export const Skill: Model<ISkill> = mongoose.model<ISkill>('Skill', SkillSchema);

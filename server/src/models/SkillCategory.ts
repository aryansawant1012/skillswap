import mongoose, { Document, Schema, Model } from 'mongoose';

export interface ISkillCategory extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  icon: string;
  description: string;
  skillCount: number;
}

const SkillCategorySchema = new Schema<ISkillCategory>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    icon: {
      type: String,
      default: 'Sparkles',
    },
    description: {
      type: String,
      default: '',
    },
    skillCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const SkillCategory: Model<ISkillCategory> =
  mongoose.model<ISkillCategory>('SkillCategory', SkillCategorySchema);

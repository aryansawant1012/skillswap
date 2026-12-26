import mongoose, { Document, Schema, Model } from 'mongoose';

export type ResourceType = 'document' | 'cheatsheet' | 'code' | 'link' | 'video';
export type ResourceCategory = 'programming' | 'ai-ml' | 'design' | 'career' | 'notes' | 'other';

export interface IResource extends Document {
  _id: mongoose.Types.ObjectId;
  uploader: mongoose.Types.ObjectId;
  skill?: mongoose.Types.ObjectId;
  title: string;
  description: string;
  category: ResourceCategory;
  resourceType: ResourceType;
  fileUrl?: string;
  externalUrl?: string;
  tags: string[];
  downloads: number;
  upvotes: mongoose.Types.ObjectId[];
  upvoteCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const ResourceSchema = new Schema<IResource>(
  {
    uploader: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    skill: {
      type: Schema.Types.ObjectId,
      ref: 'Skill',
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    category: {
      type: String,
      enum: ['programming', 'ai-ml', 'design', 'career', 'notes', 'other'],
      default: 'programming',
      index: true,
    },
    resourceType: {
      type: String,
      enum: ['document', 'cheatsheet', 'code', 'link', 'video'],
      default: 'document',
      index: true,
    },
    fileUrl: {
      type: String,
      default: '',
    },
    externalUrl: {
      type: String,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    downloads: {
      type: Number,
      default: 0,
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
  },
  {
    timestamps: true,
  }
);

ResourceSchema.index({ title: 'text', description: 'text', tags: 'text' });

export const Resource: Model<IResource> = mongoose.model<IResource>('Resource', ResourceSchema);

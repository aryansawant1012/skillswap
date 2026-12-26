import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ICircle extends Document {
  mentor: Types.ObjectId;
  title: string;
  description: string;
  category: string;
  monthlyCredits: number;
  maxMembers: number;
  perks: string[];
  status: 'active' | 'paused';
  createdAt: Date;
  updatedAt: Date;
}

const circleSchema = new Schema<ICircle>(
  {
    mentor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    monthlyCredits: {
      type: Number,
      required: true,
      min: 10,
      max: 500,
      default: 35,
    },
    maxMembers: {
      type: Number,
      required: true,
      min: 1,
      max: 50,
      default: 10,
    },
    perks: {
      type: [String],
      default: [
        '2 Dedicated 1:1 Deep-Dive Sessions / Month',
        'Asynchronous Code Review with 48h SLA',
        'Exclusive Circle Chat Channel',
        'Priority Session Scheduling',
      ],
    },
    status: {
      type: String,
      enum: ['active', 'paused'],
      default: 'active',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Circle = mongoose.model<ICircle>('Circle', circleSchema);

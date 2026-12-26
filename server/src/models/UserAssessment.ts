import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IUserAssessment extends Document {
  user: Types.ObjectId;
  assessment: Types.ObjectId;
  submittedCode: string;
  passedTests: number;
  totalTests: number;
  scorePercent: number;
  isPassed: boolean;
  xpAwarded: number;
  completedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userAssessmentSchema = new Schema<IUserAssessment>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    assessment: {
      type: Schema.Types.ObjectId,
      ref: 'Assessment',
      required: true,
      index: true,
    },
    submittedCode: {
      type: String,
      required: true,
    },
    passedTests: {
      type: Number,
      required: true,
      default: 0,
    },
    totalTests: {
      type: Number,
      required: true,
      default: 0,
    },
    scorePercent: {
      type: Number,
      required: true,
      default: 0,
    },
    isPassed: {
      type: Boolean,
      required: true,
      default: false,
      index: true,
    },
    xpAwarded: {
      type: Number,
      default: 0,
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

userAssessmentSchema.index({ user: 1, assessment: 1 });

export const UserAssessment = mongoose.model<IUserAssessment>('UserAssessment', userAssessmentSchema);

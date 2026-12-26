import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ISubscription extends Document {
  circle: Types.ObjectId;
  mentor: Types.ObjectId;
  learner: Types.ObjectId;
  monthlyCredits: number;
  status: 'active' | 'cancelled' | 'past_due';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  autoRenew: boolean;
  sessionsUsedThisPeriod: number;
  maxSessionsPerPeriod: number;
  createdAt: Date;
  updatedAt: Date;
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    circle: {
      type: Schema.Types.ObjectId,
      ref: 'Circle',
      required: true,
      index: true,
    },
    mentor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    learner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    monthlyCredits: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      enum: ['active', 'cancelled', 'past_due'],
      default: 'active',
      index: true,
    },
    currentPeriodStart: {
      type: Date,
      required: true,
      default: Date.now,
    },
    currentPeriodEnd: {
      type: Date,
      required: true,
    },
    autoRenew: {
      type: Boolean,
      default: true,
    },
    sessionsUsedThisPeriod: {
      type: Number,
      default: 0,
    },
    maxSessionsPerPeriod: {
      type: Number,
      default: 2,
    },
  },
  {
    timestamps: true,
  }
);

subscriptionSchema.index({ circle: 1, learner: 1, status: 1 });

export const Subscription = mongoose.model<ISubscription>('Subscription', subscriptionSchema);

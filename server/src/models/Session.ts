import mongoose, { Document, Schema, Model } from 'mongoose';

export type SessionStatus =
  | 'requested'
  | 'accepted'
  | 'rejected'
  | 'scheduled'
  | 'ongoing'
  | 'completed'
  | 'cancelled'
  | 'disputed';

export interface ISession extends Document {
  _id: mongoose.Types.ObjectId;
  mentor: mongoose.Types.ObjectId;
  learner: mongoose.Types.ObjectId;
  skill: mongoose.Types.ObjectId;
  scheduledDate: string; // YYYY-MM-DD
  startTime: string;     // HH:mm, e.g. "14:00"
  endTime: string;       // HH:mm, e.g. "15:00"
  durationMinutes: number;
  status: SessionStatus;
  creditAmount: number;
  meetingLink: string;
  notes?: string;
  mentorFeedback?: string;
  learnerFeedback?: string;
  learnerRating?: number;
  cancelledBy?: mongoose.Types.ObjectId;
  cancelReason?: string;
  isConfirmedByLearner: boolean;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SessionSchema = new Schema<ISession>(
  {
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
    skill: {
      type: Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
      index: true,
    },
    scheduledDate: {
      type: String,
      required: true,
      index: true,
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    durationMinutes: {
      type: Number,
      default: 60,
    },
    status: {
      type: String,
      enum: [
        'requested',
        'accepted',
        'rejected',
        'scheduled',
        'ongoing',
        'completed',
        'cancelled',
        'disputed',
      ],
      default: 'requested',
      index: true,
    },
    creditAmount: {
      type: Number,
      required: true,
      min: 5,
    },
    meetingLink: {
      type: String,
      required: true,
    },
    notes: {
      type: String,
      default: '',
      maxlength: 1000,
    },
    mentorFeedback: {
      type: String,
      default: '',
    },
    learnerFeedback: {
      type: String,
      default: '',
    },
    learnerRating: {
      type: Number,
      min: 1,
      max: 5,
    },
    cancelledBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    cancelReason: {
      type: String,
      default: '',
    },
    isConfirmedByLearner: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to quickly find conflicts: mentor + date + status
SessionSchema.index({ mentor: 1, scheduledDate: 1, status: 1 });
SessionSchema.index({ learner: 1, status: 1 });

export const Session: Model<ISession> = mongoose.model<ISession>('Session', SessionSchema);

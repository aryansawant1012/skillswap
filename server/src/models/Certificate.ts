import mongoose, { Document, Schema, Model } from 'mongoose';
import crypto from 'crypto';

export interface ICertificate extends Document {
  _id: mongoose.Types.ObjectId;
  certificateCode: string;
  verificationHash: string;
  learner: mongoose.Types.ObjectId;
  mentor: mongoose.Types.ObjectId;
  skill: mongoose.Types.ObjectId;
  session?: mongoose.Types.ObjectId;
  skillTitle: string;
  category: string;
  hoursCompleted: number;
  rating: number;
  mentorFeedback?: string;
  issueDate: Date;
  status: 'valid' | 'revoked';
  createdAt: Date;
  updatedAt: Date;
}

const CertificateSchema = new Schema<ICertificate>(
  {
    certificateCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
      uppercase: true,
      trim: true,
    },
    verificationHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    learner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    mentor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    skill: {
      type: Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
    },
    session: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
    },
    skillTitle: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    hoursCompleted: {
      type: Number,
      required: true,
      default: 1,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      default: 5,
    },
    mentorFeedback: {
      type: String,
      default: '',
    },
    issueDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['valid', 'revoked'],
      default: 'valid',
    },
  },
  {
    timestamps: true,
  }
);

// Helper function to generate tamper-proof SHA-256 verification hash
export const generateCertificateHash = (data: {
  code: string;
  learnerId: string;
  mentorId: string;
  skillTitle: string;
  issueDate: Date;
}): string => {
  const secret = process.env.JWT_SECRET || 'skillswap-cert-salt-key-2026';
  const payload = `${data.code}|${data.learnerId}|${data.mentorId}|${data.skillTitle}|${data.issueDate.toISOString()}`;
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
};

export const Certificate: Model<ICertificate> = mongoose.model<ICertificate>('Certificate', CertificateSchema);

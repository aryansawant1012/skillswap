import mongoose, { Document, Schema, Model } from 'mongoose';

export type TransactionType =
  | 'welcome_bonus'
  | 'session_escrow'
  | 'session_payout'
  | 'session_refund'
  | 'admin_adjustment'
  | 'credit_purchase'
  | 'workshop_reservation'
  | 'workshop_payout'
  | 'circle_subscription'
  | 'circle_payout';

export type TransactionStatus = 'pending' | 'completed' | 'failed' | 'refunded';

export interface ICreditTransaction extends Document {
  _id: mongoose.Types.ObjectId;
  wallet: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  type: TransactionType;
  amount: number; // positive for credits added, negative for deductions
  balanceAfter: number;
  status: TransactionStatus;
  referenceSession?: mongoose.Types.ObjectId;
  description: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const CreditTransactionSchema = new Schema<ICreditTransaction>(
  {
    wallet: {
      type: Schema.Types.ObjectId,
      ref: 'Wallet',
      required: true,
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: [
        'welcome_bonus',
        'session_escrow',
        'session_payout',
        'session_refund',
        'admin_adjustment',
        'credit_purchase',
        'workshop_reservation',
        'workshop_payout',
        'circle_subscription',
        'circle_payout',
      ],
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    balanceAfter: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'completed',
      index: true,
    },
    referenceSession: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
    },
    description: {
      type: String,
      required: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index for user transactions history
CreditTransactionSchema.index({ user: 1, createdAt: -1 });

export const CreditTransaction: Model<ICreditTransaction> =
  mongoose.model<ICreditTransaction>('CreditTransaction', CreditTransactionSchema);

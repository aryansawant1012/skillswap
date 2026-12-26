import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IWallet extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  balance: number;
  earnedTotal: number;
  spentTotal: number;
  pendingEscrow: number;
  createdAt: Date;
  updatedAt: Date;
}

const WalletSchema = new Schema<IWallet>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    balance: {
      type: Number,
      required: true,
      default: 50, // Welcome bonus of 50 credits!
      min: [0, 'Wallet balance cannot be negative'],
    },
    earnedTotal: {
      type: Number,
      default: 0,
      min: 0,
    },
    spentTotal: {
      type: Number,
      default: 0,
      min: 0,
    },
    pendingEscrow: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const Wallet: Model<IWallet> = mongoose.model<IWallet>('Wallet', WalletSchema);

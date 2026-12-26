import mongoose, { Document, Schema, Model } from 'mongoose';

export type AttachmentType = 'none' | 'image' | 'document';

export interface IMessage extends Document {
  _id: mongoose.Types.ObjectId;
  conversation: mongoose.Types.ObjectId;
  sender: mongoose.Types.ObjectId;
  text: string;
  attachmentUrl?: string;
  attachmentType: AttachmentType;
  readBy: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    conversation: {
      type: Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
      index: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    text: {
      type: String,
      default: '',
      maxlength: 3000,
    },
    attachmentUrl: {
      type: String,
      default: '',
    },
    attachmentType: {
      type: String,
      enum: ['none', 'image', 'document'],
      default: 'none',
    },
    readBy: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Compound index to retrieve messages for a conversation chronologically
MessageSchema.index({ conversation: 1, createdAt: 1 });

export const Message: Model<IMessage> = mongoose.model<IMessage>('Message', MessageSchema);

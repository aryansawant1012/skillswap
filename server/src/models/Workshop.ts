import mongoose, { Document, Schema, Model } from 'mongoose';

export type WorkshopStatus = 'upcoming' | 'ongoing' | 'completed' | 'cancelled';

export interface IWorkshopAttendee {
  user: mongoose.Types.ObjectId;
  registeredAt: Date;
  creditsDeducted: number;
}

export interface IWorkshop extends Document {
  _id: mongoose.Types.ObjectId;
  mentor: mongoose.Types.ObjectId;
  title: string;
  description: string;
  category: string;
  scheduledDate: string; // YYYY-MM-DD
  startTime: string;     // HH:mm
  durationMinutes: number;
  ticketCredits: number;
  maxAttendees: number;
  attendees: IWorkshopAttendee[];
  status: WorkshopStatus;
  meetingLink: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const WorkshopSchema = new Schema<IWorkshop>(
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
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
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
    durationMinutes: {
      type: Number,
      default: 90,
    },
    ticketCredits: {
      type: Number,
      required: true,
      min: 5,
      default: 15,
    },
    maxAttendees: {
      type: Number,
      required: true,
      min: 2,
      max: 50,
      default: 10,
    },
    attendees: [
      {
        user: {
          type: Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        registeredAt: {
          type: Date,
          default: Date.now,
        },
        creditsDeducted: {
          type: Number,
          required: true,
        },
      },
    ],
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
      index: true,
    },
    meetingLink: {
      type: String,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const Workshop: Model<IWorkshop> = mongoose.model<IWorkshop>('Workshop', WorkshopSchema);

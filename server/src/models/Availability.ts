import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IWeeklySlot {
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  startTime: string; // HH:mm format, e.g., "09:00"
  endTime: string;   // HH:mm format, e.g., "17:00"
  isEnabled: boolean;
}

export interface IAvailability extends Document {
  _id: mongoose.Types.ObjectId;
  mentor: mongoose.Types.ObjectId;
  timeZone: string;
  sessionDurationMinutes: number; // 30, 45, 60, etc.
  bufferMinutes: number;          // 10, 15, etc.
  weeklySlots: IWeeklySlot[];
  customBlockedDates: string[];   // YYYY-MM-DD
  createdAt: Date;
  updatedAt: Date;
}

const WeeklySlotSchema = new Schema<IWeeklySlot>(
  {
    dayOfWeek: {
      type: Number,
      required: true,
      min: 0,
      max: 6,
    },
    startTime: {
      type: String,
      required: true,
      default: '09:00',
    },
    endTime: {
      type: String,
      required: true,
      default: '17:00',
    },
    isEnabled: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const AvailabilitySchema = new Schema<IAvailability>(
  {
    mentor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    timeZone: {
      type: String,
      default: 'UTC',
    },
    sessionDurationMinutes: {
      type: Number,
      default: 60,
      enum: [30, 45, 60, 90, 120],
    },
    bufferMinutes: {
      type: Number,
      default: 15,
    },
    weeklySlots: {
      type: [WeeklySlotSchema],
      default: [
        { dayOfWeek: 1, startTime: '09:00', endTime: '18:00', isEnabled: true }, // Monday
        { dayOfWeek: 2, startTime: '09:00', endTime: '18:00', isEnabled: true }, // Tuesday
        { dayOfWeek: 3, startTime: '09:00', endTime: '18:00', isEnabled: true }, // Wednesday
        { dayOfWeek: 4, startTime: '09:00', endTime: '18:00', isEnabled: true }, // Thursday
        { dayOfWeek: 5, startTime: '09:00', endTime: '18:00', isEnabled: true }, // Friday
        { dayOfWeek: 6, startTime: '10:00', endTime: '16:00', isEnabled: false }, // Saturday
        { dayOfWeek: 0, startTime: '10:00', endTime: '16:00', isEnabled: false }, // Sunday
      ],
    },
    customBlockedDates: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

export const Availability: Model<IAvailability> =
  mongoose.model<IAvailability>('Availability', AvailabilitySchema);

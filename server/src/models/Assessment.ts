import mongoose, { Document, Schema } from 'mongoose';

export interface ITestCase {
  name: string;
  testCode: string;
  expectedDisplay: string;
}

export interface IAssessment extends Document {
  title: string;
  slug: string;
  description: string;
  instructions: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: string;
  timeMinutes: number;
  starterCode: string;
  solutionTemplate: string;
  testCases: ITestCase[];
  xpReward: number;
  badgeTitle: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const testCaseSchema = new Schema<ITestCase>(
  {
    name: { type: String, required: true },
    testCode: { type: String, required: true },
    expectedDisplay: { type: String, required: true },
  },
  { _id: false }
);

const assessmentSchema = new Schema<IAssessment>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    instructions: {
      type: String,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      required: true,
      index: true,
    },
    category: {
      type: String,
      required: true,
      index: true,
    },
    timeMinutes: {
      type: Number,
      default: 30,
    },
    starterCode: {
      type: String,
      required: true,
    },
    solutionTemplate: {
      type: String,
      required: true,
    },
    testCases: {
      type: [testCaseSchema],
      required: true,
    },
    xpReward: {
      type: Number,
      default: 150,
    },
    badgeTitle: {
      type: String,
      default: 'Verified Skill Practitioner',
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

export const Assessment = mongoose.model<IAssessment>('Assessment', assessmentSchema);

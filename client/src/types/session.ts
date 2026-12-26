export type SessionStatus =
  | 'requested'
  | 'accepted'
  | 'rejected'
  | 'scheduled'
  | 'ongoing'
  | 'completed'
  | 'cancelled'
  | 'disputed';

export interface ParticipantSummary {
  _id: string;
  name: string;
  avatar?: string;
  headline?: string;
  ratingAvg?: number;
  location?: string;
}

export interface SkillSummary {
  _id: string;
  title: string;
  category: string;
  level: string;
  hourlyRateCredits: number;
  durationMinutes: number;
}

export interface Session {
  _id: string;
  mentor: ParticipantSummary;
  learner: ParticipantSummary;
  skill: SkillSummary;
  scheduledDate: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  status: SessionStatus;
  creditAmount: number;
  meetingLink: string;
  notes?: string;
  mentorFeedback?: string;
  learnerFeedback?: string;
  learnerRating?: number;
  cancelledBy?: string;
  cancelReason?: string;
  isConfirmedByLearner: boolean;
  completedAt?: string;
  createdAt: string;
}

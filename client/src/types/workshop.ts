export interface WorkshopAttendee {
  user: {
    _id: string;
    name: string;
    headline?: string;
    avatar?: string;
  };
  registeredAt: string;
  creditsDeducted: number;
}

export interface WorkshopItem {
  _id: string;
  title: string;
  description: string;
  category: string;
  scheduledDate: string;
  startTime: string;
  durationMinutes: number;
  ticketCredits: number;
  maxAttendees: number;
  attendees: WorkshopAttendee[];
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  meetingLink: string;
  tags: string[];
  mentor: {
    _id: string;
    name: string;
    headline?: string;
    avatar?: string;
    ratingAvg?: number;
    hoursTaught?: number;
  };
  createdAt: string;
}

export interface Flashcard {
  question: string;
  answer: string;
  category: string;
}

export interface AISessionSummary {
  skillTitle: string;
  generatedAt: string;
  executiveSummary: string;
  keyTakeaways: string[];
  actionItems: string[];
  flashcards: Flashcard[];
  masteryIncreasePercent: number;
}

export interface UserAnalyticsData {
  categoryDistribution: Array<{
    category: string;
    hours: number;
    sessions: number;
  }>;
  weeklyTrends: Array<{
    week: string;
    hoursLearned: number;
    hoursTaught: number;
  }>;
  learnerMetrics: {
    totalHoursLearned: number;
    sessionsAttended: number;
    workshopsAttended: number;
    currentBalance: number;
    inEscrow: number;
    level: number;
    levelTitle: string;
    xp: number;
    streak: number;
  };
  mentorMetrics: {
    isMentor: boolean;
    totalHoursTaught: number;
    ratingAvg: number;
    ratingCount: number;
    totalEarningsCredits: number;
    completionRatePercent: number;
    workshopsHosted: number;
  };
  summary: {
    totalSessionsCompleted: number;
    hoursInvested: number;
  };
}

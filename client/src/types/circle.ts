export interface MentorCircleItem {
  _id: string;
  mentor: {
    _id: string;
    name: string;
    avatar?: string;
    headline?: string;
    ratingAvg?: number;
    ratingCount?: number;
    hoursTaught?: number;
  };
  title: string;
  description: string;
  category: string;
  monthlyCredits: number;
  maxMembers: number;
  perks: string[];
  status: 'active' | 'paused';
  activeSubscribers: number;
  seatsLeft: number;
  isUserSubscribed?: boolean;
  createdAt: string;
}

export interface CircleSubscriptionItem {
  _id: string;
  circle: MentorCircleItem;
  mentor: {
    _id: string;
    name: string;
    avatar?: string;
    headline?: string;
    ratingAvg?: number;
  };
  learner: string;
  monthlyCredits: number;
  status: 'active' | 'cancelled' | 'past_due';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  autoRenew: boolean;
  sessionsUsedThisPeriod: number;
  maxSessionsPerPeriod: number;
  createdAt: string;
}

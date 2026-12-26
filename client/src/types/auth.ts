export type UserRole = 'learner' | 'mentor' | 'admin';
export type UserStatus = 'active' | 'suspended';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  headline?: string;
  bio?: string;
  location?: string;
  languages: string[];
  skillsOffered: string[];
  skillsWanted: string[];
  education?: Array<{
    institution: string;
    degree: string;
    fieldOfStudy?: string;
    startYear?: number;
    endYear?: number;
  }>;
  experience?: Array<{
    company: string;
    position: string;
    startDate?: string;
    endDate?: string;
    current?: boolean;
    description?: string;
  }>;
  portfolioUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  ratingAvg: number;
  ratingCount: number;
  hoursTaught: number;
  hoursLearned: number;
  sessionsCompleted: number;
  isVerified: boolean;
  status: UserStatus;
  createdAt: string;
}

export interface Wallet {
  balance: number;
  earnedTotal: number;
  spentTotal: number;
  pendingEscrow: number;
}

export interface AuthResponseData {
  user: User;
  accessToken: string;
  wallet: Wallet;
}

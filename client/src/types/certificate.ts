export interface CertificateItem {
  _id: string;
  certificateCode: string;
  verificationHash: string;
  skillTitle: string;
  category: string;
  hoursCompleted: number;
  rating: number;
  mentorFeedback?: string;
  issueDate: string;
  status: 'valid' | 'revoked';
  mentor: {
    _id: string;
    name: string;
    headline?: string;
    avatar?: string;
    ratingAvg?: number;
  };
  skill?: {
    _id: string;
    title: string;
    category: string;
    level: string;
  };
}

export interface VerifiedCertificateData {
  _id: string;
  certificateCode: string;
  verificationHash: string;
  isAuthentic: boolean;
  issueDate: string;
  skillTitle: string;
  category: string;
  hoursCompleted: number;
  rating: number;
  mentorFeedback?: string;
  learner: {
    name: string;
    avatar?: string;
  };
  mentor: {
    name: string;
    headline?: string;
    avatar?: string;
    ratingAvg?: number;
  };
  verificationUrl: string;
}

export interface CreditPackage {
  id: string;
  name: string;
  credits: number;
  bonusCredits: number;
  totalCredits: number;
  priceUsd: number;
  priceInr: number;
  popular?: boolean;
  badge?: string;
  description: string;
  perks: string[];
}

export interface ReviewItem {
  _id: string;
  mentor: string;
  reviewer: {
    _id: string;
    name: string;
    avatar?: string;
    headline?: string;
    level: number;
    levelTitle: string;
  };
  skill?: {
    _id: string;
    title: string;
    category: string;
  };
  rating: number;
  comment: string;
  tags: string[];
  helpfulCount: number;
  isVerified: boolean;
  createdAt: string;
}

export interface MentorReviewsSummary {
  total: number;
  average: number;
  distribution: Record<number, number>;
  reviews: ReviewItem[];
}

export type ResourceCategory = 'programming' | 'ai-ml' | 'design' | 'career' | 'notes' | 'other';
export type ResourceType = 'document' | 'cheatsheet' | 'code' | 'link' | 'video';

export interface ResourceItem {
  _id: string;
  uploader: {
    _id: string;
    name: string;
    avatar?: string;
    headline?: string;
    level: number;
    levelTitle: string;
  };
  skill?: {
    _id: string;
    title: string;
    category: string;
  };
  title: string;
  description: string;
  category: ResourceCategory;
  resourceType: ResourceType;
  fileUrl?: string;
  externalUrl?: string;
  tags: string[];
  downloads: number;
  upvoteCount: number;
  createdAt: string;
}

export type ForumCategory = 'general' | 'programming' | 'ai-ml' | 'career' | 'collaboration';

export interface ForumReplyItem {
  _id: string;
  post: string;
  author: {
    _id: string;
    name: string;
    avatar?: string;
    headline?: string;
    level: number;
    levelTitle: string;
    role: string;
  };
  content: string;
  upvoteCount: number;
  isAcceptedAnswer: boolean;
  createdAt: string;
}

export interface ForumPostItem {
  _id: string;
  author: {
    _id: string;
    name: string;
    avatar?: string;
    headline?: string;
    level: number;
    levelTitle: string;
    role: string;
  };
  title: string;
  content: string;
  category: ForumCategory;
  tags: string[];
  upvoteCount: number;
  views: number;
  repliesCount: number;
  isResolved: boolean;
  resolvedReply?: string;
  createdAt: string;
}

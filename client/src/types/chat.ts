export interface ParticipantInfo {
  _id: string;
  name: string;
  avatar?: string;
  headline?: string;
  ratingAvg?: number;
  location?: string;
}

export interface ConversationItem {
  _id: string;
  participant: ParticipantInfo;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

export interface ChatMessage {
  _id: string;
  conversation: string;
  sender: {
    _id: string;
    name: string;
    avatar?: string;
  };
  text: string;
  attachmentUrl?: string;
  attachmentType?: 'none' | 'image' | 'document';
  readBy: string[];
  createdAt: string;
}

export interface NotificationItem {
  _id: string;
  recipient: string;
  sender?: {
    _id: string;
    name: string;
    avatar?: string;
  };
  type: 'session_request' | 'session_update' | 'credit_transfer' | 'new_message' | 'achievement_unlocked' | 'system';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

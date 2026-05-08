export type AttachmentType = 'image' | 'file' | 'voice';

export interface Attachment {
  type: AttachmentType;
  url: string;
  name: string;
  mimeType: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  streak: Streak;
  memories: Memory[];
  flashcards: Flashcard[];
  createdAt: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  nextReview: string; // ISO string
  interval: number; // Days
  easeFactor: number;
}

export interface Memory {
  id: string;
  title: string;
  content: string;
  type: 'concept' | 'fact' | 'summary' | 'q_and_a';
  createdAt: string;
}

export interface Streak {
  current: number;
  lastActivity: string;
  best: number;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  attachments?: Attachment[];
  timestamp: string;
}

export type TabId = 'settings' | 'ai-explore' | 'home' | 'learn' | 'community';

export interface TrackItem {
  id: string;
  title: string;
  artist: string;
  genre: string;
  bpm: number;
  coverUrl: string;
  likes: number;
  commentsCount: number;
  bookmarksCount: number;
  license: 'open' | 'stream';
  isLiked?: boolean;
  isBookmarked?: boolean;
  isFollowing?: boolean;
  isHot?: boolean;
  isNew?: boolean;
  isEdm?: boolean;
  isRookie?: boolean;
  uploadedByMe?: boolean;
  platform?: 'Spotify' | 'YouTube' | 'SoundCloud' | 'MUSIC LAB';
  sourceUrl?: string;
  comments?: Array<{ id: string; author: string; text: string; time: string }>;
}

export interface TrackAnalysisResult {
  title: string;
  bpm: string;
  genre: string;
  mood: string;
  instruments: string[];
  notes: string;
  courseTag: string;
  courseTitle: string;
  courseDuration: string;
  similarGenre: string;
  similarTracks: Array<{
    title: string;
    genre: string;
    bpm: number;
  }>;
}

export interface CourseItem {
  id: string;
  category: string;
  badgeStyle: 'primary' | 'peach';
  title: string;
  subtitle: string;
  coverUrl: string;
  progress: number;
  lessons: Array<{
    id: string;
    title: string;
    summary: string;
    demoNotes?: string[];
    demoBpm?: number;
    completed: boolean;
  }>;
}

export interface KnowledgeCategory {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  iconBgClass: string;
  statusType: 'done' | 'progress' | 'idle';
  completedCount: number;
  totalCount: number;
  units: Array<{
    id: string;
    title: string;
    content: string;
    demoNotes?: string[];
    completed: boolean;
  }>;
}

export interface QuizQuestion {
  categoryLabel: string;
  question: string;
  notes: string[];
  noteDisplay: string;
  options: Array<{
    label: string;
    isCorrect: boolean;
  }>;
  explanation: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  category: string;
  timeLabel: string;
  icon: string;
  iconBgClass: string;
  targetTab: TabId;
}

export interface PracticeRecord {
  id: string;
  title: string;
  subtitle: string;
  expLabel: string;
  badgeClass: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  targetTab: TabId;
}

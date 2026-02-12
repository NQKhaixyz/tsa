export interface AnalyticsOverview {
  totalExams: number;
  averageScore: number;
  bestScore: number;
  totalTimeSpentMin: number;
  radarChart: RadarPoint[];
  topicScores: TopicScore[];
  weakTopics: WeakTopic[];
}

export interface RadarPoint {
  subject: string;
  score: number;
}

export interface TopicScore {
  topicName: string;
  correct: number;
  total: number;
  percentage: number;
}

export interface WeakTopic {
  topicName: string;
  percentage: number;
  message: string;
  totalQuestions: number;
  correctCount: number;
}

export interface ProgressPoint {
  date: string;
  score: number;
}

export interface HistoryData {
  history: SessionHistory[];
  progressTrend: ProgressPoint[];
}

export interface SessionHistory {
  sessionId: number;
  examTitle: string;
  examType: string;
  score: number;
  correctCount: number;
  totalCount: number;
  timeTaken: string;
  completedAt: string;
}

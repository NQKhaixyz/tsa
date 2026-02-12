export interface ExamListItem {
  id: number;
  title: string;
  description: string;
  duration: number;
  totalQuestions: number;
  examType: 'TSA' | 'HSA';
  price: number;
  isFree: boolean;
  attemptCount: number;
}

export interface StartExamResponse {
  sessionId: number;
  examTitle: string;
  duration: number;
  endTime: string;
  totalQuestions: number;
  questions: Question[];
}

export interface Question {
  id: number;
  orderIndex: number;
  content: string;
  type: string;
  options: string[];
  imageUrl?: string;
}

export interface ExamResult {
  sessionId: number;
  score: number;
  correctCount: number;
  totalCount: number;
  timeTaken: string;
  topicBreakdown: TopicBreakdown[];
}

export interface TopicBreakdown {
  topicName: string;
  correct: number;
  total: number;
  percentage: number;
}

export interface ExamReview {
  sessionId: number;
  examTitle: string;
  score: number;
  correctCount: number;
  totalCount: number;
  questions: ReviewQuestion[];
}

export interface ReviewQuestion {
  questionId: number;
  orderIndex: number;
  content: string;
  type: string;
  options: string[];
  imageUrl?: string;
  correctAnswer: string;
  userAnswer: string | null;
  isCorrect: boolean;
  explanation: string;
  timeSpentSec: number | null;
}

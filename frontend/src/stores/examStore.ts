import { create } from 'zustand';

interface Question {
  id: number;
  orderIndex: number;
  content: string;
  type: string;
  options: string[];
  imageUrl?: string;
}

interface ExamState {
  sessionId: number | null;
  examTitle: string;
  questions: Question[];
  answers: Record<number, string>;
  currentIndex: number;
  endTime: string | null;
  setExamSession: (sessionId: number, title: string, questions: Question[], endTime: string) => void;
  setAnswer: (questionId: number, answer: string) => void;
  goToQuestion: (index: number) => void;
  getAnsweredCount: () => number;
  reset: () => void;
}

export const useExamStore = create<ExamState>((set, get) => ({
  sessionId: null,
  examTitle: '',
  questions: [],
  answers: {},
  currentIndex: 0,
  endTime: null,
  setExamSession: (sessionId, title, questions, endTime) =>
    set({ sessionId, examTitle: title, questions, answers: {}, currentIndex: 0, endTime }),
  setAnswer: (questionId, answer) =>
    set((state) => ({ answers: { ...state.answers, [questionId]: answer } })),
  goToQuestion: (index) => set({ currentIndex: index }),
  getAnsweredCount: () => Object.keys(get().answers).length,
  reset: () => set({
    sessionId: null, examTitle: '', questions: [], answers: {},
    currentIndex: 0, endTime: null
  }),
}));

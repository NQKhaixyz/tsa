# 07 - FRONTEND IMPLEMENTATION

> **Ref**: IDEA.MD Section 5 (Frontend)
> **Framework**: Next.js 14 (App Router)
> **Styling**: Tailwind CSS 3.x
> **State**: Zustand 4.x
> **Charts**: Recharts 2.x
> **Math**: KaTeX 0.16.x

---

## Section 1: Project Setup

### 1.1 Create Next.js Project

```bash
npx create-next-app@14 frontend --typescript --tailwind --eslint --app --src-dir
```

### 1.2 Install Dependencies

```bash
npm install zustand axios recharts katex react-katex react-hook-form @hookform/resolvers zod
npm install -D @types/katex
```

### 1.3 Environment Variables

**File**: `frontend/.env.local`
```
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
```

---

## Section 2: Core Setup Files

### 2.1 API Client

**File**: `src/lib/api.ts`

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

### 2.2 Auth Store (Zustand)

**File**: `src/stores/authStore.ts`

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  subscriptionType: string;
}

interface AuthState {
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
  isAuthenticated: () => boolean;
  isAdmin: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      setAuth: (token, user) => {
        localStorage.setItem('token', token);
        set({ token, user });
      },
      logout: () => {
        localStorage.removeItem('token');
        set({ token: null, user: null });
      },
      isAuthenticated: () => !!get().token,
      isAdmin: () => get().user?.role === 'ADMIN',
    }),
    { name: 'auth-storage' }
  )
);
```

### 2.3 Exam Store (Zustand)

**File**: `src/stores/examStore.ts`

```typescript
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
  answers: Record<number, string>;  // questionId -> answer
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
```

### 2.4 TypeScript Types

**File**: `src/types/exam.ts`

```typescript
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
```

**File**: `src/types/analytics.ts`

```typescript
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
```

---

## Section 3: Auth Pages

### 3.1 Login Page

**File**: `src/app/(auth)/login/page.tsx`

**Key requirements**:
- Form with `usernameOrEmail` and `password` fields.
- Use React Hook Form + Zod for validation.
- On success: call `useAuthStore.setAuth(token, user)`, redirect to `/dashboard`.
- Show error toast on invalid credentials.
- Link to `/register`.

**API Call**:
```typescript
const response = await api.post('/auth/login', { usernameOrEmail, password });
const { accessToken, user } = response.data.data;
setAuth(accessToken, user);
router.push('/dashboard');
```

### 3.2 Register Page

**File**: `src/app/(auth)/register/page.tsx`

**Fields**: username, email, password, confirmPassword, fullName.
**Validation**:
- Username: 3-50 chars, alphanumeric.
- Email: valid format.
- Password: min 8 chars, 1 uppercase, 1 digit.
- confirmPassword must match password.

---

## Section 4: Exam List & Detail Pages

### 4.1 Exam List Page

**File**: `src/app/(main)/exams/page.tsx`

**Layout**: Grid of `ExamCard` components.
**Features**:
- Filter tabs: "All", "TSA", "HSA".
- Filter: "Free" / "Premium".
- Each card shows: title, duration, question count, attempt count, price badge.
- Premium exams show a lock icon for FREE users.

**Component**: `src/components/exam/ExamCard.tsx`
```typescript
// Shows exam title, duration, question count, type badge, price badge
// Click navigates to /exams/[id]
// If premium and user is FREE, show lock overlay
```

### 4.2 Exam Detail Page

**File**: `src/app/(main)/exams/[id]/page.tsx`

**Content**:
- Exam title, description, duration, question count.
- "Start Exam" button (disabled if premium and user is FREE).
- Previous attempt history for this exam (list of past sessions with scores).
- Rules/instructions section.

---

## Section 5: Exam Taking Interface (Critical)

**File**: `src/app/(main)/exams/[id]/take/page.tsx`

This is the most important and complex page.

### Layout:
```
┌────────────────────────────────────────────────────────────┐
│ [Exam Title]                          [Timer: 01:15:30]    │
├────────────────────────────────┬───────────────────────────┤
│                                │                           │
│  Question 15 / 50              │  Question Navigator       │
│                                │  ┌──┬──┬──┬──┬──┬──┬──┐  │
│  [Question content with LaTeX] │  │ 1│ 2│✓3│ 4│ 5│ 6│ 7│  │
│                                │  ├──┼──┼──┼──┼──┼──┼──┤  │
│  ○ A. Option 1                 │  │ 8│ 9│10│11│12│13│14│  │
│  ● B. Option 2  (selected)     │  ├──┼──┼──┼──┼──┼──┼──┤  │
│  ○ C. Option 3                 │  │✓15│16│17│...        │  │
│  ○ D. Option 4                 │  └──┴──┴──┴──┴──┴──┴──┘  │
│                                │                           │
│  [< Previous]     [Next >]     │  Answered: 15/50          │
│                                │                           │
│                                │  [Submit Exam]            │
└────────────────────────────────┴───────────────────────────┘
```

### Key Components:

**ExamTimer** (`src/components/exam/ExamTimer.tsx`):
```typescript
// Uses useCountdown hook
// Shows mm:ss countdown
// Changes color to red when < 5 minutes
// When reaches 0, auto-submit exam
```

**QuestionDisplay** (`src/components/exam/QuestionDisplay.tsx`):
```typescript
// Renders question content
// Uses MathRenderer for LaTeX ($...$)
// Renders image if imageUrl exists
// Shows question number
```

**MathRenderer** (`src/components/exam/MathRenderer.tsx`):
```typescript
// Wraps KaTeX
// Parses content for $...$ and $$...$$ patterns
// Renders inline and block math
import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';
```

**AnswerOption** (`src/components/exam/AnswerOption.tsx`):
```typescript
// Radio button styled as a card
// Highlighted when selected
// onClick -> setAnswer(questionId, value) + API call to auto-save
```

**QuestionNavigator** (`src/components/exam/QuestionNavigator.tsx`):
```typescript
// Grid of numbered buttons
// Colors: gray (unanswered), green (answered), blue (current)
// Click to jump to any question
```

### Auto-Save Logic:

```typescript
const handleAnswer = async (questionId: number, answer: string) => {
  // 1. Update local store (instant UI feedback)
  setAnswer(questionId, answer);

  // 2. Track time spent (start timer when question shown, stop when answered)
  const timeSpent = Math.round((Date.now() - questionStartTime) / 1000);

  // 3. Auto-save to server (fire and forget, with retry)
  try {
    await api.post(`/sessions/${sessionId}/answer`, {
      questionId,
      answer,
      timeSpentSec: timeSpent
    });
  } catch (error) {
    // Queue for retry, don't block user
    console.error('Failed to save answer, will retry');
  }
};
```

### Submit Logic:

```typescript
const handleSubmit = async () => {
  const confirmed = window.confirm(
    `You answered ${answeredCount}/${totalQuestions} questions. Submit?`
  );
  if (!confirmed) return;

  const response = await api.post(`/sessions/${sessionId}/finish`);
  const result = response.data.data;
  examStore.reset();
  router.push(`/exams/${examId}/result?sessionId=${sessionId}`);
};
```

### useCountdown Hook

**File**: `src/hooks/useCountdown.ts`

```typescript
import { useState, useEffect, useCallback } from 'react';

export function useCountdown(endTimeISO: string | null) {
  const [timeLeft, setTimeLeft] = useState<number>(0);

  useEffect(() => {
    if (!endTimeISO) return;

    const interval = setInterval(() => {
      const remaining = new Date(endTimeISO).getTime() - Date.now();
      setTimeLeft(Math.max(0, Math.floor(remaining / 1000)));

      if (remaining <= 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [endTimeISO]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const isExpired = timeLeft <= 0;
  const isWarning = timeLeft > 0 && timeLeft < 300; // < 5 min

  return { timeLeft, formatted, isExpired, isWarning };
}
```

---

## Section 6: Results & Review Page

**File**: `src/app/(main)/exams/[id]/result/page.tsx`

**Content**:
- Score percentage (large, centered, color-coded: green > 70, yellow > 50, red < 50).
- Correct / Total count.
- Time taken.
- Topic breakdown as horizontal bar chart (Recharts).
- Weak topics highlighted in red with recommendation messages.
- "Review Answers" button -> shows each question with:
  - User's answer (red if wrong, green if correct).
  - Correct answer.
  - Explanation text.
  - Time spent on that question.

---

## Section 7: Analytics Dashboard

**File**: `src/app/(main)/analytics/page.tsx`

**Layout**:
```
┌──────────────────────────────────────────────────────────┐
│ Analytics Dashboard                                       │
├─────────────┬─────────────┬─────────────┬────────────────┤
│  Total Exams│  Avg Score  │  Best Score │  Time Spent    │
│     15      │   68.50%    │   92.00%    │   22h 30m      │
├─────────────┴─────────────┴─────────────┴────────────────┤
│                                                           │
│  ┌─────────────────────────┐  ┌──────────────────────┐   │
│  │ Radar Chart             │  │ Progress Over Time   │   │
│  │ (Subject performance)   │  │ (Line chart)         │   │
│  └─────────────────────────┘  └──────────────────────┘   │
│                                                           │
│  ┌──────────────────────────────────────────────────┐    │
│  │ Weak Topics (Sorted worst first)                  │    │
│  │ ┌────────────────────────────────────────┐        │    │
│  │ │ Dien xoay chieu  ████░░░░░░  20%      │        │    │
│  │ │ "Ban lam sai 80%... De xuat on lai"   │        │    │
│  │ └────────────────────────────────────────┘        │    │
│  └──────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────┘
```

**Components**:

**RadarChart** (`src/components/analytics/RadarChart.tsx`):
```typescript
// Recharts RadarChart component
// Data: subjects with score percentage
import { RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';
```

**ProgressChart** (`src/components/analytics/ProgressChart.tsx`):
```typescript
// Recharts LineChart
// X-axis: date, Y-axis: score (0-100)
// Show trend line
```

**WeaknessCard** (`src/components/analytics/WeaknessCard.tsx`):
```typescript
// Red/orange card for weak topics
// Shows topic name, accuracy bar, recommendation message
```

---

## Section 8: Admin Panel

**File**: `src/app/admin/` directory

### Admin Pages:

1. **Dashboard** (`/admin/dashboard`): Stats overview (total users, exams, questions, recent activity).
2. **Questions** (`/admin/questions`): CRUD table with filters (topic, type, difficulty). Markdown/LaTeX editor for content.
3. **Exams** (`/admin/exams`): CRUD table. Drag-drop to order questions in exam. Publish/archive actions.
4. **Users** (`/admin/users`): User list with search. View user profile, subscription status. Manual subscription upgrade.

### Admin Layout:
- Sidebar navigation: Dashboard, Questions, Exams, Users.
- Only accessible to users with role=ADMIN.
- Redirect to `/dashboard` if non-admin tries to access.

---

## Section 9: Agent Implementation Steps

1. Create Next.js project with the command in Section 1.1.
2. Install all dependencies.
3. Set up `src/lib/api.ts` with interceptors.
4. Create Zustand stores: `authStore.ts`, `examStore.ts`.
5. Create TypeScript types in `src/types/`.
6. Create reusable UI components in `src/components/ui/`.
7. Create root layout with providers (`src/app/layout.tsx`).
8. **Auth pages**: Login, Register.
9. **Main layout** with sidebar/header (`src/app/(main)/layout.tsx`).
10. **Exam pages**: List -> Detail -> Take -> Result.
11. **Analytics page** with charts.
12. **Admin pages**: Dashboard, Questions, Exams, Users.
13. Test each page against the running backend.
14. Verify LaTeX rendering works with KaTeX.
15. Verify countdown timer and auto-save behavior.
16. Run `npm run build` to check for build errors.

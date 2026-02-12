'use client';

import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '@/lib/api';
import { useExamStore } from '@/stores/examStore';
import { ExamTimer } from '@/components/exam/ExamTimer';
import { QuestionDisplay } from '@/components/exam/QuestionDisplay';
import { AnswerOption } from '@/components/exam/AnswerOption';
import { QuestionNavigator } from '@/components/exam/QuestionNavigator';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';

const LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export default function TakeExamPage() {
  const params = useParams();
  const router = useRouter();
  const store = useExamStore();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const questionStartTimeRef = useRef<number>(Date.now());
  const hasSubmittedRef = useRef(false);

  // Initialize exam session
  useEffect(() => {
    if (store.sessionId && store.questions.length > 0) {
      setLoading(false);
      return;
    }

    api
      .post(`/exams/${params.id}/start`)
      .then((r) => {
        const d = r.data.data;
        store.setExamSession(d.sessionId, d.examTitle, d.questions, d.endTime);
      })
      .catch(() => {
        router.push(`/exams/${params.id}`);
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reset question timer on question change
  useEffect(() => {
    questionStartTimeRef.current = Date.now();
  }, [store.currentIndex]);

  // Prevent accidental navigation
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!hasSubmittedRef.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  const currentQuestion = store.questions[store.currentIndex];

  // Build answered set for navigator (indices, not question IDs)
  const answeredSet = useMemo(() => {
    const set = new Set<number>();
    store.questions.forEach((q, idx) => {
      if (store.answers[q.id] !== undefined) {
        set.add(idx);
      }
    });
    return set;
  }, [store.questions, store.answers]);

  // Handle answer selection
  const handleAnswer = useCallback(
    async (answer: string) => {
      if (!currentQuestion || !store.sessionId) return;
      const timeSpent = Math.round((Date.now() - questionStartTimeRef.current) / 1000);
      store.setAnswer(currentQuestion.id, answer);

      // Auto-save to server
      try {
        await api.post(`/sessions/${store.sessionId}/answer`, {
          questionId: currentQuestion.id,
          answer,
          timeSpentSec: timeSpent,
        });
      } catch {
        // Silent fail - answer is saved locally
      }
    },
    [currentQuestion, store],
  );

  // Submit exam
  const handleSubmit = useCallback(async () => {
    if (hasSubmittedRef.current || submitting) return;
    hasSubmittedRef.current = true;
    setSubmitting(true);
    setShowConfirm(false);

    try {
      await api.post(`/sessions/${store.sessionId}/finish`);
      const sessionId = store.sessionId;
      store.reset();
      router.push(`/exams/${params.id}/result?sessionId=${sessionId}`);
    } catch (err: unknown) {
      hasSubmittedRef.current = false;
      const axiosErr = err as { response?: { data?: { message?: string } } };
      alert(axiosErr.response?.data?.message || 'Lỗi khi nộp bài. Vui lòng thử lại.');
      setSubmitting(false);
    }
  }, [store, params.id, router, submitting]);

  // Auto-submit on timer expiry
  const handleExpire = useCallback(() => {
    handleSubmit();
  }, [handleSubmit]);

  // Navigation
  const goToPrev = () => {
    if (store.currentIndex > 0) store.goToQuestion(store.currentIndex - 1);
  };

  const goToNext = () => {
    if (store.currentIndex < store.questions.length - 1) {
      store.goToQuestion(store.currentIndex + 1);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Spinner size="lg" />
        <p className="text-gray-500 mt-4">Đang tải đề thi...</p>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-gray-500 text-lg">Không tìm thấy câu hỏi</p>
        <Button variant="secondary" className="mt-4" onClick={() => router.push(`/exams/${params.id}`)}>
          Quay lại
        </Button>
      </div>
    );
  }

  const answeredCount = store.getAnsweredCount();
  const totalQuestions = store.questions.length;
  const unansweredCount = totalQuestions - answeredCount;

  return (
    <div className="max-w-7xl mx-auto">
      {/* Top bar */}
      <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-indigo-100 flex items-center justify-center">
            <svg className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 line-clamp-1">{store.examTitle}</h1>
            <p className="text-xs text-gray-500">
              Câu {store.currentIndex + 1}/{totalQuestions} &middot; Đã làm {answeredCount}/{totalQuestions}
            </p>
          </div>
        </div>
        {store.endTime && <ExamTimer endTime={store.endTime} onExpire={handleExpire} />}
      </div>

      {/* Main layout: question + sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Question area */}
        <div className="lg:col-span-3 space-y-6">
          {/* Question card */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <QuestionDisplay
              question={currentQuestion}
              questionNumber={store.currentIndex + 1}
              totalQuestions={totalQuestions}
            />

            {/* Answer options */}
            <div className="mt-6 space-y-3">
              {(currentQuestion.options || []).map((opt, idx) => (
                <AnswerOption
                  key={idx}
                  label={LABELS[idx]}
                  text={opt}
                  selected={store.answers[currentQuestion.id] === LABELS[idx]}
                  onClick={() => handleAnswer(LABELS[idx])}
                />
              ))}
            </div>
          </div>

          {/* Navigation buttons */}
          <div className="flex items-center justify-between">
            <Button
              variant="secondary"
              onClick={goToPrev}
              disabled={store.currentIndex === 0}
              className="flex items-center gap-2"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              Câu trước
            </Button>

            <span className="text-sm text-gray-400 hidden sm:block">
              Nhấn đáp án để tự động lưu
            </span>

            <Button
              variant="secondary"
              onClick={goToNext}
              disabled={store.currentIndex === totalQuestions - 1}
              className="flex items-center gap-2"
            >
              Câu tiếp
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </Button>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="lg:col-span-1 space-y-4">
          {/* Question navigator */}
          <QuestionNavigator
            total={totalQuestions}
            currentIndex={store.currentIndex}
            answeredSet={answeredSet}
            onNavigate={store.goToQuestion}
          />

          {/* Submit button */}
          <Button
            className="w-full"
            variant="danger"
            size="lg"
            onClick={() => setShowConfirm(true)}
            disabled={submitting}
          >
            {submitting ? 'Đang nộp bài...' : 'Nộp bài'}
          </Button>
        </div>
      </div>

      {/* Submit confirmation modal */}
      <Modal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        title="Xác nhận nộp bài"
      >
        <div className="space-y-4">
          <div className="rounded-lg bg-gray-50 p-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-600">Đã trả lời:</span>
              <span className="font-semibold text-emerald-600">{answeredCount} câu</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Chưa trả lời:</span>
              <span className={`font-semibold ${unansweredCount > 0 ? 'text-red-600' : 'text-gray-400'}`}>
                {unansweredCount} câu
              </span>
            </div>
            <div className="mt-3 h-2 w-full rounded-full bg-gray-200">
              <div
                className="h-2 rounded-full bg-emerald-500 transition-all"
                style={{ width: `${totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0}%` }}
              />
            </div>
          </div>

          {unansweredCount > 0 && (
            <div className="flex items-start gap-2 rounded-lg bg-yellow-50 border border-yellow-200 p-3">
              <svg className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-yellow-800">
                Bạn còn <strong>{unansweredCount} câu</strong> chưa trả lời. Bạn có chắc chắn muốn nộp bài?
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => setShowConfirm(false)}
            >
              Tiếp tục làm bài
            </Button>
            <Button
              variant="danger"
              className="flex-1"
              onClick={handleSubmit}
              loading={submitting}
            >
              Nộp bài
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

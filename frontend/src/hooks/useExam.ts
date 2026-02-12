'use client';
import { useCallback } from 'react';
import api from '@/lib/api';
import { useExamStore } from '@/stores/examStore';

export function useExam() {
  const { sessionId, setAnswer, answers } = useExamStore();

  const handleAnswer = useCallback(async (questionId: number, answer: string, timeSpentSec: number) => {
    setAnswer(questionId, answer);

    if (sessionId) {
      try {
        await api.post(`/sessions/${sessionId}/answer`, {
          questionId,
          answer,
          timeSpentSec,
        });
      } catch (error) {
        console.error('Failed to save answer, will retry');
      }
    }
  }, [sessionId, setAnswer]);

  const finishExam = useCallback(async () => {
    if (!sessionId) return null;
    const response = await api.post(`/sessions/${sessionId}/finish`);
    return response.data.data;
  }, [sessionId]);

  return { handleAnswer, finishExam, answers };
}

'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useParams } from 'next/navigation';
import api from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { MathRenderer } from '@/components/exam/MathRenderer';
import { AnswerOption } from '@/components/exam/AnswerOption';
import Link from 'next/link';
import type { ExamReview, ReviewQuestion, TopicBreakdown } from '@/types/exam';

const LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export default function ResultPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('sessionId');

  const [result, setResult] = useState<ExamReview | null>(null);
  const [topicBreakdown, setTopicBreakdown] = useState<TopicBreakdown[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      return;
    }

    Promise.all([
      api.get(`/sessions/${sessionId}/review`),
      api.get(`/sessions/${sessionId}/result`).catch(() => null),
    ])
      .then(([reviewRes, resultRes]) => {
        setResult(reviewRes.data.data);
        if (resultRes?.data?.data?.topicBreakdown) {
          setTopicBreakdown(resultRes.data.data.topicBreakdown);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-gray-500 text-lg">Không tìm thấy kết quả</p>
        <Link href="/exams">
          <Button variant="secondary" className="mt-4">
            Quay lại danh sách
          </Button>
        </Link>
      </div>
    );
  }

  const score = result.score;
  const scoreColorClass =
    score >= 70 ? 'text-green-600' : score >= 50 ? 'text-yellow-600' : 'text-red-600';
  const scoreBgClass =
    score >= 70 ? 'from-green-50 to-emerald-50' : score >= 50 ? 'from-yellow-50 to-amber-50' : 'from-red-50 to-rose-50';
  const scoreRingClass =
    score >= 70 ? 'border-green-200' : score >= 50 ? 'border-yellow-200' : 'border-red-200';

  // Find weak topics (< 60%)
  const weakTopics = topicBreakdown.filter((t) => t.percentage < 60);

  return (
    <div className="max-w-4xl mx-auto">
      {/* Score hero card */}
      <Card className={`mb-6 bg-gradient-to-br ${scoreBgClass} border-0 shadow-md`}>
        <div className="text-center py-4">
          <h1 className="text-xl font-semibold text-gray-700 mb-6">Kết quả thi</h1>
          <p className="text-sm text-gray-500 mb-2">{result.examTitle}</p>

          {/* Large score circle */}
          <div className={`inline-flex h-36 w-36 items-center justify-center rounded-full border-4 ${scoreRingClass} bg-white shadow-inner mb-4`}>
            <div>
              <span className={`text-5xl font-bold ${scoreColorClass}`}>
                {score.toFixed(1)}
              </span>
              <span className={`text-lg font-medium ${scoreColorClass}`}>%</span>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 mt-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-800">
                {result.correctCount}/{result.totalCount}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">Câu đúng</p>
            </div>
            <div className="h-8 w-px bg-gray-200" />
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-800">
                {result.totalCount - result.correctCount}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">Câu sai</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Topic breakdown */}
      {topicBreakdown.length > 0 && (
        <Card className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <svg className="h-5 w-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Phân tích theo chủ đề
          </h2>
          <div className="space-y-4">
            {topicBreakdown.map((topic, idx) => {
              const barColor =
                topic.percentage >= 70
                  ? 'bg-green-500'
                  : topic.percentage >= 50
                    ? 'bg-yellow-500'
                    : 'bg-red-500';
              const textColor =
                topic.percentage >= 70
                  ? 'text-green-700'
                  : topic.percentage >= 50
                    ? 'text-yellow-700'
                    : 'text-red-700';

              return (
                <div key={idx}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium text-gray-700">{topic.topicName}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">
                        {topic.correct}/{topic.total}
                      </span>
                      <span className={`text-sm font-bold ${textColor}`}>
                        {topic.percentage.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <div className="h-3 w-full rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor} transition-all duration-700 ease-out`}
                      style={{ width: `${topic.percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Weak topics */}
      {weakTopics.length > 0 && (
        <Card className="mb-6 border-red-100">
          <h2 className="text-lg font-semibold text-red-700 mb-3 flex items-center gap-2">
            <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            Điểm yếu cần cải thiện
          </h2>
          <div className="space-y-2">
            {weakTopics.map((topic, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-lg bg-red-50 p-3 border border-red-100"
              >
                <div>
                  <p className="text-sm font-medium text-red-800">{topic.topicName}</p>
                  <p className="text-xs text-red-500 mt-0.5">
                    Chỉ đúng {topic.correct}/{topic.total} câu
                  </p>
                </div>
                <span className="text-lg font-bold text-red-600">{topic.percentage.toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Review toggle button */}
      <div className="mb-6 flex justify-center">
        <Button
          variant={showReview ? 'secondary' : 'primary'}
          size="lg"
          onClick={() => setShowReview(!showReview)}
          className="flex items-center gap-2"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          {showReview ? 'Ẩn chi tiết đáp án' : 'Xem chi tiết đáp án'}
        </Button>
      </div>

      {/* Detailed review */}
      {showReview && result.questions && (
        <div className="space-y-6">
          {result.questions.map((q: ReviewQuestion, idx: number) => (
            <Card
              key={q.questionId}
              className={`${
                q.isCorrect
                  ? 'border-l-4 border-l-green-500'
                  : 'border-l-4 border-l-red-500'
              }`}
            >
              {/* Question header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-700">
                    {q.orderIndex}
                  </span>
                  <span className="text-sm text-gray-500">Câu {q.orderIndex}</span>
                </div>
                <Badge variant={q.isCorrect ? 'success' : 'danger'}>
                  {q.isCorrect ? 'Đúng' : 'Sai'}
                </Badge>
              </div>

              {/* Question content */}
              <div className="text-base text-gray-800 mb-4 leading-relaxed">
                <MathRenderer text={q.content} />
              </div>

              {/* Image */}
              {q.imageUrl && (
                <div className="mb-4 flex justify-center">
                  <img
                    src={q.imageUrl}
                    alt={`Câu ${q.orderIndex}`}
                    className="max-w-full max-h-72 rounded-lg border border-gray-200 object-contain"
                  />
                </div>
              )}

              {/* Answer options in review mode */}
              <div className="space-y-2 mb-4">
                {(q.options || []).map((opt, optIdx) => {
                  const label = LABELS[optIdx];
                  const isUserAnswer = q.userAnswer === label;
                  const isCorrectAnswer = q.correctAnswer === label;

                  let state: 'correct' | 'incorrect' | 'default' = 'default';
                  if (isCorrectAnswer) state = 'correct';
                  else if (isUserAnswer && !q.isCorrect) state = 'incorrect';

                  return (
                    <AnswerOption
                      key={optIdx}
                      label={label}
                      text={opt}
                      selected={isUserAnswer}
                      onClick={() => {}}
                      disabled
                      state={state}
                    />
                  );
                })}
              </div>

              {/* Answer summary */}
              <div className="flex flex-wrap items-center gap-4 text-sm border-t border-gray-100 pt-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-500">Đáp án bạn chọn:</span>
                  <Badge variant={q.isCorrect ? 'success' : 'danger'}>
                    {q.userAnswer || 'Chưa trả lời'}
                  </Badge>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-500">Đáp án đúng:</span>
                  <Badge variant="success">{q.correctAnswer}</Badge>
                </div>
                {q.timeSpentSec !== null && (
                  <div className="flex items-center gap-1.5 text-gray-400">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {q.timeSpentSec}s
                  </div>
                )}
              </div>

              {/* Explanation */}
              {q.explanation && (
                <div className="mt-3 rounded-lg bg-indigo-50 border border-indigo-100 p-4">
                  <div className="flex items-start gap-2">
                    <svg className="h-5 w-5 text-indigo-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <p className="text-sm font-medium text-indigo-700 mb-1">Giải thích</p>
                      <div className="text-sm text-indigo-800 leading-relaxed">
                        <MathRenderer text={q.explanation} />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Bottom actions */}
      <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center pb-8">
        <Link href="/exams">
          <Button variant="secondary" size="lg" className="w-full sm:w-auto flex items-center gap-2">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Danh sách đề thi
          </Button>
        </Link>
        <Link href="/analytics">
          <Button size="lg" className="w-full sm:w-auto flex items-center gap-2">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Xem phân tích
          </Button>
        </Link>
      </div>
    </div>
  );
}

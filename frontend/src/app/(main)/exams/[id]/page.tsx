'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '@/lib/api';
import { useExamStore } from '@/stores/examStore';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import Link from 'next/link';

interface ExamDetail {
  id: number;
  title: string;
  description: string;
  duration: number;
  totalQuestions: number;
  examType: 'TSA' | 'HSA';
  price: number;
  isFree: boolean;
  attemptCount: number;
  previousAttempts?: {
    sessionId: number;
    score: number;
    completedAt: string;
    timeTaken: string;
  }[];
}

export default function ExamDetailPage() {
  const params = useParams();
  const router = useRouter();
  const examStore = useExamStore();
  const [exam, setExam] = useState<ExamDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get(`/exams/${params.id}`)
      .then((r) => {
        setExam(r.data.data);
      })
      .catch(() => {
        setError('Không tìm thấy đề thi');
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleStart = async () => {
    setStarting(true);
    setError(null);
    try {
      const res = await api.post(`/exams/${params.id}/start`);
      const data = res.data.data;

      // Store exam session data
      examStore.setExamSession(
        data.sessionId,
        data.examTitle,
        data.questions,
        data.endTime,
      );

      router.push(`/exams/${params.id}/take`);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(
        axiosErr.response?.data?.message || 'Không thể bắt đầu thi. Vui lòng thử lại.',
      );
      setStarting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-gray-500 text-lg">{error || 'Không tìm thấy đề thi'}</p>
        <Link href="/exams">
          <Button variant="secondary" className="mt-4">
            Quay lại danh sách
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Main card */}
      <Card className="mb-6">
        {/* Badges */}
        <div className="flex items-center gap-2 mb-4">
          <Badge variant={exam.examType === 'TSA' ? 'info' : 'warning'}>
            {exam.examType}
          </Badge>
          <Badge variant={exam.isFree ? 'success' : 'danger'}>
            {exam.isFree ? 'Miễn phí' : `${exam.price.toLocaleString()}đ`}
          </Badge>
        </div>

        {/* Title & description */}
        <h1 className="text-2xl font-bold text-gray-900 mb-3">{exam.title}</h1>
        <p className="text-gray-600 leading-relaxed mb-6">{exam.description}</p>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="rounded-xl bg-indigo-50 p-4 text-center">
            <svg className="h-6 w-6 text-indigo-500 mx-auto mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-2xl font-bold text-indigo-700">{exam.totalQuestions}</p>
            <p className="text-xs text-indigo-500 mt-0.5">Câu hỏi</p>
          </div>
          <div className="rounded-xl bg-blue-50 p-4 text-center">
            <svg className="h-6 w-6 text-blue-500 mx-auto mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-2xl font-bold text-blue-700">{exam.duration}</p>
            <p className="text-xs text-blue-500 mt-0.5">Phút</p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-4 text-center">
            <svg className="h-6 w-6 text-emerald-500 mx-auto mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <p className="text-2xl font-bold text-emerald-700">{exam.attemptCount}</p>
            <p className="text-xs text-emerald-500 mt-0.5">Lượt thi</p>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Start button */}
        <Button
          className="w-full"
          size="lg"
          onClick={handleStart}
          loading={starting}
        >
          {starting ? 'Đang chuẩn bị...' : 'Bắt đầu làm bài'}
        </Button>
      </Card>

      {/* Rules section */}
      <Card className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <svg className="h-5 w-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Quy tắc làm bài
        </h2>
        <ul className="space-y-3 text-sm text-gray-600">
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-indigo-400" />
            <span>Thời gian làm bài là <strong>{exam.duration} phút</strong>. Bài thi sẽ tự động nộp khi hết giờ.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-indigo-400" />
            <span>Đề thi gồm <strong>{exam.totalQuestions} câu hỏi</strong> trắc nghiệm.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-indigo-400" />
            <span>Câu trả lời sẽ được lưu tự động khi bạn chọn đáp án.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-indigo-400" />
            <span>Bạn có thể quay lại câu trước và thay đổi đáp án bất kỳ lúc nào.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-indigo-400" />
            <span>Không thoát khỏi trang trong khi đang thi để tránh mất dữ liệu.</span>
          </li>
        </ul>
      </Card>

      {/* Previous attempts */}
      {exam.previousAttempts && exam.previousAttempts.length > 0 && (
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <svg className="h-5 w-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Lịch sử làm bài
          </h2>
          <div className="space-y-3">
            {exam.previousAttempts.map((attempt, idx) => {
              const scoreColor =
                attempt.score >= 70
                  ? 'text-green-600'
                  : attempt.score >= 50
                    ? 'text-yellow-600'
                    : 'text-red-600';

              return (
                <Link
                  key={attempt.sessionId}
                  href={`/exams/${params.id}/result?sessionId=${attempt.sessionId}`}
                  className="flex items-center justify-between rounded-lg border border-gray-100 p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-sm font-medium text-gray-600">
                      #{idx + 1}
                    </span>
                    <div>
                      <p className="text-sm text-gray-500">
                        {new Date(attempt.completedAt).toLocaleDateString('vi-VN', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Thời gian: {attempt.timeTaken}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xl font-bold ${scoreColor}`}>
                    {attempt.score.toFixed(1)}%
                  </span>
                </Link>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}

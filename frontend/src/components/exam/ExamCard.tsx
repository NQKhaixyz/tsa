'use client';

import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useAuthStore } from '@/stores/authStore';
import type { ExamListItem } from '@/types/exam';

interface ExamCardProps {
  exam: ExamListItem;
}

export function ExamCard({ exam }: ExamCardProps) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isPremiumLocked = !exam.isFree && user?.subscriptionType === 'FREE';

  const handleClick = () => {
    if (isPremiumLocked) return;
    router.push(`/exams/${exam.id}`);
  };

  return (
    <Card
      className={`relative cursor-pointer transition-all duration-200 hover:shadow-md hover:border-indigo-200 group ${
        isPremiumLocked ? 'opacity-80' : ''
      }`}
      onClick={handleClick}
    >
      {/* Premium lock overlay */}
      {isPremiumLocked && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-xl bg-gray-900/40 backdrop-blur-[2px]">
          <div className="flex flex-col items-center text-white">
            <svg
              className="h-10 w-10 mb-2 drop-shadow-lg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
            <span className="text-sm font-semibold">Nâng cấp Premium</span>
            <span className="text-xs mt-1 opacity-80">để mở khoá đề thi này</span>
          </div>
        </div>
      )}

      {/* Header badges */}
      <div className="flex items-center justify-between mb-3">
        <Badge variant={exam.examType === 'TSA' ? 'info' : 'warning'}>
          {exam.examType}
        </Badge>
        <Badge variant={exam.isFree ? 'success' : 'danger'}>
          {exam.isFree ? 'Miễn phí' : `${exam.price.toLocaleString()}đ`}
        </Badge>
      </div>

      {/* Title */}
      <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-indigo-700 transition-colors">
        {exam.title}
      </h3>

      {/* Description */}
      <p className="text-sm text-gray-500 mb-4 line-clamp-2">
        {exam.description}
      </p>

      {/* Meta row */}
      <div className="flex items-center justify-between text-sm text-gray-600 border-t border-gray-100 pt-3 mt-auto">
        <div className="flex items-center gap-1.5">
          <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{exam.duration} phút</span>
        </div>
        <div className="flex items-center gap-1.5">
          <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span>{exam.totalQuestions} câu</span>
        </div>
        <div className="flex items-center gap-1.5">
          <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>{exam.attemptCount} lượt</span>
        </div>
      </div>
    </Card>
  );
}

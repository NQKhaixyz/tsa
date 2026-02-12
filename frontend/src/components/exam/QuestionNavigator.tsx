'use client';

import { cn } from '@/lib/utils';

interface QuestionNavigatorProps {
  total: number;
  currentIndex: number;
  answeredSet: Set<number>;
  onNavigate: (index: number) => void;
}

export function QuestionNavigator({
  total,
  currentIndex,
  answeredSet,
  onNavigate,
}: QuestionNavigatorProps) {
  const answeredCount = answeredSet.size;
  const progressPercent = total > 0 ? (answeredCount / total) * 100 : 0;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-700">Bảng câu hỏi</h3>
        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
          {answeredCount}/{total}
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Question grid */}
      <div className="grid grid-cols-5 gap-2">
        {Array.from({ length: total }, (_, i) => {
          const isCurrent = i === currentIndex;
          const isAnswered = answeredSet.has(i);

          return (
            <button
              key={i}
              type="button"
              onClick={() => onNavigate(i)}
              className={cn(
                'flex h-10 w-full items-center justify-center rounded-lg text-sm font-medium transition-all duration-150',
                isCurrent
                  ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-300 ring-offset-1 scale-105'
                  : isAnswered
                    ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border border-emerald-200'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200',
              )}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-4 border-t border-gray-100 pt-3 text-xs text-gray-500">
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-indigo-600" />
          Đang xem
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-emerald-100 border border-emerald-300" />
          Đã trả lời
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-gray-50 border border-gray-200" />
          Chưa trả lời
        </div>
      </div>
    </div>
  );
}

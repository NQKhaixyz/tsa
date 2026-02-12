'use client';

import { useEffect, useRef } from 'react';
import { useCountdown } from '@/hooks/useCountdown';
import { cn } from '@/lib/utils';

interface ExamTimerProps {
  endTime: string;
  onExpire: () => void;
}

export function ExamTimer({ endTime, onExpire }: ExamTimerProps) {
  const { formatted, isExpired, isWarning, timeLeft } = useCountdown(endTime);
  const hasExpiredRef = useRef(false);

  useEffect(() => {
    if (isExpired && !hasExpiredRef.current) {
      hasExpiredRef.current = true;
      onExpire();
    }
  }, [isExpired, onExpire]);

  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-lg px-4 py-2 font-mono text-lg font-bold transition-all duration-300',
        isExpired
          ? 'bg-red-600 text-white'
          : isWarning
            ? 'bg-red-100 text-red-700 animate-pulse'
            : 'bg-indigo-50 text-indigo-700',
      )}
    >
      {/* Clock icon */}
      <svg
        className={cn(
          'h-5 w-5 flex-shrink-0',
          isExpired ? 'text-white' : isWarning ? 'text-red-600' : 'text-indigo-500',
        )}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>

      <span>{formatted}</span>

      {/* Warning label */}
      {isWarning && !isExpired && (
        <span className="ml-1 text-xs font-medium text-red-500 uppercase tracking-wider">
          Sắp hết giờ
        </span>
      )}
    </div>
  );
}

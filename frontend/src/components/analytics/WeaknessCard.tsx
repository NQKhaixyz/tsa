import { Card } from '@/components/ui/Card';
import type { WeakTopic } from '@/types/analytics';

interface WeaknessCardProps {
  topic: WeakTopic;
}

export function WeaknessCard({ topic }: WeaknessCardProps) {
  // Severity-based coloring
  const severity =
    topic.percentage < 30 ? 'critical' : topic.percentage < 50 ? 'warning' : 'moderate';

  const borderColor = {
    critical: 'border-l-red-600',
    warning: 'border-l-orange-500',
    moderate: 'border-l-yellow-500',
  }[severity];

  const barBg = {
    critical: 'bg-gradient-to-r from-red-500 to-red-400',
    warning: 'bg-gradient-to-r from-orange-500 to-orange-400',
    moderate: 'bg-gradient-to-r from-yellow-500 to-yellow-400',
  }[severity];

  const textColor = {
    critical: 'text-red-700',
    warning: 'text-orange-700',
    moderate: 'text-yellow-700',
  }[severity];

  const bgColor = {
    critical: 'bg-red-50',
    warning: 'bg-orange-50',
    moderate: 'bg-yellow-50',
  }[severity];

  return (
    <Card className={`border-l-4 ${borderColor} ${bgColor} transition-all hover:shadow-md`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <svg
            className={`h-5 w-5 flex-shrink-0 ${textColor}`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          <h4 className={`font-semibold ${textColor}`}>{topic.topicName}</h4>
        </div>
        <span className={`text-lg font-bold ${textColor}`}>
          {topic.percentage.toFixed(0)}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="h-2.5 w-full rounded-full bg-white/60 overflow-hidden">
          <div
            className={`h-full rounded-full ${barBg} transition-all duration-500`}
            style={{ width: `${Math.max(topic.percentage, 3)}%` }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-xs text-gray-500">
            {topic.correctCount}/{topic.totalQuestions} câu đúng
          </span>
          <span className="text-xs text-gray-400">Mục tiêu: 70%</span>
        </div>
      </div>

      {/* Recommendation */}
      <div className="rounded-md bg-white/50 p-2.5 border border-white/80">
        <p className="text-sm text-gray-700 leading-relaxed">{topic.message}</p>
      </div>
    </Card>
  );
}

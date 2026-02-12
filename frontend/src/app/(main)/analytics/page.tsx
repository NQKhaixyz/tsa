'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { RadarChart } from '@/components/analytics/RadarChart';
import { ProgressChart } from '@/components/analytics/ProgressChart';
import { WeaknessCard } from '@/components/analytics/WeaknessCard';
import type { AnalyticsOverview, ProgressPoint, WeakTopic } from '@/types/analytics';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  subtext?: string;
  color: string;
}

function StatCard({ icon, label, value, subtext, color }: StatCardProps) {
  return (
    <Card className="flex items-start gap-4">
      <div className={`rounded-xl p-3 ${color}`}>{icon}</div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        {subtext && <p className="text-xs text-gray-400 mt-0.5">{subtext}</p>}
      </div>
    </Card>
  );
}

export default function AnalyticsPage() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [progressData, setProgressData] = useState<ProgressPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/analytics/overview'),
      api.get('/analytics/history').catch(() => null),
    ])
      .then(([overviewRes, historyRes]) => {
        setOverview(overviewRes.data.data);
        if (historyRes?.data?.data?.progressTrend) {
          setProgressData(historyRes.data.data.progressTrend);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Spinner size="lg" />
        <p className="text-gray-400 mt-4">Đang tải dữ liệu phân tích...</p>
      </div>
    );
  }

  if (!overview) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <svg className="h-16 w-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
        <p className="text-gray-500 text-lg font-medium">Chưa có dữ liệu phân tích</p>
        <p className="text-gray-400 text-sm mt-1">Hoàn thành ít nhất một bài thi để xem thống kê</p>
      </div>
    );
  }

  // Format time spent
  const hours = Math.floor(overview.totalTimeSpentMin / 60);
  const mins = overview.totalTimeSpentMin % 60;
  const timeDisplay = hours > 0 ? `${hours}h ${mins}p` : `${mins}p`;

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Phân tích học tập</h1>
        <p className="text-gray-500 mt-1">Theo dõi tiến bộ và phát hiện điểm yếu cần cải thiện</p>
      </div>

      {/* Top row: stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={
            <svg className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
          label="Tổng đề thi"
          value={overview.totalExams}
          subtext="bài đã hoàn thành"
          color="bg-indigo-50"
        />
        <StatCard
          icon={
            <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          }
          label="Điểm trung bình"
          value={`${overview.averageScore.toFixed(1)}%`}
          subtext="trên tất cả bài thi"
          color="bg-blue-50"
        />
        <StatCard
          icon={
            <svg className="h-6 w-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          }
          label="Điểm cao nhất"
          value={`${overview.bestScore.toFixed(1)}%`}
          subtext="kết quả tốt nhất"
          color="bg-emerald-50"
        />
        <StatCard
          icon={
            <svg className="h-6 w-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
          label="Thời gian học"
          value={timeDisplay}
          subtext="tổng thời gian luyện tập"
          color="bg-amber-50"
        />
      </div>

      {/* Middle row: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Radar chart */}
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <svg className="h-5 w-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
            </svg>
            Năng lực theo chủ đề
          </h2>
          <RadarChart data={overview.radarChart} />
        </Card>

        {/* Progress chart */}
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <svg className="h-5 w-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
            Tiến bộ theo thời gian
          </h2>
          <ProgressChart data={progressData} />
        </Card>
      </div>

      {/* Topic scores */}
      {overview.topicScores && overview.topicScores.length > 0 && (
        <Card className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-5 flex items-center gap-2">
            <svg className="h-5 w-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Điểm theo chủ đề
          </h2>
          <div className="space-y-5">
            {overview.topicScores.map((ts, idx) => {
              const barColor =
                ts.percentage >= 70
                  ? 'bg-gradient-to-r from-green-500 to-emerald-400'
                  : ts.percentage >= 50
                    ? 'bg-gradient-to-r from-yellow-500 to-amber-400'
                    : 'bg-gradient-to-r from-red-500 to-rose-400';
              const textColor =
                ts.percentage >= 70
                  ? 'text-green-700'
                  : ts.percentage >= 50
                    ? 'text-yellow-700'
                    : 'text-red-700';

              return (
                <div key={idx}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium text-gray-700">{ts.topicName}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400">
                        {ts.correct}/{ts.total} đúng
                      </span>
                      <span className={`text-sm font-bold ${textColor} min-w-[3rem] text-right`}>
                        {ts.percentage.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <div className="h-3 w-full rounded-full bg-gray-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor} transition-all duration-700 ease-out`}
                      style={{ width: `${ts.percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Weak topics */}
      {overview.weakTopics && overview.weakTopics.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            Điểm yếu cần cải thiện
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {overview.weakTopics.map((topic: WeakTopic, idx: number) => (
              <WeaknessCard key={idx} topic={topic} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

'use client';
import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { useAuthStore } from '@/stores/authStore';
import api from '@/lib/api';
import Link from 'next/link';
import { Spinner } from '@/components/ui/Spinner';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics/overview')
      .then(r => setStats(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Xin chào, {user?.username}!</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <p className="text-sm text-gray-500">Tổng đề đã thi</p>
          <p className="text-3xl font-bold text-primary-600">{stats?.totalExams || 0}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">Điểm trung bình</p>
          <p className="text-3xl font-bold text-primary-600">{stats?.averageScore?.toFixed(1) || 0}%</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">Điểm cao nhất</p>
          <p className="text-3xl font-bold text-green-600">{stats?.bestScore?.toFixed(1) || 0}%</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">Thời gian luyện thi</p>
          <p className="text-3xl font-bold text-indigo-600">{stats?.totalTimeSpentMin || 0} phút</p>
        </Card>
      </div>
      <div className="flex gap-4">
        <Link href="/exams" className="inline-block px-6 py-3 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700">Làm đề thi</Link>
        <Link href="/analytics" className="inline-block px-6 py-3 border-2 border-primary-600 text-primary-600 rounded-lg font-medium hover:bg-primary-50">Xem phân tích</Link>
      </div>
    </div>
  );
}

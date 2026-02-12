'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import Link from 'next/link';

interface AdminStats {
  totalUsers: number;
  totalQuestions: number;
  totalExams: number;
  totalSessions: number;
  recentUsers: { id: number; username: string; email: string; createdAt: string }[];
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/admin/stats').catch(() => ({ data: { data: null } })),
      api.get('/admin/users?page=0&size=5&sort=createdAt,desc').catch(() => ({ data: { data: { content: [] } } })),
    ])
      .then(([statsRes, usersRes]) => {
        const s = statsRes.data.data;
        const users = usersRes.data.data?.content || [];
        setStats({
          totalUsers: s?.totalUsers || 0,
          totalQuestions: s?.totalQuestions || 0,
          totalExams: s?.totalExams || 0,
          totalSessions: s?.totalSessions || 0,
          recentUsers: users,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  const statCards = [
    { label: 'Người dùng', value: stats?.totalUsers || 0, color: 'text-blue-600', bg: 'bg-blue-50', href: '/admin/users' },
    { label: 'Câu hỏi', value: stats?.totalQuestions || 0, color: 'text-emerald-600', bg: 'bg-emerald-50', href: '/admin/questions' },
    { label: 'Đề thi', value: stats?.totalExams || 0, color: 'text-indigo-600', bg: 'bg-indigo-50', href: '/admin/exams' },
    { label: 'Lượt thi', value: stats?.totalSessions || 0, color: 'text-amber-600', bg: 'bg-amber-50', href: '#' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Bảng điều khiển quản trị</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <p className="text-sm text-gray-500">{s.label}</p>
              <p className={`text-3xl font-bold ${s.color} mt-1`}>{s.value.toLocaleString()}</p>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Thao tác nhanh</h2>
          <div className="space-y-2">
            <Link href="/admin/questions?action=create" className="block px-4 py-3 rounded-lg bg-primary-50 text-primary-700 font-medium hover:bg-primary-100 transition-colors">
              + Thêm câu hỏi mới
            </Link>
            <Link href="/admin/exams?action=create" className="block px-4 py-3 rounded-lg bg-indigo-50 text-indigo-700 font-medium hover:bg-indigo-100 transition-colors">
              + Tạo đề thi mới
            </Link>
          </div>
        </Card>

        {/* Recent users */}
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Người dùng mới</h2>
          {stats?.recentUsers && stats.recentUsers.length > 0 ? (
            <div className="space-y-3">
              {stats.recentUsers.map((u) => (
                <div key={u.id} className="flex items-center justify-between text-sm">
                  <div>
                    <span className="font-medium text-gray-900">{u.username}</span>
                    <span className="text-gray-400 ml-2">{u.email}</span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(u.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">Chưa có người dùng</p>
          )}
        </Card>
      </div>
    </div>
  );
}

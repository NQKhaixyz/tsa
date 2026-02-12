'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { useAuthStore } from '@/stores/authStore';
import Link from 'next/link';

export default function ProfilePage() {
  const { user: authUser } = useAuthStore();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/user/profile')
      .then(r => setProfile(r.data.data))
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

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-gray-500 text-lg">Không thể tải thông tin hồ sơ</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Hồ sơ cá nhân</h1>
      <Card>
        <div className="space-y-5">
          <div>
            <span className="text-sm text-gray-500">Tên đăng nhập</span>
            <p className="font-medium text-gray-900 mt-0.5">{profile.username}</p>
          </div>
          <div className="border-t border-gray-100 pt-4">
            <span className="text-sm text-gray-500">Email</span>
            <p className="font-medium text-gray-900 mt-0.5">{profile.email}</p>
          </div>
          <div className="border-t border-gray-100 pt-4">
            <span className="text-sm text-gray-500">Họ và tên</span>
            <p className="font-medium text-gray-900 mt-0.5">{profile.fullName || 'Chưa cập nhật'}</p>
          </div>
          <div className="border-t border-gray-100 pt-4">
            <span className="text-sm text-gray-500">Gói dịch vụ</span>
            <div className="mt-1">
              <Badge variant={profile.subscriptionType === 'PREMIUM' ? 'success' : 'default'}>
                {profile.subscriptionType === 'PREMIUM' ? 'Premium' : 'Miễn phí'}
              </Badge>
            </div>
          </div>
          <div className="border-t border-gray-100 pt-4">
            <span className="text-sm text-gray-500">Số dư</span>
            <p className="font-medium text-gray-900 mt-0.5">{profile.balance?.toLocaleString()} Xu</p>
          </div>
          <div className="border-t border-gray-100 pt-4">
            <span className="text-sm text-gray-500">Số đề đã thi</span>
            <p className="font-medium text-gray-900 mt-0.5">{profile.totalExamsTaken}</p>
          </div>
          <div className="border-t border-gray-100 pt-4">
            <span className="text-sm text-gray-500">Ngày tham gia</span>
            <p className="font-medium text-gray-900 mt-0.5">
              {profile.createdAt
                ? new Date(profile.createdAt).toLocaleDateString('vi-VN', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                  })
                : 'Không rõ'}
            </p>
          </div>
        </div>
      </Card>

      {/* Quick actions */}
      <div className="mt-6 flex gap-3">
        <Link href="/payment">
          <Button variant="primary">Nạp Xu / Nâng cấp Premium</Button>
        </Link>
        <Link href="/exams">
          <Button variant="secondary">Làm đề thi</Button>
        </Link>
      </div>
    </div>
  );
}

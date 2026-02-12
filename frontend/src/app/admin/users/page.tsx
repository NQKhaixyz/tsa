'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { Input } from '@/components/ui/Input';

interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: string;
  subscriptionType: string;
  balance: number;
  totalExamsTaken: number;
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = { page, size: 20 };
      if (search.trim()) params.search = search.trim();
      const res = await api.get('/admin/users', { params });
      const data = res.data.data;
      setUsers(data.content || data || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = setTimeout(fetchUsers, 300);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const toggleRole = async (userId: number, currentRole: string) => {
    const newRole = currentRole === 'ADMIN' ? 'USER' : 'ADMIN';
    if (!confirm(`Bạn có chắc muốn đổi vai trò thành ${newRole}?`)) return;
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Lỗi khi cập nhật vai trò');
    }
  };

  const toggleSubscription = async (userId: number, current: string) => {
    const newSub = current === 'PREMIUM' ? 'FREE' : 'PREMIUM';
    try {
      await api.patch(`/admin/users/${userId}/subscription`, { subscriptionType: newSub });
      fetchUsers();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Lỗi khi cập nhật gói');
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý người dùng</h1>
          <p className="text-sm text-gray-500 mt-1">Xem và quản lý tất cả người dùng</p>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4 max-w-sm">
        <Input
          placeholder="Tìm kiếm theo tên hoặc email..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
        />
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : users.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-gray-500">{search ? 'Không tìm thấy người dùng phù hợp' : 'Chưa có người dùng nào'}</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">ID</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Tên đăng nhập</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Email</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Họ tên</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Vai trò</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Gói</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Số dư</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Đề thi</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Ngày tạo</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-500">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-400">#{u.id}</td>
                    <td className="px-4 py-3 font-medium text-gray-900">{u.username}</td>
                    <td className="px-4 py-3 text-gray-600">{u.email}</td>
                    <td className="px-4 py-3 text-gray-600">{u.fullName || '—'}</td>
                    <td className="px-4 py-3">
                      <Badge variant={u.role === 'ADMIN' ? 'danger' : 'default'}>{u.role}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={u.subscriptionType === 'PREMIUM' ? 'success' : 'default'}>
                        {u.subscriptionType === 'PREMIUM' ? 'Premium' : 'Free'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{u.balance?.toLocaleString()} Xu</td>
                    <td className="px-4 py-3 text-gray-600">{u.totalExamsTaken}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs">
                      {new Date(u.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-4 py-3 text-right space-x-1">
                      <Button size="sm" variant="ghost" onClick={() => toggleRole(u.id, u.role)}>
                        {u.role === 'ADMIN' ? 'Bỏ Admin' : 'Làm Admin'}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => toggleSubscription(u.id, u.subscriptionType)}>
                        {u.subscriptionType === 'PREMIUM' ? 'Hạ Free' : 'Nâng Premium'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Trước</Button>
          <span className="text-sm text-gray-500">Trang {page + 1} / {totalPages}</span>
          <Button variant="secondary" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)}>Tiếp</Button>
        </div>
      )}
    </div>
  );
}

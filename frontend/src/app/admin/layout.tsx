'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';

const adminNav = [
  { href: '/admin/dashboard', label: 'Bảng điều khiển', icon: '📊' },
  { href: '/admin/questions', label: 'Câu hỏi', icon: '❓' },
  { href: '/admin/exams', label: 'Đề thi', icon: '📝' },
  { href: '/admin/users', label: 'Người dùng', icon: '👥' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAdmin, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, isAdmin, router]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <Link href="/admin/dashboard" className="text-xl font-bold text-primary-600">
                TSA Master
              </Link>
              <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                Quản trị
              </span>
            </div>
            <Link href="/dashboard" className="text-sm text-gray-500 hover:text-gray-700">
              ← Quay lại trang chính
            </Link>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-4rem)] pt-6">
          <nav className="px-4 space-y-1">
            {adminNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  pathname === item.href || pathname.startsWith(item.href + '/')
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-50'
                )}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

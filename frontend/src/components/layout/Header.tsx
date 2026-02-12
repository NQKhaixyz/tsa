'use client';
import Link from 'next/link';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';

export function Header() {
  const { user, logout, isAuthenticated } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/dashboard" className="text-xl font-bold text-primary-600">TSA Master</Link>
          <div className="flex items-center gap-4">
            {isAuthenticated() ? (
              <>
                <span className="text-sm text-gray-600">Xin chào, {user?.username}</span>
                <Button variant="ghost" size="sm" onClick={handleLogout}>Đăng xuất</Button>
              </>
            ) : (
              <Link href="/login"><Button size="sm">Đăng nhập</Button></Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

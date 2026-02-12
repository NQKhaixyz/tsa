'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';

const navItems = [
  { href: '/dashboard', label: 'Bảng điều khiển', icon: '\u{1F4CA}' },
  { href: '/exams', label: 'Đề thi', icon: '\u{1F4DD}' },
  { href: '/analytics', label: 'Phân tích', icon: '\u{1F4C8}' },
  { href: '/payment', label: 'Nạp Xu', icon: '\u{1F4B0}' },
  { href: '/profile', label: 'Hồ sơ', icon: '\u{1F464}' },
];

const adminItems = [
  { href: '/admin/dashboard', label: 'Quản trị', icon: '\u{2699}\u{FE0F}' },
];

export function Sidebar() {
  const pathname = usePathname();
  const { isAdmin } = useAuthStore();

  const items = isAdmin() ? [...navItems, ...adminItems] : navItems;

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen pt-6">
      <nav className="px-4 space-y-1">
        {items.map((item) => (
          <Link key={item.href} href={item.href}
            className={cn('flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
              pathname === item.href || pathname.startsWith(item.href + '/')
                ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50')}>
            <span>{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

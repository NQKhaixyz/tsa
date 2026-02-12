'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';

export function useAuth(requireAuth = true) {
  const router = useRouter();
  const { token, user, isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (requireAuth && !isAuthenticated()) {
      router.push('/login');
    }
  }, [requireAuth, isAuthenticated, router]);

  return { token, user, isAuthenticated: isAuthenticated() };
}

export function useAdminAuth() {
  const router = useRouter();
  const { user, isAuthenticated, isAdmin } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    } else if (!isAdmin()) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, isAdmin, router]);

  return { user, isAdmin: isAdmin() };
}

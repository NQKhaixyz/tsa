'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const loginSchema = z.object({
  usernameOrEmail: z.string().min(1, 'Bắt buộc'),
  password: z.string().min(1, 'Bắt buộc'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/login', data);
      const { accessToken, user } = response.data.data;
      setAuth(accessToken, user);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đăng nhập thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-sm border p-8">
        <h1 className="text-2xl font-bold text-center mb-6">Đăng nhập</h1>
        {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Tên đăng nhập hoặc email" {...register('usernameOrEmail')} error={errors.usernameOrEmail?.message} placeholder="Tên đăng nhập hoặc email" />
          <Input label="Mật khẩu" type="password" {...register('password')} error={errors.password?.message} placeholder="••••••••" />
          <Button type="submit" className="w-full" loading={loading}>{loading ? 'Đang xử lý...' : 'Đăng nhập'}</Button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600">
          Chưa có tài khoản? <Link href="/register" className="text-primary-600 hover:underline font-medium">Đăng ký</Link>
        </p>
      </div>
    </div>
  );
}

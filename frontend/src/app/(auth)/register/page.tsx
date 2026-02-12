'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const registerSchema = z.object({
  username: z.string().min(3, 'Tối thiểu 3 ký tự').max(50).regex(/^[a-zA-Z0-9_]+$/, 'Chỉ cho phép chữ cái, số và dấu gạch dưới'),
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(8, 'Tối thiểu 8 ký tự'),
  confirmPassword: z.string(),
  fullName: z.string().max(100).optional(),
}).refine(data => data.password === data.confirmPassword, { message: 'Mật khẩu không khớp', path: ['confirmPassword'] });

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setLoading(true);
    setError(null);
    try {
      await api.post('/auth/register', {
        username: data.username,
        email: data.email,
        password: data.password,
        fullName: data.fullName,
      });
      router.push('/login?registered=true');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đăng ký thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-sm border p-8">
        <h1 className="text-2xl font-bold text-center mb-6">Đăng ký tài khoản</h1>
        {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Tên đăng nhập" {...register('username')} error={errors.username?.message} placeholder="username" />
          <Input label="Email" type="email" {...register('email')} error={errors.email?.message} placeholder="email@example.com" />
          <Input label="Họ và tên" {...register('fullName')} error={errors.fullName?.message} placeholder="Nguyễn Văn A" />
          <Input label="Mật khẩu" type="password" {...register('password')} error={errors.password?.message} placeholder="••••••••" />
          <Input label="Xác nhận mật khẩu" type="password" {...register('confirmPassword')} error={errors.confirmPassword?.message} placeholder="••••••••" />
          <Button type="submit" className="w-full" loading={loading}>{loading ? 'Đang xử lý...' : 'Đăng ký'}</Button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600">
          Đã có tài khoản? <Link href="/login" className="text-primary-600 hover:underline font-medium">Đăng nhập</Link>
        </p>
      </div>
    </div>
  );
}

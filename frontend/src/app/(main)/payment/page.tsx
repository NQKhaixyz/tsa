'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { useAuthStore } from '@/stores/authStore';
import { cn } from '@/lib/utils';

interface Plan {
  id: string;
  name: string;
  duration: string;
  price: number;
  priceLabel: string;
  savings?: string;
  popular?: boolean;
}

const PLANS: Plan[] = [
  {
    id: '1month',
    name: 'Premium 1 tháng',
    duration: '1 tháng',
    price: 49000,
    priceLabel: '49,000đ',
  },
  {
    id: '6months',
    name: 'Premium 6 tháng',
    duration: '6 tháng',
    price: 199000,
    priceLabel: '199,000đ',
    savings: 'Tiết kiệm 40%',
    popular: true,
  },
  {
    id: '12months',
    name: 'Premium 12 tháng',
    duration: '12 tháng',
    price: 349000,
    priceLabel: '349,000đ',
    savings: 'Tiết kiệm 50%',
  },
];

const QUICK_AMOUNTS = [50000, 100000, 200000];

interface Transaction {
  id: number;
  description: string;
  amount: number;
  status: string;
  createdAt: string;
}

export default function PaymentPage() {
  const { user } = useAuthStore();
  const [balance, setBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState<number | null>(null);

  useEffect(() => {
    api
      .get('/user/balance')
      .then((r) => {
        const data = r.data.data;
        setBalance(data?.balance ?? 0);
        setTransactions(data?.transactions ?? []);
      })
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

  const transferContent = selectedPlan
    ? `TSA ${user?.username?.toUpperCase() || 'USER'} PREMIUM ${selectedPlan.toUpperCase()}`
    : depositAmount
      ? `TSA ${user?.username?.toUpperCase() || 'USER'} NAP ${depositAmount}`
      : `TSA ${user?.username?.toUpperCase() || 'USER'} NAP`;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Nạp Xu & Premium</h1>
        <p className="text-gray-500 mt-1">Nâng cấp tài khoản để truy cập toàn bộ đề thi</p>
      </div>

      {/* Balance card */}
      <Card className="mb-8 bg-gradient-to-br from-indigo-500 to-blue-600 text-white border-0 shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-indigo-100 text-sm font-medium">Số dư hiện tại</p>
            <p className="text-4xl font-bold mt-1">{balance.toLocaleString()} Xu</p>
            <div className="flex items-center gap-2 mt-3">
              <Badge
                variant={user?.subscriptionType === 'PREMIUM' ? 'success' : 'default'}
                className={
                  user?.subscriptionType === 'PREMIUM'
                    ? 'bg-emerald-400/20 text-emerald-100 border border-emerald-300/30'
                    : 'bg-white/20 text-white border border-white/30'
                }
              >
                {user?.subscriptionType === 'PREMIUM' ? 'Premium' : 'Free'}
              </Badge>
              <span className="text-indigo-200 text-sm">{user?.email}</span>
            </div>
          </div>
          <div className="hidden sm:block">
            <svg className="h-20 w-20 text-white/10" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1.41 16.09V20h-2.67v-1.93c-1.71-.36-3.16-1.46-3.27-3.4h1.96c.1 1.05.82 1.87 2.65 1.87 1.96 0 2.4-.98 2.4-1.59 0-.83-.44-1.61-2.67-2.14-2.48-.6-4.18-1.62-4.18-3.67 0-1.72 1.39-2.84 3.11-3.21V4h2.67v1.95c1.86.45 2.79 1.86 2.85 3.39H14.3c-.05-1.11-.64-1.87-2.22-1.87-1.5 0-2.4.68-2.4 1.64 0 .84.65 1.39 2.67 1.94s4.18 1.36 4.18 3.85c0 1.91-1.39 2.91-3.12 3.19z" />
            </svg>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Premium plans */}
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <svg className="h-5 w-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
            Gói Premium
          </h2>
          <div className="space-y-3">
            {PLANS.map((plan) => (
              <button
                key={plan.id}
                type="button"
                onClick={() => {
                  setSelectedPlan(plan.id);
                  setDepositAmount(null);
                }}
                className={cn(
                  'w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all text-left',
                  selectedPlan === plan.id
                    ? 'border-indigo-500 bg-indigo-50 shadow-sm'
                    : plan.popular
                      ? 'border-indigo-200 bg-indigo-50/50 hover:border-indigo-300'
                      : 'border-gray-200 hover:border-gray-300',
                )}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'h-5 w-5 rounded-full border-2 flex items-center justify-center',
                      selectedPlan === plan.id ? 'border-indigo-600' : 'border-gray-300',
                    )}
                  >
                    {selectedPlan === plan.id && (
                      <div className="h-2.5 w-2.5 rounded-full bg-indigo-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{plan.duration}</p>
                    {plan.savings && (
                      <Badge variant="success" className="mt-1">
                        {plan.savings}
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-gray-900">{plan.priceLabel}</p>
                  {plan.popular && (
                    <span className="text-xs text-indigo-600 font-medium">Phổ biến nhất</span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </Card>

        {/* Xu deposit */}
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <svg className="h-5 w-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Nạp Xu nhanh
          </h2>
          <div className="grid grid-cols-3 gap-3 mb-4">
            {QUICK_AMOUNTS.map((amount) => (
              <button
                key={amount}
                type="button"
                onClick={() => {
                  setDepositAmount(amount);
                  setSelectedPlan(null);
                }}
                className={cn(
                  'rounded-xl border-2 p-4 text-center transition-all',
                  depositAmount === amount
                    ? 'border-indigo-500 bg-indigo-50 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300',
                )}
              >
                <p className="text-lg font-bold text-gray-900">
                  {(amount / 1000).toFixed(0)}K
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {amount.toLocaleString()}đ
                </p>
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400 text-center">
            1,000đ = 1 Xu &middot; Xu dùng để mua đề thi lẻ
          </p>
        </Card>
      </div>

      {/* Bank transfer instructions */}
      <Card className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <svg className="h-5 w-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
          </svg>
          Hướng dẫn thanh toán
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Bank info */}
          <div className="rounded-xl bg-gray-50 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Ngân hàng</span>
              <span className="text-sm font-semibold text-gray-900">Vietcombank</span>
            </div>
            <div className="border-t border-gray-200" />
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Số tài khoản</span>
              <span className="text-sm font-mono font-semibold text-gray-900">1234567890</span>
            </div>
            <div className="border-t border-gray-200" />
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">Chủ tài khoản</span>
              <span className="text-sm font-semibold text-gray-900">NGUYEN ANH KHAI</span>
            </div>
          </div>

          {/* QR Code placeholder */}
          <div className="flex flex-col items-center justify-center rounded-xl bg-gray-50 p-5">
            <div className="h-40 w-40 rounded-lg bg-white border-2 border-dashed border-gray-300 flex items-center justify-center mb-3">
              <div className="text-center">
                <svg className="h-12 w-12 text-gray-300 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75zM6.75 16.5h.75v.75h-.75v-.75zM16.5 6.75h.75v.75h-.75v-.75zM13.5 13.5h.75v.75h-.75v-.75zM13.5 19.5h.75v.75h-.75v-.75zM19.5 13.5h.75v.75h-.75v-.75zM19.5 19.5h.75v.75h-.75v-.75zM16.5 16.5h.75v.75h-.75v-.75z" />
                </svg>
                <p className="text-xs text-gray-400">QR Code</p>
              </div>
            </div>
            <p className="text-xs text-gray-400">Quét mã để chuyển khoản nhanh</p>
          </div>
        </div>

        {/* Transfer content */}
        <div className="mt-5 rounded-xl bg-yellow-50 border border-yellow-200 p-4">
          <div className="flex items-start gap-2">
            <svg className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="text-sm font-semibold text-yellow-800 mb-1">
                Nội dung chuyển khoản (bắt buộc):
              </p>
              <div className="flex items-center gap-2">
                <code className="rounded-md bg-white px-3 py-1.5 text-sm font-mono text-yellow-900 border border-yellow-300">
                  {transferContent}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(transferContent);
                  }}
                  className="rounded-md bg-yellow-100 p-1.5 text-yellow-700 hover:bg-yellow-200 transition-colors"
                  title="Copy"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </button>
              </div>
              <p className="text-xs text-yellow-600 mt-2">
                Xu sẽ được cộng tự động trong 5-15 phút sau khi chuyển khoản thành công.
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Transaction history */}
      {transactions.length > 0 && (
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <svg className="h-5 w-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Lịch sử giao dịch
          </h2>
          <div className="divide-y divide-gray-100">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'h-9 w-9 rounded-full flex items-center justify-center',
                      tx.amount > 0 ? 'bg-green-100' : 'bg-red-100',
                    )}
                  >
                    {tx.amount > 0 ? (
                      <svg className="h-4 w-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                      </svg>
                    ) : (
                      <svg className="h-4 w-4 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{tx.description}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(tx.createdAt).toLocaleDateString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={cn(
                      'text-sm font-bold',
                      tx.amount > 0 ? 'text-green-600' : 'text-red-600',
                    )}
                  >
                    {tx.amount > 0 ? '+' : ''}
                    {tx.amount.toLocaleString()} Xu
                  </p>
                  <Badge
                    variant={
                      tx.status === 'COMPLETED'
                        ? 'success'
                        : tx.status === 'PENDING'
                          ? 'warning'
                          : 'danger'
                    }
                  >
                    {tx.status === 'COMPLETED'
                      ? 'Hoàn thành'
                      : tx.status === 'PENDING'
                        ? 'Đang xử lý'
                        : tx.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Empty transaction state */}
      {transactions.length === 0 && (
        <Card className="text-center py-8">
          <svg className="h-12 w-12 text-gray-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2zM10 8.5a.5.5 0 11-1 0 .5.5 0 011 0zm5 5a.5.5 0 11-1 0 .5.5 0 011 0z" />
          </svg>
          <p className="text-gray-500">Chưa có giao dịch nào</p>
        </Card>
      )}
    </div>
  );
}

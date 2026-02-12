'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import type { ExamListItem } from '@/types/exam';
import { ExamCard } from '@/components/exam/ExamCard';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';

type ExamTypeFilter = 'ALL' | 'TSA' | 'HSA';
type PriceFilter = 'ALL' | 'FREE' | 'PREMIUM';

export default function ExamsPage() {
  const [exams, setExams] = useState<ExamListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<ExamTypeFilter>('ALL');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('ALL');

  const fetchExams = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number | boolean> = { page: 0, size: 50 };
      if (typeFilter !== 'ALL') params.type = typeFilter;
      if (priceFilter === 'FREE') params.free = true;
      if (priceFilter === 'PREMIUM') params.free = false;

      const res = await api.get('/exams', { params });
      setExams(res.data.data?.content || res.data.data || []);
    } catch {
      setExams([]);
    } finally {
      setLoading(false);
    }
  }, [typeFilter, priceFilter]);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  const typeFilters: { key: ExamTypeFilter; label: string }[] = [
    { key: 'ALL', label: 'Tất cả' },
    { key: 'TSA', label: 'TSA' },
    { key: 'HSA', label: 'HSA' },
  ];

  const priceFilters: { key: PriceFilter; label: string }[] = [
    { key: 'ALL', label: 'Tất cả' },
    { key: 'FREE', label: 'Miễn phí' },
    { key: 'PREMIUM', label: 'Premium' },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Đề thi</h1>
        <p className="text-gray-500 mt-1">Chọn đề thi để luyện tập và kiểm tra năng lực</p>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-4">
        {/* Type filter */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-500 mr-1">Loại:</span>
          {typeFilters.map((f) => (
            <Button
              key={f.key}
              variant={typeFilter === f.key ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTypeFilter(f.key)}
            >
              {f.label}
            </Button>
          ))}
        </div>

        {/* Price filter */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-500 mr-1">Giá:</span>
          {priceFilters.map((f) => (
            <Button
              key={f.key}
              variant={priceFilter === f.key ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setPriceFilter(f.key)}
            >
              {f.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      )}

      {/* Exam grid */}
      {!loading && exams.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {exams.map((exam) => (
            <ExamCard key={exam.id} exam={exam} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && exams.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <svg className="h-16 w-16 text-gray-300 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p className="text-gray-500 text-lg font-medium">Chưa có đề thi nào</p>
          <p className="text-gray-400 text-sm mt-1">Thử thay đổi bộ lọc hoặc quay lại sau</p>
        </div>
      )}
    </div>
  );
}

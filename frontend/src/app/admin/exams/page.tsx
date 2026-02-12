'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';

interface Exam {
  id: number;
  title: string;
  description: string;
  examType: string;
  duration: number;
  totalQuestions: number;
  price: number;
  isFree: boolean;
  status: string;
  createdAt: string;
}

const EMPTY_FORM = {
  title: '',
  description: '',
  examType: 'TSA',
  duration: 90,
  price: 0,
  isFree: true,
  status: 'DRAFT',
  questionIds: [] as number[],
};

export default function AdminExamsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [availableQuestions, setAvailableQuestions] = useState<{ id: number; content: string; topicName: string }[]>([]);

  const fetchExams = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/exams', { params: { page, size: 20 } });
      const data = res.data.data;
      setExams(data.content || data || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      setExams([]);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  const fetchQuestions = async () => {
    try {
      const res = await api.get('/admin/questions', { params: { page: 0, size: 500 } });
      setAvailableQuestions(
        (res.data.data.content || []).map((q: any) => ({
          id: q.id,
          content: q.content.substring(0, 80),
          topicName: q.topicName,
        }))
      );
    } catch {
      setAvailableQuestions([]);
    }
  };

  const openCreate = async () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    await fetchQuestions();
    setShowModal(true);
  };

  const openEdit = async (exam: Exam) => {
    setEditingId(exam.id);
    await fetchQuestions();
    try {
      const res = await api.get(`/admin/exams/${exam.id}`);
      const detail = res.data.data;
      setForm({
        title: detail.title,
        description: detail.description || '',
        examType: detail.examType,
        duration: detail.duration,
        price: detail.price || 0,
        isFree: detail.isFree,
        status: detail.status || 'DRAFT',
        questionIds: detail.questionIds || [],
      });
    } catch {
      setForm({
        title: exam.title,
        description: '',
        examType: exam.examType,
        duration: exam.duration,
        price: exam.price,
        isFree: exam.isFree,
        status: exam.status,
        questionIds: [],
      });
    }
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        examType: form.examType,
        duration: form.duration,
        price: form.isFree ? 0 : form.price,
        isFree: form.isFree,
        status: form.status,
        questionIds: form.questionIds,
      };
      if (editingId) {
        await api.put(`/admin/exams/${editingId}`, payload);
      } else {
        await api.post('/admin/exams', payload);
      }
      setShowModal(false);
      fetchExams();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Lỗi khi lưu đề thi');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/admin/exams/${id}`);
      setDeleteConfirm(null);
      fetchExams();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Lỗi khi xóa');
    }
  };

  const toggleQuestion = (qId: number) => {
    setForm((prev) => ({
      ...prev,
      questionIds: prev.questionIds.includes(qId)
        ? prev.questionIds.filter((id) => id !== qId)
        : [...prev.questionIds, qId],
    }));
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý đề thi</h1>
          <p className="text-sm text-gray-500 mt-1">Tạo và quản lý các đề thi TSA, HSA</p>
        </div>
        <Button onClick={openCreate}>+ Tạo đề thi</Button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : exams.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-gray-500">Chưa có đề thi nào</p>
          <Button className="mt-4" onClick={openCreate}>Tạo đề thi đầu tiên</Button>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">ID</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Tên đề thi</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Loại</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Thời gian</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Câu hỏi</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Giá</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Trạng thái</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-500">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {exams.map((exam) => (
                  <tr key={exam.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-400">#{exam.id}</td>
                    <td className="px-4 py-3 font-medium text-gray-900 max-w-xs truncate">{exam.title}</td>
                    <td className="px-4 py-3">
                      <Badge variant={exam.examType === 'TSA' ? 'info' : 'warning'}>{exam.examType}</Badge>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{exam.duration} phút</td>
                    <td className="px-4 py-3 text-gray-600">{exam.totalQuestions}</td>
                    <td className="px-4 py-3">
                      <Badge variant={exam.isFree ? 'success' : 'danger'}>
                        {exam.isFree ? 'Miễn phí' : `${exam.price?.toLocaleString()}đ`}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={exam.status === 'PUBLISHED' ? 'success' : 'default'}>
                        {exam.status === 'PUBLISHED' ? 'Đã xuất bản' : 'Bản nháp'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(exam)}>Sửa</Button>
                      <Button size="sm" variant="danger" onClick={() => setDeleteConfirm(exam.id)}>Xóa</Button>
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

      {/* Create/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingId ? 'Chỉnh sửa đề thi' : 'Tạo đề thi mới'}>
        <div className="space-y-4 max-h-[70vh] overflow-y-auto">
          <Input
            label="Tên đề thi *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="VD: Đề thi TSA mẫu số 1"
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
            <textarea
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm min-h-[60px]"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Mô tả ngắn về đề thi"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Loại đề thi</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={form.examType}
                onChange={(e) => setForm({ ...form, examType: e.target.value })}
              >
                <option value="TSA">TSA</option>
                <option value="HSA">HSA</option>
              </select>
            </div>
            <div>
              <Input
                label="Thời gian (phút)"
                type="number"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="DRAFT">Bản nháp</option>
                <option value="PUBLISHED">Đã xuất bản</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Miễn phí?</label>
              <div className="flex items-center gap-3 mt-2">
                <label className="flex items-center gap-1.5 text-sm">
                  <input type="radio" checked={form.isFree} onChange={() => setForm({ ...form, isFree: true, price: 0 })} />
                  Miễn phí
                </label>
                <label className="flex items-center gap-1.5 text-sm">
                  <input type="radio" checked={!form.isFree} onChange={() => setForm({ ...form, isFree: false })} />
                  Trả phí
                </label>
              </div>
            </div>
          </div>

          {!form.isFree && (
            <Input
              label="Giá (VNĐ)"
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
            />
          )}

          {/* Question selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Chọn câu hỏi ({form.questionIds.length} đã chọn)
            </label>
            <div className="border border-gray-200 rounded-lg max-h-48 overflow-y-auto">
              {availableQuestions.length === 0 ? (
                <p className="text-sm text-gray-400 p-3">Chưa có câu hỏi. Tạo câu hỏi trước.</p>
              ) : (
                availableQuestions.map((q) => (
                  <label
                    key={q.id}
                    className="flex items-start gap-2 px-3 py-2 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-0"
                  >
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={form.questionIds.includes(q.id)}
                      onChange={() => toggleQuestion(q.id)}
                    />
                    <div className="text-sm">
                      <span className="text-gray-400">#{q.id}</span>{' '}
                      <span className="text-gray-700">{q.content}</span>
                      <span className="text-xs text-gray-400 ml-1">({q.topicName})</span>
                    </div>
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>Hủy</Button>
            <Button className="flex-1" onClick={handleSave} loading={saving}>
              {saving ? 'Đang lưu...' : editingId ? 'Cập nhật' : 'Tạo mới'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete confirmation */}
      <Modal isOpen={deleteConfirm !== null} onClose={() => setDeleteConfirm(null)} title="Xác nhận xóa">
        <p className="text-sm text-gray-600 mb-4">Bạn có chắc chắn muốn xóa đề thi này? Hành động này không thể hoàn tác.</p>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setDeleteConfirm(null)}>Hủy</Button>
          <Button variant="danger" className="flex-1" onClick={() => deleteConfirm && handleDelete(deleteConfirm)}>Xóa</Button>
        </div>
      </Modal>
    </div>
  );
}

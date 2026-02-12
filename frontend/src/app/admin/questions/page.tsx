'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';

interface Question {
  id: number;
  content: string;
  type: string;
  difficultyLevel: number;
  options: string[];
  correctAnswer: string;
  explanation: string;
  imageUrl: string;
  topicId: number;
  topicName: string;
  subjectName: string;
  createdAt: string;
}

interface Topic {
  id: number;
  name: string;
  subjectName: string;
}

const EMPTY_FORM = {
  content: '',
  type: 'SINGLE_CHOICE',
  difficultyLevel: 3,
  options: ['', '', '', ''],
  correctAnswer: 'A',
  explanation: '',
  imageUrl: '',
  topicId: 0,
};

export default function AdminQuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [filterTopic, setFilterTopic] = useState<number | null>(null);

  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, any> = { page, size: 20 };
      if (filterTopic) params.topicId = filterTopic;
      const res = await api.get('/admin/questions', { params });
      const data = res.data.data;
      setQuestions(data.content || []);
      setTotalPages(data.totalPages || 0);
    } catch {
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  }, [page, filterTopic]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  useEffect(() => {
    api.get('/topics').then((r) => {
      setTopics(r.data.data || []);
    }).catch(() => {});
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, topicId: topics[0]?.id || 0 });
    setShowModal(true);
  };

  const openEdit = (q: Question) => {
    setEditingId(q.id);
    setForm({
      content: q.content,
      type: q.type,
      difficultyLevel: q.difficultyLevel,
      options: q.options.length >= 2 ? [...q.options] : ['', '', '', ''],
      correctAnswer: q.correctAnswer,
      explanation: q.explanation || '',
      imageUrl: q.imageUrl || '',
      topicId: q.topicId,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        content: form.content,
        type: form.type,
        difficultyLevel: form.difficultyLevel,
        options: form.options.filter((o) => o.trim() !== ''),
        correctAnswer: form.correctAnswer,
        explanation: form.explanation || null,
        imageUrl: form.imageUrl || null,
        topicId: form.topicId,
      };
      if (editingId) {
        await api.put(`/admin/questions/${editingId}`, payload);
      } else {
        await api.post('/admin/questions', payload);
      }
      setShowModal(false);
      fetchQuestions();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Lỗi khi lưu câu hỏi');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/admin/questions/${id}`);
      setDeleteConfirm(null);
      fetchQuestions();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Lỗi khi xóa');
    }
  };

  const updateOption = (idx: number, value: string) => {
    const newOpts = [...form.options];
    newOpts[idx] = value;
    setForm({ ...form, options: newOpts });
  };

  const difficultyLabel = (level: number) => {
    const labels: Record<number, string> = { 1: 'Rất dễ', 2: 'Dễ', 3: 'Trung bình', 4: 'Khó', 5: 'Rất khó' };
    return labels[level] || `${level}`;
  };

  const difficultyColor = (level: number) => {
    if (level <= 2) return 'success';
    if (level === 3) return 'warning';
    return 'danger';
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quản lý câu hỏi</h1>
          <p className="text-sm text-gray-500 mt-1">Tổng: {questions.length} câu hỏi</p>
        </div>
        <Button onClick={openCreate}>+ Thêm câu hỏi</Button>
      </div>

      {/* Filter */}
      <div className="mb-4 flex items-center gap-3">
        <span className="text-sm text-gray-500">Lọc theo chủ đề:</span>
        <select
          className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
          value={filterTopic || ''}
          onChange={(e) => { setFilterTopic(e.target.value ? Number(e.target.value) : null); setPage(0); }}
        >
          <option value="">Tất cả</option>
          {topics.map((t) => (
            <option key={t.id} value={t.id}>{t.subjectName} - {t.name}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-20"><Spinner size="lg" /></div>
      ) : questions.length === 0 ? (
        <Card className="text-center py-12">
          <p className="text-gray-500">Chưa có câu hỏi nào</p>
          <Button className="mt-4" onClick={openCreate}>Thêm câu hỏi đầu tiên</Button>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">ID</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Nội dung</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Chủ đề</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Loại</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Độ khó</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-500">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {questions.map((q) => (
                  <tr key={q.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-400">#{q.id}</td>
                    <td className="px-4 py-3 max-w-xs truncate text-gray-900">{q.content}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-gray-500">{q.subjectName}</span>
                      <br />
                      <span className="text-sm text-gray-700">{q.topicName}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="info">{q.type}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={difficultyColor(q.difficultyLevel) as any}>
                        {difficultyLabel(q.difficultyLevel)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(q)}>Sửa</Button>
                      <Button size="sm" variant="danger" onClick={() => setDeleteConfirm(q.id)}>Xóa</Button>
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
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingId ? 'Chỉnh sửa câu hỏi' : 'Thêm câu hỏi mới'}>
        <div className="space-y-4 max-h-[70vh] overflow-y-auto">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nội dung câu hỏi *</label>
            <textarea
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm min-h-[80px]"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Nhập nội dung câu hỏi (hỗ trợ LaTeX: $...$)"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Chủ đề *</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={form.topicId}
                onChange={(e) => setForm({ ...form, topicId: Number(e.target.value) })}
              >
                <option value={0}>-- Chọn chủ đề --</option>
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>{t.subjectName} - {t.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Loại câu hỏi</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="SINGLE_CHOICE">Trắc nghiệm một đáp án</option>
                <option value="MULTIPLE_CHOICE">Trắc nghiệm nhiều đáp án</option>
                <option value="TRUE_FALSE">Đúng/Sai</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Độ khó (1-5)</label>
            <input
              type="range" min={1} max={5}
              className="w-full"
              value={form.difficultyLevel}
              onChange={(e) => setForm({ ...form, difficultyLevel: Number(e.target.value) })}
            />
            <p className="text-xs text-gray-400 mt-1">{difficultyLabel(form.difficultyLevel)} ({form.difficultyLevel}/5)</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Đáp án</label>
            {form.options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2 mb-2">
                <span className="text-sm font-medium text-gray-500 w-6">{String.fromCharCode(65 + idx)}.</span>
                <input
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
                  value={opt}
                  onChange={(e) => updateOption(idx, e.target.value)}
                  placeholder={`Đáp án ${String.fromCharCode(65 + idx)}`}
                />
              </div>
            ))}
            {form.options.length < 8 && (
              <Button variant="ghost" size="sm" onClick={() => setForm({ ...form, options: [...form.options, ''] })}>
                + Thêm đáp án
              </Button>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Đáp án đúng *</label>
            <select
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
              value={form.correctAnswer}
              onChange={(e) => setForm({ ...form, correctAnswer: e.target.value })}
            >
              {form.options.map((_, idx) => (
                <option key={idx} value={String.fromCharCode(65 + idx)}>{String.fromCharCode(65 + idx)}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Giải thích</label>
            <textarea
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm min-h-[60px]"
              value={form.explanation}
              onChange={(e) => setForm({ ...form, explanation: e.target.value })}
              placeholder="Giải thích đáp án (tùy chọn)"
            />
          </div>

          <Input
            label="URL hình ảnh (tùy chọn)"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            placeholder="https://..."
          />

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
        <p className="text-sm text-gray-600 mb-4">Bạn có chắc chắn muốn xóa câu hỏi này? Hành động này không thể hoàn tác.</p>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setDeleteConfirm(null)}>Hủy</Button>
          <Button variant="danger" className="flex-1" onClick={() => deleteConfirm && handleDelete(deleteConfirm)}>Xóa</Button>
        </div>
      </Modal>
    </div>
  );
}

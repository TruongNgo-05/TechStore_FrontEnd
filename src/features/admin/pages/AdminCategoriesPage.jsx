import React, { useEffect, useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { DataTable } from '../../../components/data/DataTable';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { Modal } from '../../../components/feedback/Modal';
import { Checkbox } from '../../../components/forms/Checkbox';
import { Input } from '../../../components/forms/Input';
import { Select } from '../../../components/forms/Select';
import { useToast } from '../../../contexts/ToastContext';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { categoryService } from '../../../services/categoryService';

const ICON_OPTIONS = [
  { value: 'Laptop', label: 'Laptop' },
  { value: 'Cpu', label: 'CPU / PC Workstation' },
  { value: 'Monitor', label: 'Màn hình' },
  { value: 'Keyboard', label: 'Bàn phím & Gear' },
  { value: 'Headphones', label: 'Âm thanh & Studio' },
  { value: 'HardDrive', label: 'Lưu trữ & Linh kiện' },
];

export function AdminCategoriesPage() {
  useDocumentTitle('Quản lý Danh mục');
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', icon: 'Laptop', active: true });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const list = await categoryService.list({ includeInactive: true });
      setCategories(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '', icon: 'Laptop', active: true });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      description: cat.description || '',
      icon: cat.icon || 'Laptop',
      active: cat.active,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await categoryService.save({ id: editing?.id, ...form });
      toast.success(editing ? 'Đã cập nhật danh mục.' : 'Đã tạo danh mục mới.');
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await categoryService.remove(deleteTarget.id);
      toast.info(`Đã xóa danh mục "${deleteTarget.name}".`);
      setDeleteTarget(null);
      loadCategories();
    } catch (err) {
      toast.error(err.message);
      setDeleteTarget(null);
    }
  };

  const columns = [
    {
      key: 'name',
      title: 'Tên danh mục',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 700 }}>{row.name}</div>
          <div className="mono text-muted" style={{ fontSize: 'var(--text-xs)' }}>/{row.slug}</div>
        </div>
      ),
    },
    {
      key: 'description',
      title: 'Mô tả ngành hàng',
      render: (row) => <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>{row.description}</span>,
    },
    {
      key: 'productCount',
      title: 'Số sản phẩm',
      render: (row) => <Badge variant="accent">{row.productCount} thiết bị</Badge>,
    },
    {
      key: 'active',
      title: 'Trạng thái',
      render: (row) => <Badge variant={row.active ? 'success' : 'neutral'}>{row.active ? 'Hiển thị' : 'Đang ẩn'}</Badge>,
    },
    {
      key: 'actions',
      title: 'Thao tác',
      render: (row) => (
        <div className="flex gap-2">
          <button type="button" className="icon-btn" onClick={() => openEdit(row)} aria-label="Sửa">
            <Edit3 size={16} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setDeleteTarget(row)}
            style={{ color: 'var(--color-error)' }}
            aria-label="Xóa"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex-col gap-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Quản lý Danh mục thiết bị</h1>
          <p className="section-subtitle">Tổ chức cây ngành hàng hiển thị trên trang chủ và bộ lọc tìm kiếm</p>
        </div>
        <Button variant="primary" onClick={openCreate} leftIcon={<Plus size={16} />}>
          Thêm danh mục
        </Button>
      </div>

      <DataTable columns={columns} data={categories} loading={loading} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
      >
        <form onSubmit={handleSave} className="flex-col gap-4">
          <Input
            label="Tên danh mục"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <Select
            label="Biểu tượng đại diện"
            value={form.icon}
            onChange={(e) => setForm({ ...form, icon: e.target.value })}
            options={ICON_OPTIONS}
          />
          <Input
            label="Mô tả ngắn"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <Checkbox
            label="Hiển thị danh mục trên cửa hàng"
            checked={form.active}
            onChange={(e) => setForm({ ...form, active: e.target.checked })}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" variant="primary">
              Lưu danh mục
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Xóa danh mục?"
        message={`Xác nhận xóa danh mục "${deleteTarget?.name}"? (Chỉ cho phép xóa danh mục không chứa sản phẩm).`}
      />
    </div>
  );
}

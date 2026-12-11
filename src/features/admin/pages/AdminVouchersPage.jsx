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
import { voucherService } from '../../../services/voucherService';
import { formatCurrency, formatDate } from '../../../utils/formatters';

export function AdminVouchersPage() {
  useDocumentTitle('Quản lý Mã giảm giá');
  const toast = useToast();

  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [form, setForm] = useState({
    code: '',
    title: '',
    description: '',
    discountType: 'FIXED',
    discountValue: 500000,
    maxDiscount: 500000,
    minOrderAmount: 5000000,
    usageLimit: 100,
    expiresAt: '2027-06-30',
    active: true,
  });

  const loadVouchers = async () => {
    setLoading(true);
    try {
      const list = await voucherService.list();
      setVouchers(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVouchers();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      code: '',
      title: '',
      description: '',
      discountType: 'FIXED',
      discountValue: 500000,
      maxDiscount: 500000,
      minOrderAmount: 5000000,
      usageLimit: 100,
      expiresAt: '2027-06-30',
      active: true,
    });
    setModalOpen(true);
  };

  const openEdit = (v) => {
    setEditing(v);
    setForm({
      code: v.code,
      title: v.title,
      description: v.description || '',
      discountType: v.discountType,
      discountValue: v.discountValue,
      maxDiscount: v.maxDiscount,
      minOrderAmount: v.minOrderAmount,
      usageLimit: v.usageLimit,
      expiresAt: String(v.expiresAt || '').slice(0, 10),
      active: v.active,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await voucherService.save({
        id: editing?.id,
        ...form,
        expiresAt: new Date(`${form.expiresAt}T23:59:59.000Z`).toISOString(),
      });
      toast.success(editing ? 'Đã cập nhật mã ưu đãi.' : 'Đã tạo mã ưu đãi mới.');
      setModalOpen(false);
      loadVouchers();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await voucherService.remove(deleteTarget.id);
    toast.info(`Đã xóa mã ${deleteTarget.code}.`);
    setDeleteTarget(null);
    loadVouchers();
  };

  const columns = [
    {
      key: 'code',
      title: 'Mã Voucher',
      render: (row) => <Badge variant="accent">{row.code}</Badge>,
    },
    {
      key: 'title',
      title: 'Chương trình ưu đãi',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.title}</div>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>{row.description}</div>
        </div>
      ),
    },
    {
      key: 'discount',
      title: 'Mức giảm',
      render: (row) =>
        row.discountType === 'PERCENT' ? (
          <span className="mono">
            {row.discountValue}% (Tối đa {formatCurrency(row.maxDiscount)})
          </span>
        ) : (
          <span className="mono">{formatCurrency(row.discountValue)}</span>
        ),
    },
    {
      key: 'usage',
      title: 'Lượt dùng',
      render: (row) => (
        <span className="mono">
          {row.usedCount}/{row.usageLimit}
        </span>
      ),
    },
    {
      key: 'expiresAt',
      title: 'Hết hạn',
      render: (row) => <span style={{ fontSize: 'var(--text-xs)' }}>{formatDate(row.expiresAt)}</span>,
    },
    {
      key: 'active',
      title: 'Trạng thái',
      render: (row) => <Badge variant={row.active ? 'success' : 'error'}>{row.active ? 'Hoạt động' : 'Ngừng áp dụng'}</Badge>,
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
          <h1 className="section-title">Quản lý Mã giảm giá & Khuyến mãi</h1>
          <p className="section-subtitle">Thiết lập mã chiết khấu phần trăm hoặc giảm trực tiếp cho đơn hàng</p>
        </div>
        <Button variant="primary" onClick={openCreate} leftIcon={<Plus size={16} />}>
          Tạo mã ưu đãi
        </Button>
      </div>

      <DataTable columns={columns} data={vouchers} loading={loading} />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Chỉnh sửa mã ${editing.code}` : 'Tạo mã giảm giá mới'}
      >
        <form onSubmit={handleSave} className="flex-col gap-4">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 12 }}>
            <Input
              label="Mã Code"
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="VD: TECH2026"
            />
            <Input
              label="Tên chương trình"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Select
              label="Loại giảm giá"
              value={form.discountType}
              onChange={(e) => setForm({ ...form, discountType: e.target.value })}
              options={[
                { value: 'FIXED', label: 'Giảm tiền cố định (VNĐ)' },
                { value: 'PERCENT', label: 'Giảm theo phần trăm (%)' },
              ]}
            />
            <Input
              label={form.discountType === 'PERCENT' ? 'Phần trăm giảm (%)' : 'Số tiền giảm (VNĐ)'}
              type="number"
              required
              value={form.discountValue}
              onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input
              label="Giảm tối đa (VNĐ)"
              type="number"
              value={form.maxDiscount}
              onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
            />
            <Input
              label="Đơn tối thiểu (VNĐ)"
              type="number"
              value={form.minOrderAmount}
              onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input
              label="Giới hạn lượt sử dụng"
              type="number"
              value={form.usageLimit}
              onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
            />
            <Input
              label="Ngày hết hạn"
              type="date"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            />
          </div>

          <Input
            label="Mô tả điều kiện"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <Checkbox
            label="Kích hoạt mã giảm giá ngay"
            checked={form.active}
            onChange={(e) => setForm({ ...form, active: e.target.checked })}
          />

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" variant="primary">
              Lưu mã giảm giá
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Xóa mã giảm giá?"
        message={`Bạn có chắc muốn xóa mã "${deleteTarget?.code}"?`}
      />
    </div>
  );
}

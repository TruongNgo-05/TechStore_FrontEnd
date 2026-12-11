import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Modal } from '../../../components/feedback/Modal';
import { Checkbox } from '../../../components/forms/Checkbox';
import { Input } from '../../../components/forms/Input';
import { Select } from '../../../components/forms/Select';
import { validateProductForm } from '../../../utils/validators';

const PRODUCT_IMAGE_PRESETS = [
  { value: '/images/products/prod-01.svg', label: 'Laptop Workstation (Indigo)' },
  { value: '/images/products/prod-02.svg', label: 'Laptop Gaming OLED (Cyan)' },
  { value: '/images/products/prod-05.svg', label: 'PC Tower Custom RTX' },
  { value: '/images/products/prod-07.svg', label: 'Màn hình 4K Studio' },
  { value: '/images/products/prod-10.svg', label: 'Bàn phím cơ Custom' },
  { value: '/images/products/prod-12.svg', label: 'Chuột không dây Esports' },
  { value: '/images/products/prod-14.svg', label: 'Tai nghe Studio ANC' },
  { value: '/images/products/prod-16.svg', label: 'SSD NVMe Gen4/Gen5' },
];

export function ProductFormModal({ open, onClose, initialProduct = null, categories = [], onSave }) {
  const [form, setForm] = useState({
    name: '',
    sku: '',
    categoryId: '',
    brand: '',
    price: '',
    originalPrice: '',
    stock: 10,
    image: '/images/products/prod-01.svg',
    shortDescription: '',
    description: '',
    featured: false,
    hidden: false,
  });
  const [specRows, setSpecRows] = useState([
    { key: 'CPU', value: '' },
    { key: 'RAM', value: '' },
    { key: 'Bảo hành', value: '24 tháng chính hãng' },
  ]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (initialProduct) {
      setForm({
        name: initialProduct.name || '',
        sku: initialProduct.sku || '',
        categoryId: initialProduct.categoryId || categories[0]?.id || '',
        brand: initialProduct.brand || '',
        price: initialProduct.price || '',
        originalPrice: initialProduct.originalPrice || '',
        stock: initialProduct.stock ?? 0,
        image: initialProduct.images?.[0] || '/images/products/prod-01.svg',
        shortDescription: initialProduct.shortDescription || '',
        description: initialProduct.description || '',
        featured: Boolean(initialProduct.featured),
        hidden: initialProduct.status === 'HIDDEN',
      });
      const entries = Object.entries(initialProduct.specs || {});
      setSpecRows(entries.length ? entries.map(([key, value]) => ({ key, value })) : [{ key: 'Bảo hành', value: '24 tháng' }]);
    } else {
      setForm({
        name: '',
        sku: '',
        categoryId: categories[0]?.id || '',
        brand: '',
        price: '',
        originalPrice: '',
        stock: 10,
        image: '/images/products/prod-01.svg',
        shortDescription: '',
        description: '',
        featured: false,
        hidden: false,
      });
      setSpecRows([
        { key: 'CPU / Chipset', value: '' },
        { key: 'Bộ nhớ / Kết nối', value: '' },
        { key: 'Bảo hành', value: '24 tháng chính hãng' },
      ]);
    }
  }, [open, initialProduct, categories]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateProductForm(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const specsObj = {};
    for (const row of specRows) {
      if (row.key.trim() && row.value.trim()) {
        specsObj[row.key.trim()] = row.value.trim();
      }
    }

    setSaving(true);
    try {
      await onSave({
        id: initialProduct?.id,
        name: form.name,
        sku: form.sku,
        categoryId: form.categoryId,
        brand: form.brand,
        price: Number(form.price),
        originalPrice: Number(form.originalPrice) || Number(form.price),
        stock: Number(form.stock),
        images: [form.image],
        shortDescription: form.shortDescription,
        description: form.description,
        featured: form.featured,
        status: form.hidden ? 'HIDDEN' : 'ACTIVE',
        specs: specsObj,
        variants: initialProduct?.variants,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialProduct ? `Chỉnh sửa: ${initialProduct.name}` : 'Thêm thiết bị công nghệ mới'}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>
            Hủy bỏ
          </Button>
          <Button variant="primary" onClick={handleSubmit} loading={saving}>
            {initialProduct ? 'Lưu cập nhật' : 'Tạo sản phẩm'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex-col gap-4">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          <Input
            label="Tên sản phẩm"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            error={errors.name}
            placeholder="VD: MacBook Pro 14 M4 Pro"
          />
          <Input
            label="Mã SKU"
            required
            value={form.sku}
            onChange={(e) => setForm({ ...form, sku: e.target.value })}
            error={errors.sku}
            placeholder="VD: NX-MBP14-M4P"
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
          <Select
            label="Danh mục"
            required
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
            error={errors.categoryId}
          />
          <Input
            label="Thương hiệu"
            required
            value={form.brand}
            onChange={(e) => setForm({ ...form, brand: e.target.value })}
            error={errors.brand}
            placeholder="Apple, ASUS, Dell..."
          />
          <Select
            label="Hình minh họa sản phẩm"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            options={PRODUCT_IMAGE_PRESETS}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 14 }}>
          <Input
            label="Giá bán thực tế (VNĐ)"
            type="number"
            required
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            error={errors.price}
          />
          <Input
            label="Giá niêm yết gốc (VNĐ)"
            type="number"
            value={form.originalPrice}
            onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
            error={errors.originalPrice}
          />
          <Input
            label="Số lượng tồn kho"
            type="number"
            required
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            error={errors.stock}
          />
        </div>

        <Input
          label="Mô tả tóm tắt"
          value={form.shortDescription}
          onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
          placeholder="Điểm nổi bật về hiệu năng, màn hình, kết nối..."
        />

        <div className="form-field">
          <label className="form-label">Mô tả chi tiết sản phẩm</label>
          <textarea
            className="form-control"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        {/* Dynamic Technical Specs */}
        <div className="flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="form-label">Thông số kỹ thuật</span>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => setSpecRows([...specRows, { key: '', value: '' }])}
              leftIcon={<Plus size={13} />}
            >
              Thêm thông số
            </Button>
          </div>
          {specRows.map((row, idx) => (
            <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr auto', gap: 8 }}>
              <Input
                placeholder="Tên thông số (VD: GPU)"
                value={row.key}
                onChange={(e) => {
                  const next = [...specRows];
                  next[idx].key = e.target.value;
                  setSpecRows(next);
                }}
              />
              <Input
                placeholder="Giá trị (VD: RTX 4090 24GB)"
                value={row.value}
                onChange={(e) => {
                  const next = [...specRows];
                  next[idx].value = e.target.value;
                  setSpecRows(next);
                }}
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSpecRows(specRows.filter((_, i) => i !== idx))}
                aria-label="Xóa dòng thông số"
                style={{ color: 'var(--color-error)' }}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-6 flex-wrap">
          <Checkbox
            label="Hiển thị ở mục Sản phẩm Flagship nổi bật"
            checked={form.featured}
            onChange={(e) => setForm({ ...form, featured: e.target.checked })}
          />
          <Checkbox
            label="Tạm ẩn sản phẩm khỏi cửa hàng"
            checked={form.hidden}
            onChange={(e) => setForm({ ...form, hidden: e.target.checked })}
          />
        </div>
      </form>
    </Modal>
  );
}

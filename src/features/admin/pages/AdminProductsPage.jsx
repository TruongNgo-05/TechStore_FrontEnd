import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, PackagePlus, Plus, Search, Trash2 } from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { SmartImage } from '../../../components/common/SmartImage';
import { DataTable } from '../../../components/data/DataTable';
import { Pagination } from '../../../components/data/Pagination';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { Modal } from '../../../components/feedback/Modal';
import { Input } from '../../../components/forms/Input';
import { Select } from '../../../components/forms/Select';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { useDebounce } from '../../../hooks/useDebounce';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { categoryService } from '../../../services/categoryService';
import { productService } from '../../../services/productService';
import { formatCurrency } from '../../../utils/formatters';
import { ProductFormModal } from '../components/ProductFormModal';

const STOCK_STATUS_BADGE = {
  ACTIVE: { label: 'Đang bán', variant: 'success' },
  LOW_STOCK: { label: 'Sắp hết hàng', variant: 'warning' },
  OUT_OF_STOCK: { label: 'Hết hàng', variant: 'error' },
  HIDDEN: { label: 'Đang ẩn', variant: 'neutral' },
};

export function AdminProductsPage() {
  useDocumentTitle('Quản lý Sản phẩm & Tồn kho');
  const toast = useToast();
  const { isAdmin } = useAuth();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 240);
  const [categoryId, setCategoryId] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [categories, setCategories] = useState([]);
  const [result, setResult] = useState({ items: [], total: 0, page: 1, totalPages: 1, pageSize: 8 });
  const [loading, setLoading] = useState(true);

  // Modals
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [stockTarget, setStockTarget] = useState(null);
  const [stockInput, setStockInput] = useState(0);

  useEffect(() => {
    categoryService.list({ includeInactive: true }).then(setCategories);
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productService.list({
        search: debouncedSearch,
        categoryId,
        status: statusFilter,
        includeHidden: true,
        page,
        pageSize: 8,
      });
      setResult(res);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, categoryId, statusFilter, page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleSaveProduct = async (payload) => {
    try {
      await productService.save(payload);
      toast.success(payload.id ? 'Đã cập nhật sản phẩm thành công.' : 'Đã thêm sản phẩm mới vào kho.');
      loadProducts();
    } catch (err) {
      toast.error(err.message);
      throw err;
    }
  };

  const handleUpdateStock = async (e) => {
    e.preventDefault();
    if (!stockTarget) return;
    try {
      await productService.updateStock(stockTarget.id, stockInput);
      toast.success(`Đã cập nhật tồn kho "${stockTarget.name}" thành ${stockInput} chiếc.`);
      setStockTarget(null);
      loadProducts();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await productService.remove(deleteTarget.id);
    toast.info(`Đã xóa sản phẩm "${deleteTarget.name}".`);
    setDeleteTarget(null);
    loadProducts();
  };

  const columns = [
    {
      key: 'product',
      title: 'Thiết bị',
      render: (row) => (
        <div className="flex items-center gap-3">
          <SmartImage
            src={row.images?.[0]}
            alt={row.name}
            style={{ width: 52, height: 40, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
          />
          <div>
            <div style={{ fontWeight: 600, maxWidth: 280 }}>{row.name}</div>
            <div className="mono text-muted" style={{ fontSize: 'var(--text-xs)' }}>
              {row.sku} • {row.brand}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'categoryName',
      title: 'Danh mục',
      render: (row) => <span style={{ fontSize: 'var(--text-xs)' }}>{row.categoryName}</span>,
    },
    {
      key: 'price',
      title: 'Giá bán',
      render: (row) => <span className="mono" style={{ fontWeight: 700 }}>{formatCurrency(row.price)}</span>,
    },
    {
      key: 'stock',
      title: 'Tồn kho',
      render: (row) => (
        <button
          type="button"
          className="badge badge-neutral"
          style={{ cursor: 'pointer' }}
          onClick={() => {
            setStockTarget(row);
            setStockInput(row.stock);
          }}
          title="Nhấn để điều chỉnh nhanh tồn kho"
        >
          <PackagePlus size={13} /> {row.stock} chiếc
        </button>
      ),
    },
    {
      key: 'status',
      title: 'Trạng thái',
      render: (row) => {
        const meta = STOCK_STATUS_BADGE[row.status] || { label: row.status, variant: 'neutral' };
        return <Badge variant={meta.variant}>{meta.label}</Badge>;
      },
    },
    {
      key: 'actions',
      title: 'Thao tác',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setStockTarget(row);
              setStockInput(row.stock);
            }}
          >
            Kho
          </Button>
          {isAdmin && (
            <>
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  setEditingProduct(row);
                  setFormModalOpen(true);
                }}
                aria-label="Sửa sản phẩm"
              >
                <Edit3 size={16} />
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setDeleteTarget(row)}
                aria-label="Xóa sản phẩm"
                style={{ color: 'var(--color-error)' }}
              >
                <Trash2 size={16} />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex-col gap-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Quản lý Sản phẩm & Tồn kho</h1>
          <p className="section-subtitle">
            {isAdmin
              ? 'Thêm mới, chỉnh sửa cấu hình kỹ thuật, giá bán và điều phối số lượng tồn kho'
              : 'Chế độ Staff: Theo dõi danh mục và cập nhật nhanh số lượng nhập/xuất kho'}
          </p>
        </div>
        {isAdmin && (
          <Button
            variant="primary"
            onClick={() => {
              setEditingProduct(null);
              setFormModalOpen(true);
            }}
            leftIcon={<Plus size={16} />}
          >
            Thêm sản phẩm mới
          </Button>
        )}
      </div>

      <Card style={{ padding: 'var(--space-4)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          <Input
            placeholder="Tìm theo tên thiết bị, SKU, hãng..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            leftIcon={<Search size={16} />}
          />
          <Select
            placeholder="Tất cả danh mục"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Select
            placeholder="Tất cả trạng thái kho"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            options={[
              { value: 'ACTIVE', label: 'Đang bán' },
              { value: 'LOW_STOCK', label: 'Sắp hết hàng (≤ 5)' },
              { value: 'OUT_OF_STOCK', label: 'Hết hàng' },
              { value: 'HIDDEN', label: 'Đang ẩn' },
            ]}
          />
        </div>
      </Card>

      <DataTable columns={columns} data={result.items} loading={loading} />

      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        totalItems={result.total}
        pageSize={result.pageSize}
        onPageChange={setPage}
      />

      <ProductFormModal
        open={formModalOpen}
        onClose={() => setFormModalOpen(false)}
        initialProduct={editingProduct}
        categories={categories}
        onSave={handleSaveProduct}
      />

      {/* Quick Stock Modal */}
      <Modal
        open={Boolean(stockTarget)}
        onClose={() => setStockTarget(null)}
        title="Cập nhật tồn kho thực tế"
        size="sm"
      >
        {stockTarget && (
          <form onSubmit={handleUpdateStock} className="flex-col gap-4">
            <div style={{ fontSize: 'var(--text-sm)' }}>
              Thiết bị: <strong>{stockTarget.name}</strong>
            </div>
            <Input
              label="Số lượng tồn kho mới"
              type="number"
              min={0}
              required
              value={stockInput}
              onChange={(e) => setStockInput(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setStockTarget(null)}>
                Hủy
              </Button>
              <Button type="submit" variant="primary">
                Cập nhật kho
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Xóa sản phẩm khỏi hệ thống?"
        message={`Bạn có chắc muốn xóa "${deleteTarget?.name}"? Thao tác này không thể hoàn tác.`}
        confirmText="Xóa sản phẩm"
      />
    </div>
  );
}

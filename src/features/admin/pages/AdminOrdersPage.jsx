import React, { useCallback, useEffect, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { DataTable } from '../../../components/data/DataTable';
import { Pagination } from '../../../components/data/Pagination';
import { Modal } from '../../../components/feedback/Modal';
import { Input } from '../../../components/forms/Input';
import { Select } from '../../../components/forms/Select';
import { ORDER_NEXT_STATUSES, ORDER_STATUS_META } from '../../../constants/orderStatus';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { useDebounce } from '../../../hooks/useDebounce';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { orderService } from '../../../services/orderService';
import { formatCurrency, formatDateTime } from '../../../utils/formatters';

export function AdminOrdersPage() {
  useDocumentTitle('Quản lý Đơn hàng');
  const toast = useToast();
  const { role } = useAuth();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 240);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ items: [], total: 0, page: 1, totalPages: 1, pageSize: 8 });
  const [loading, setLoading] = useState(true);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusNote, setStatusNote] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await orderService.list({
        search: debouncedSearch,
        status: statusFilter,
        page,
        pageSize: 8,
      });
      setResult(res);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, page]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleTransitionStatus = async (nextStatus) => {
    if (!selectedOrder) return;
    setUpdatingStatus(true);
    try {
      const updated = await orderService.updateStatus({
        orderId: selectedOrder.id,
        nextStatus,
        note: statusNote,
        actorRole: role,
      });
      setSelectedOrder(updated);
      setStatusNote('');
      toast.success(`Đã chuyển đơn ${updated.orderCode} sang trạng thái ${ORDER_STATUS_META[nextStatus]?.label}`);
      loadOrders();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const columns = [
    {
      key: 'orderCode',
      title: 'Mã đơn',
      render: (row) => <span className="mono text-accent" style={{ fontWeight: 700 }}>{row.orderCode}</span>,
    },
    {
      key: 'customer',
      title: 'Khách hàng',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 600 }}>{row.customerName}</div>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>{row.customerPhone}</div>
        </div>
      ),
    },
    {
      key: 'itemsCount',
      title: 'Sản phẩm',
      render: (row) => <span>{row.items.reduce((s, it) => s + it.quantity, 0)} thiết bị</span>,
    },
    {
      key: 'totalAmount',
      title: 'Tổng thanh toán',
      render: (row) => <span className="mono" style={{ fontWeight: 700 }}>{formatCurrency(row.totalAmount)}</span>,
    },
    {
      key: 'createdAt',
      title: 'Thời gian đặt',
      render: (row) => <span style={{ fontSize: 'var(--text-xs)' }}>{formatDateTime(row.createdAt)}</span>,
    },
    {
      key: 'status',
      title: 'Trạng thái',
      render: (row) => {
        const meta = ORDER_STATUS_META[row.status] || { label: row.status, variant: 'neutral' };
        return <Badge variant={meta.variant}>{meta.label}</Badge>;
      },
    },
    {
      key: 'actions',
      title: 'Thao tác',
      render: (row) => (
        <Button size="sm" variant="secondary" onClick={() => setSelectedOrder(row)} leftIcon={<Eye size={14} />}>
          Xử lý
        </Button>
      ),
    },
  ];

  const statusOptions = [
    { value: '', label: 'Tất cả trạng thái' },
    ...Object.entries(ORDER_STATUS_META).map(([k, v]) => ({ value: k, label: v.label })),
  ];

  return (
    <div className="flex-col gap-5">
      <div>
        <h1 className="section-title">Quản lý & Điều phối Đơn hàng</h1>
        <p className="section-subtitle">Xác nhận đơn mới, cập nhật tiến độ giao vận và kiểm soát hoàn tồn kho</p>
      </div>

      <Card style={{ padding: 'var(--space-4)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <Input
            placeholder="Tìm mã đơn NX-..., tên khách, SĐT..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            leftIcon={<Search size={16} />}
          />
          <Select
            options={statusOptions}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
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

      {/* Order Processing Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Xử lý đơn hàng ${selectedOrder.orderCode}` : ''}
        size="lg"
      >
        {selectedOrder && (
          <div className="flex-col gap-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <strong>{selectedOrder.customerName}</strong> • <span className="mono">{selectedOrder.customerPhone}</span>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginTop: 2 }}>
                  Địa chỉ: {selectedOrder.shippingAddress}
                </div>
              </div>
              <Badge variant={ORDER_STATUS_META[selectedOrder.status]?.variant || 'neutral'}>
                {ORDER_STATUS_META[selectedOrder.status]?.label}
              </Badge>
            </div>

            {/* Transition Controls */}
            {(ORDER_NEXT_STATUSES[selectedOrder.status] || []).length > 0 && (
              <Card style={{ backgroundColor: 'var(--color-surface-subtle)', borderColor: 'var(--color-primary-border)' }}>
                <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, marginBottom: 10 }}>
                  CHUYỂN TRẠNG THÁI XỬ LÝ TIẾP THEO
                </div>
                <div className="flex-col gap-3">
                  <Input
                    placeholder="Ghi chú vận hành (VD: Đã test kỹ thuật, bàn giao ViettelPost...)"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                  />
                  <div className="flex gap-2 flex-wrap">
                    {ORDER_NEXT_STATUSES[selectedOrder.status].map((nextSt) => (
                      <Button
                        key={nextSt}
                        size="sm"
                        variant={nextSt === 'CANCELLED' ? 'danger' : 'primary'}
                        loading={updatingStatus}
                        onClick={() => handleTransitionStatus(nextSt)}
                      >
                        Chuyển sang: {ORDER_STATUS_META[nextSt]?.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </Card>
            )}

            {/* Items */}
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Thiết bị</th>
                    <th>Phiên bản</th>
                    <th>SL</th>
                    <th>Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.items.map((it, i) => (
                    <tr key={i}>
                      <td style={{ fontWeight: 600 }}>{it.name}</td>
                      <td style={{ fontSize: 'var(--text-xs)' }}>{it.variantLabel}</td>
                      <td className="mono">×{it.quantity}</td>
                      <td className="mono">{formatCurrency(it.unitPrice * it.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center" style={{ fontWeight: 700 }}>
              <span>Tổng giá trị đơn hàng:</span>
              <span className="mono text-accent" style={{ fontSize: 'var(--text-lg)' }}>
                {formatCurrency(selectedOrder.totalAmount)}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

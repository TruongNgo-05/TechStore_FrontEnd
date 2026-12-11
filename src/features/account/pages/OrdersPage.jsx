import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Package } from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { Pagination } from '../../../components/data/Pagination';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { Skeleton } from '../../../components/feedback/Skeleton';
import { ORDER_STATUS_META } from '../../../constants/orderStatus';
import { useAuth } from '../../../contexts/AuthContext';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { orderService } from '../../../services/orderService';
import { formatCurrency, formatDateTime } from '../../../utils/formatters';

export function OrdersPage() {
  useDocumentTitle('Lịch sử đơn hàng');
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ items: [], total: 0, page: 1, totalPages: 1, pageSize: 6 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadOrders() {
      setLoading(true);
      try {
        const res = await orderService.list({
          userId: user.id,
          status: statusFilter,
          page,
          pageSize: 6,
        });
        if (active) setResult(res);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadOrders();
    return () => {
      active = false;
    };
  }, [user.id, statusFilter, page]);

  const statusTabs = [
    { value: '', label: 'Tất cả' },
    ...Object.entries(ORDER_STATUS_META).map(([key, meta]) => ({ value: key, label: meta.label })),
  ];

  return (
    <div className="flex-col gap-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>Đơn hàng của tôi</h2>
      </div>

      {/* Scrollable Status Filter Tabs */}
      <div className="flex gap-2" style={{ overflowX: 'auto', paddingBottom: 4 }}>
        {statusTabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => {
              setStatusFilter(tab.value);
              setPage(1);
            }}
            className={`btn btn-sm ${statusFilter === tab.value ? 'btn-primary' : 'btn-secondary'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} height={110} />
          ))}
        </div>
      ) : result.items.length === 0 ? (
        <EmptyState
          icon={<Package size={26} />}
          title="Chưa có đơn hàng nào"
          description="Bạn chưa phát sinh đơn hàng nào ở trạng thái này."
          action={
            <Link to="/products">
              <Button variant="primary">Khám phá sản phẩm</Button>
            </Link>
          }
        />
      ) : (
        <div className="flex-col gap-4">
          {result.items.map((ord) => {
            const meta = ORDER_STATUS_META[ord.status] || { label: ord.status, variant: 'neutral' };
            return (
              <Card key={ord.id} className="flex-col gap-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <span className="mono" style={{ fontWeight: 700, color: 'var(--color-accent)' }}>
                      {ord.orderCode}
                    </span>
                    <Badge variant={meta.variant}>{meta.label}</Badge>
                  </div>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                    Đặt lúc: {formatDateTime(ord.createdAt)}
                  </span>
                </div>

                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                  {ord.items.map((it) => `${it.name} (×${it.quantity})`).join(' • ')}
                </div>

                <div
                  className="flex items-center justify-between flex-wrap gap-3"
                  style={{ paddingTop: 10, borderTop: '1px solid var(--color-border)' }}
                >
                  <div>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>Tổng cộng: </span>
                    <strong className="mono" style={{ fontSize: 'var(--text-base)' }}>
                      {formatCurrency(ord.totalAmount)}
                    </strong>
                  </div>
                  <Link to={`/account/orders/${ord.id}`}>
                    <Button size="sm" variant="outline" leftIcon={<Eye size={14} />}>
                      Chi tiết & Theo dõi
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}

          <Pagination
            page={result.page}
            totalPages={result.totalPages}
            totalItems={result.total}
            pageSize={result.pageSize}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}

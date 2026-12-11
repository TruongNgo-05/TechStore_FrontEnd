import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { SmartImage } from '../../../components/common/SmartImage';
import { ConfirmDialog } from '../../../components/feedback/ConfirmDialog';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { Skeleton } from '../../../components/feedback/Skeleton';
import { ORDER_STATUS, ORDER_STATUS_META, PAYMENT_METHODS } from '../../../constants/orderStatus';
import { ROLES } from '../../../constants/roles';
import { useToast } from '../../../contexts/ToastContext';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { orderService } from '../../../services/orderService';
import { productService } from '../../../services/productService';
import { formatCurrency, formatDateTime } from '../../../utils/formatters';

export function OrderDetailPage() {
  const { orderId } = useParams();
  const toast = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useDocumentTitle(order ? `Đơn hàng ${order.orderCode}` : 'Chi tiết đơn hàng');

  useEffect(() => {
    let active = true;
    setLoading(true);
    orderService
      .getById(orderId)
      .then((res) => {
        if (active) setOrder(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderId]);

  if (loading) return <Skeleton height={340} />;
  if (!order) return <ErrorState title="Không tìm thấy đơn hàng" />;

  const meta = ORDER_STATUS_META[order.status] || { label: order.status, variant: 'neutral' };
  const paymentLabel = PAYMENT_METHODS.find((p) => p.id === order.paymentMethod)?.label || order.paymentMethod;

  const handleCancelOrder = async () => {
    setCancelling(true);
    try {
      const updated = await orderService.updateStatus({
        orderId: order.id,
        nextStatus: ORDER_STATUS.CANCELLED,
        note: 'Khách hàng chủ động hủy đơn trên trang cá nhân',
        actorRole: ROLES.CUSTOMER,
      });
      setOrder(updated);
      setCancelOpen(false);
      toast.info('Đơn hàng đã được hủy và hoàn trả số lượng tồn kho.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="flex-col gap-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <Link to="/account/orders" className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} /> Quay lại danh sách đơn
        </Link>
        {order.status === ORDER_STATUS.PENDING && (
          <Button size="sm" variant="danger" onClick={() => setCancelOpen(true)} leftIcon={<XCircle size={15} />}>
            Hủy đơn hàng
          </Button>
        )}
      </div>

      <Card className="flex-col gap-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>Mã đơn hàng</span>
            <h2 className="mono text-accent" style={{ fontSize: 'var(--text-xl)', fontWeight: 800 }}>
              {order.orderCode}
            </h2>
          </div>
          <Badge variant={meta.variant}>{meta.label}</Badge>
        </div>

        {/* Timeline */}
        <div
          style={{
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-surface-subtle)',
            border: '1px solid var(--color-border-strong)',
          }}
        >
          <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, marginBottom: 10, color: 'var(--color-text-secondary)' }}>
            HÀNH TRÌNH XỬ LÝ ĐƠN HÀNG
          </div>
          <div className="flex-col gap-3">
            {order.statusHistory.map((step, idx) => {
              const stepMeta = ORDER_STATUS_META[step.status] || { label: step.status };
              return (
                <div key={idx} className="flex items-start gap-3">
                  <CheckCircle2 size={16} className="text-accent" style={{ marginTop: 2, flexShrink: 0 }} />
                  <div style={{ fontSize: 'var(--text-xs)' }}>
                    <div>
                      <strong>{stepMeta.label}</strong> •{' '}
                      <span className="mono text-muted">{formatDateTime(step.at)}</span>
                    </div>
                    <div className="text-secondary">{step.note}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Delivery & Payment */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16, fontSize: 'var(--text-sm)' }}>
          <div>
            <div className="text-secondary" style={{ fontSize: 'var(--text-xs)' }}>Địa chỉ nhận hàng</div>
            <div style={{ fontWeight: 600, marginTop: 4 }}>{order.customerName} • {order.customerPhone}</div>
            <div className="text-secondary" style={{ fontSize: 'var(--text-xs)', marginTop: 2 }}>{order.shippingAddress}</div>
          </div>
          <div>
            <div className="text-secondary" style={{ fontSize: 'var(--text-xs)' }}>Thanh toán</div>
            <div style={{ fontWeight: 600, marginTop: 4 }}>{paymentLabel}</div>
            {order.note && (
              <div className="text-secondary" style={{ fontSize: 'var(--text-xs)', marginTop: 2 }}>
                Ghi chú: {order.note}
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Items */}
      <Card className="flex-col gap-3">
        <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>Danh sách thiết bị</h3>
        {order.items.map((item, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              paddingBlock: 10,
              borderBottom: '1px solid var(--color-border)',
              flexWrap: 'wrap',
            }}
          >
            <div className="flex items-center gap-3">
              <SmartImage src={item.image} alt={item.name} style={{ width: 64, height: 48, borderRadius: 8, objectFit: 'cover' }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: 'var(--text-sm)' }}>{item.name}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                  {item.variantLabel} × {item.quantity}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="mono" style={{ fontWeight: 700 }}>
                {formatCurrency(item.unitPrice * item.quantity)}
              </span>
              {order.status === ORDER_STATUS.DELIVERED && (
                <ReviewLinkHelper productId={item.productId} />
              )}
            </div>
          </div>
        ))}

        <div className="flex-col gap-2" style={{ maxWidth: 320, marginLeft: 'auto', width: '100%', paddingTop: 8, fontSize: 'var(--text-sm)' }}>
          <div className="flex justify-between">
            <span className="text-secondary">Tạm tính:</span>
            <span className="mono">{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-secondary">Giảm giá {order.voucherCode ? `(${order.voucherCode})` : ''}:</span>
            <span className="mono text-success">-{formatCurrency(order.discountAmount)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-secondary">Vận chuyển:</span>
            <span className="mono">{order.shippingFee === 0 ? 'Miễn phí' : formatCurrency(order.shippingFee)}</span>
          </div>
          <div className="flex justify-between" style={{ fontWeight: 800, fontSize: 'var(--text-base)', borderTop: '1px solid var(--color-border)', paddingTop: 8 }}>
            <span>Tổng thanh toán:</span>
            <span className="mono text-accent">{formatCurrency(order.totalAmount)}</span>
          </div>
        </div>
      </Card>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={handleCancelOrder}
        loading={cancelling}
        title="Xác nhận hủy đơn hàng?"
        message={`Bạn có chắc muốn hủy đơn ${order.orderCode}? Số lượng sản phẩm sẽ được hoàn lại kho ngay lập tức.`}
        confirmText="Đồng ý hủy đơn"
      />
    </div>
  );
}

function ReviewLinkHelper({ productId }) {
  const [slug, setSlug] = useState('');
  useEffect(() => {
    productService.getDetail(productId).then((p) => {
      if (p) setSlug(p.slug);
    });
  }, [productId]);

  if (!slug) return null;
  return (
    <Link to={`/products/${slug}`} className="btn btn-outline btn-sm">
      <Clock size={13} /> Viết đánh giá
    </Link>
  );
}

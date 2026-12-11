import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, TicketPercent, Trash2 } from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { SmartImage } from '../../../components/common/SmartImage';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { Input } from '../../../components/forms/Input';
import { Breadcrumb } from '../../../components/navigation/Breadcrumb';
import { APP_CONFIG } from '../../../config/appConfig';
import { useCart } from '../../../contexts/CartContext';
import { useToast } from '../../../contexts/ToastContext';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { voucherService } from '../../../services/voucherService';
import { formatCurrency } from '../../../utils/formatters';

export function CartPage() {
  useDocumentTitle('Giỏ hàng của bạn');
  const navigate = useNavigate();
  const toast = useToast();
  const { items, subtotal, updateQuantity, removeFromCart } = useCart();

  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherError, setVoucherError] = useState('');
  const [checkingVoucher, setCheckingVoucher] = useState(false);

  const handleApplyVoucher = async (e) => {
    e.preventDefault();
    setVoucherError('');
    setCheckingVoucher(true);
    try {
      const res = await voucherService.validate(voucherInput, subtotal);
      setAppliedVoucher(res);
      toast.success(`Áp dụng mã ${res.voucher.code} thành công (-${formatCurrency(res.discountAmount)})!`);
    } catch (err) {
      setAppliedVoucher(null);
      setVoucherError(err.message || 'Mã giảm giá không hợp lệ.');
    } finally {
      setCheckingVoucher(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container page-section">
        <Breadcrumb items={[{ label: 'Giỏ hàng' }]} />
        <EmptyState
          icon={<ShoppingBag size={28} />}
          title="Giỏ hàng của bạn đang trống"
          description="Khám phá ngay các dòng Laptop Workstation, PC Gaming và Gear chính hãng tại NEXCORE."
          action={
            <Link to="/products">
              <Button variant="primary">Tiếp tục mua sắm</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const discountAmount = appliedVoucher ? Math.min(appliedVoucher.discountAmount, subtotal) : 0;
  const shippingFee =
    subtotal - discountAmount >= APP_CONFIG.freeShippingThreshold ? 0 : APP_CONFIG.defaultShippingFee;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

  return (
    <div className="container page-section">
      <Breadcrumb items={[{ label: 'Giỏ hàng' }]} />
      <h1 className="section-title" style={{ marginBottom: 'var(--space-6)' }}>
        Giỏ hàng ({items.length} dòng sản phẩm)
      </h1>

      <div
        className="checkout-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.55fr) minmax(0, 1fr)',
          gap: 'var(--space-6)',
          alignItems: 'start',
        }}
      >
        {/* Left: Cart Items */}
        <div className="flex-col gap-4">
          {items.map((item) => (
            <Card key={item.key} style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              <SmartImage
                src={item.image}
                alt={item.name}
                style={{ width: 96, height: 74, objectFit: 'cover', borderRadius: 10, flexShrink: 0 }}
              />

              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <Link to={`/products/${item.slug}`} style={{ fontWeight: 700, fontSize: 'var(--text-base)' }}>
                  {item.name}
                </Link>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginTop: 3 }}>
                  Phiên bản: {item.variantLabel}
                </div>
                <div className="mono text-accent" style={{ fontWeight: 700, marginTop: 6 }}>
                  {formatCurrency(item.unitPrice)}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    border: '1px solid var(--color-border-strong)',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => updateQuantity(item.key, item.quantity - 1)}
                    aria-label="Giảm số lượng"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="mono" style={{ minWidth: 32, textAlign: 'center', fontSize: 'var(--text-sm)' }}>
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    className="icon-btn"
                    disabled={item.quantity >= item.maxStock}
                    onClick={() => updateQuantity(item.key, item.quantity + 1)}
                    aria-label="Tăng số lượng"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => removeFromCart(item.key)}
                  aria-label="Xóa khỏi giỏ"
                  style={{ color: 'var(--color-error)' }}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </Card>
          ))}
        </div>

        {/* Right: Voucher & Summary */}
        <Card className="flex-col gap-5">
          <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>Tóm tắt đơn hàng</h2>

          <form onSubmit={handleApplyVoucher} className="flex-col gap-2">
            <div className="flex gap-2">
              <div style={{ flex: 1 }}>
                <Input
                  placeholder="Nhập mã giảm giá (VD: NEXCORE10)"
                  value={voucherInput}
                  onChange={(e) => setVoucherInput(e.target.value)}
                  leftIcon={<TicketPercent size={16} />}
                />
              </div>
              <Button type="submit" variant="secondary" loading={checkingVoucher}>
                Áp dụng
              </Button>
            </div>
            {voucherError && <span className="form-error">{voucherError}</span>}
            {appliedVoucher && (
              <div className="flex items-center justify-between">
                <Badge variant="success">Đã áp dụng: {appliedVoucher.voucher.code}</Badge>
                <button
                  type="button"
                  onClick={() => setAppliedVoucher(null)}
                  style={{ fontSize: 'var(--text-xs)', color: 'var(--color-error)' }}
                >
                  Gỡ mã
                </button>
              </div>
            )}
          </form>

          <div
            className="flex-col gap-3"
            style={{
              paddingTop: 'var(--space-4)',
              borderTop: '1px solid var(--color-border)',
              fontSize: 'var(--text-sm)',
            }}
          >
            <div className="flex justify-between">
              <span className="text-secondary">Tạm tính</span>
              <span className="mono">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary">Giảm giá ưu đãi</span>
              <span className="mono text-success">-{formatCurrency(discountAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary">Phí vận chuyển</span>
              <span className="mono">{shippingFee === 0 ? 'Miễn phí' : formatCurrency(shippingFee)}</span>
            </div>
            <div
              className="flex justify-between items-baseline"
              style={{
                paddingTop: 'var(--space-3)',
                borderTop: '1px solid var(--color-border)',
                fontWeight: 700,
              }}
            >
              <span>Tổng thanh toán</span>
              <span className="mono text-accent" style={{ fontSize: 'var(--text-xl)' }}>
                {formatCurrency(totalAmount)}
              </span>
            </div>
          </div>

          <Button
            variant="primary"
            size="lg"
            block
            onClick={() =>
              navigate('/checkout', {
                state: { voucherCode: appliedVoucher?.voucher?.code || '' },
              })
            }
            rightIcon={<ArrowRight size={17} />}
          >
            Tiến hành đặt hàng
          </Button>
        </Card>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, Lock, MapPin, ShieldCheck, TicketPercent } from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { Input } from '../../../components/forms/Input';
import { RadioGroup } from '../../../components/forms/RadioGroup';
import { Breadcrumb } from '../../../components/navigation/Breadcrumb';
import { APP_CONFIG } from '../../../config/appConfig';
import { PAYMENT_METHODS } from '../../../constants/orderStatus';
import { useAuth } from '../../../contexts/AuthContext';
import { useCart } from '../../../contexts/CartContext';
import { useToast } from '../../../contexts/ToastContext';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { orderService } from '../../../services/orderService';
import { voucherService } from '../../../services/voucherService';
import { formatCurrency } from '../../../utils/formatters';
import { validateCheckoutForm } from '../../../utils/validators';

export function CheckoutPage() {
  useDocumentTitle('Thanh toán đơn hàng');
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const { user, isAuthenticated } = useAuth();
  const { items, subtotal, clearCart } = useCart();

  const defaultAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];

  const [form, setForm] = useState({
    fullName: defaultAddr?.fullName || user?.fullName || '',
    email: user?.email || '',
    phone: defaultAddr?.phone || user?.phone || '',
    city: defaultAddr?.city || 'Hà Nội',
    district: defaultAddr?.district || '',
    street: defaultAddr?.street || '',
    note: '',
  });
  const [errors, setErrors] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [voucherCode, setVoucherCode] = useState(location.state?.voucherCode || '');
  const [voucherResult, setVoucherResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

  useEffect(() => {
    if (voucherCode && subtotal > 0) {
      voucherService
        .validate(voucherCode, subtotal)
        .then(setVoucherResult)
        .catch(() => setVoucherResult(null));
    }
  }, [voucherCode, subtotal]);

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (items.length === 0 && !createdOrder) {
    return <Navigate to="/cart" replace />;
  }

  if (createdOrder) {
    return (
      <div className="container page-section" style={{ maxWidth: 640 }}>
        <Card style={{ textAlign: 'center', padding: 'var(--space-8)' }} className="flex-col items-center gap-4">
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              backgroundColor: 'var(--color-success-soft)',
              color: 'var(--color-success)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckCircle2 size={34} />
          </div>
          <Badge variant="success">ĐẶT HÀNG THÀNH CÔNG</Badge>
          <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800 }}>
            Cảm ơn bạn đã đặt hàng tại NEXCORE!
          </h1>
          <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
            Mã đơn hàng của bạn là <strong className="mono text-accent">{createdOrder.orderCode}</strong>. Tồn kho
            sản phẩm đã được giữ chỗ và bộ phận kỹ thuật sẽ xác nhận trong ít phút.
          </p>
          <div className="flex gap-3 flex-wrap justify-center" style={{ marginTop: 8 }}>
            <Link to={`/account/orders/${createdOrder.id}`}>
              <Button variant="primary">Theo dõi đơn hàng</Button>
            </Link>
            <Link to="/products">
              <Button variant="secondary">Tiếp tục mua sắm</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const discountAmount = voucherResult ? Math.min(voucherResult.discountAmount, subtotal) : 0;
  const shippingFee =
    subtotal - discountAmount >= APP_CONFIG.freeShippingThreshold ? 0 : APP_CONFIG.defaultShippingFee;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleApplyCode = async () => {
    try {
      const res = await voucherService.validate(voucherCode, subtotal);
      setVoucherResult(res);
      toast.success(`Đã áp dụng mã ${res.voucher.code}`);
    } catch (err) {
      setVoucherResult(null);
      toast.error(err.message);
    }
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    const validationErrors = validateCheckoutForm(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      toast.warning('Vui lòng kiểm tra lại thông tin giao hàng.');
      return;
    }

    setSubmitting(true);
    try {
      const fullAddress = `${form.street.trim()}, ${form.district.trim()}, ${form.city.trim()}`;
      const order = await orderService.create({
        userId: user.id,
        customerName: form.fullName,
        customerEmail: form.email || user.email,
        customerPhone: form.phone,
        shippingAddress: fullAddress,
        paymentMethod,
        voucherCode: voucherResult?.voucher?.code || '',
        note: form.note,
        items,
      });
      clearCart();
      setCreatedOrder(order);
      toast.success(`Đặt hàng thành công! Mã đơn: ${order.orderCode}`);
    } catch (err) {
      toast.error(err.message || 'Không thể hoàn tất đơn hàng.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container page-section">
      <Breadcrumb items={[{ label: 'Giỏ hàng', to: '/cart' }, { label: 'Thanh toán' }]} />
      <h1 className="section-title" style={{ marginBottom: 'var(--space-6)' }}>
        Xác nhận & Thanh toán đơn hàng
      </h1>

      <form
        onSubmit={handleSubmitOrder}
        className="checkout-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.45fr) minmax(0, 1fr)',
          gap: 'var(--space-6)',
          alignItems: 'start',
        }}
      >
        <div className="flex-col gap-6">
          {/* Shipping Info */}
          <Card className="flex-col gap-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="flex items-center gap-2" style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>
                <MapPin size={18} className="text-accent" /> Thông tin nhận hàng
              </h2>
              {user.addresses?.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  {user.addresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      className="badge badge-primary"
                      style={{ cursor: 'pointer' }}
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          fullName: addr.fullName,
                          phone: addr.phone,
                          city: addr.city,
                          district: addr.district,
                          street: addr.street,
                        }))
                      }
                    >
                      Dùng: {addr.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
              <Input
                label="Họ tên người nhận"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                error={errors.fullName}
              />
              <Input
                label="Số điện thoại"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                error={errors.phone}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
              <Input
                label="Tỉnh / Thành phố"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                error={errors.city}
              />
              <Input
                label="Quận / Huyện"
                required
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                error={errors.district}
              />
            </div>

            <Input
              label="Địa chỉ chi tiết (Số nhà, tên đường, phường/xã)"
              required
              value={form.street}
              onChange={(e) => setForm({ ...form, street: e.target.value })}
              error={errors.street}
            />

            <Input
              label="Ghi chú giao hàng / Yêu cầu kỹ thuật"
              placeholder="VD: Cài sẵn Windows 11 Pro, xuất hóa đơn VAT..."
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
          </Card>

          {/* Payment Method */}
          <Card className="flex-col gap-4">
            <h2 className="flex items-center gap-2" style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>
              <ShieldCheck size={18} className="text-brand" /> Phương thức thanh toán
            </h2>
            <RadioGroup
              name="paymentMethod"
              options={PAYMENT_METHODS}
              value={paymentMethod}
              onChange={setPaymentMethod}
            />
          </Card>
        </div>

        {/* Order Summary */}
        <Card className="flex-col gap-4">
          <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>
            Đơn hàng của bạn ({items.length} sản phẩm)
          </h2>

          <div className="flex-col gap-3" style={{ maxHeight: 280, overflowY: 'auto' }}>
            {items.map((it) => (
              <div
                key={it.key}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 10,
                  paddingBottom: 10,
                  borderBottom: '1px solid var(--color-border)',
                  fontSize: 'var(--text-sm)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{it.name}</div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                    {it.variantLabel} × {it.quantity}
                  </div>
                </div>
                <span className="mono" style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {formatCurrency(it.unitPrice * it.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <div style={{ flex: 1 }}>
              <Input
                placeholder="Mã giảm giá"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value)}
                leftIcon={<TicketPercent size={15} />}
              />
            </div>
            <Button type="button" variant="secondary" onClick={handleApplyCode}>
              Áp dụng
            </Button>
          </div>

          <div className="flex-col gap-2" style={{ fontSize: 'var(--text-sm)' }}>
            <div className="flex justify-between">
              <span className="text-secondary">Tạm tính</span>
              <span className="mono">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary">Giảm giá</span>
              <span className="mono text-success">-{formatCurrency(discountAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary">Phí vận chuyển</span>
              <span className="mono">{shippingFee === 0 ? 'Miễn phí' : formatCurrency(shippingFee)}</span>
            </div>
            <div
              className="flex justify-between items-baseline"
              style={{
                paddingTop: 12,
                marginTop: 4,
                borderTop: '1px solid var(--color-border)',
                fontWeight: 700,
              }}
            >
              <span>Thành tiền</span>
              <span className="mono text-accent" style={{ fontSize: 'var(--text-xl)' }}>
                {formatCurrency(totalAmount)}
              </span>
            </div>
          </div>

          <Button type="submit" variant="primary" size="lg" block loading={submitting} leftIcon={<Lock size={16} />}>
            Hoàn tất đặt hàng
          </Button>
        </Card>
      </form>
    </div>
  );
}

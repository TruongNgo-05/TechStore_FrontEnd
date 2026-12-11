import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  GitCompareArrows,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { SmartImage } from '../../../components/common/SmartImage';
import { SpecTable } from '../../../components/data/SpecTable';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { Skeleton } from '../../../components/feedback/Skeleton';
import { Input } from '../../../components/forms/Input';
import { Breadcrumb } from '../../../components/navigation/Breadcrumb';
import { useAuth } from '../../../contexts/AuthContext';
import { useCart } from '../../../contexts/CartContext';
import { useCompare } from '../../../contexts/CompareContext';
import { useToast } from '../../../contexts/ToastContext';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { productService } from '../../../services/productService';
import { reviewService } from '../../../services/reviewService';
import { calcDiscountPercent, formatCurrency, formatDate } from '../../../utils/formatters';

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user, isAuthenticated } = useAuth();
  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const { toggleCompare, isComparing } = useCompare();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  // Review form
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useDocumentTitle(product?.name || 'Chi tiết sản phẩm');

  useEffect(() => {
    let active = true;
    async function loadDetail() {
      setLoading(true);
      try {
        const item = await productService.getDetail(slug);
        if (!active) return;
        setProduct(item);
        setSelectedVariantIdx(0);
        setQuantity(1);
        if (item) {
          const revs = await reviewService.list({ productId: item.id });
          if (active) setReviews(revs);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDetail();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="container page-section flex-col gap-6">
        <Skeleton height={24} width={280} />
        <Skeleton height={420} />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container page-section">
        <ErrorState
          title="Không tìm thấy sản phẩm"
          message="Sản phẩm bạn tìm kiếm không tồn tại hoặc đã ngừng kinh doanh."
          onRetry={() => navigate('/products')}
        />
      </div>
    );
  }

  const activeVariant = product.variants?.[selectedVariantIdx] || {
    id: 'default',
    label: 'Phiên bản tiêu chuẩn',
    priceDelta: 0,
  };
  const finalPrice = Number(product.price) + Number(activeVariant.priceDelta || 0);
  const finalOriginalPrice = Number(product.originalPrice || product.price) + Number(activeVariant.priceDelta || 0);
  const discount = calcDiscountPercent(finalPrice, finalOriginalPrice);
  const outOfStock = Number(product.stock) <= 0 || product.status === 'OUT_OF_STOCK';

  const handleAddToCart = (goCheckout = false) => {
    if (outOfStock) return;
    addToCart(product, activeVariant, quantity);
    if (goCheckout) {
      navigate('/checkout');
    } else {
      toast.success(`Đã thêm ${quantity} x "${product.name}" vào giỏ hàng.`);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.warning('Vui lòng đăng nhập để gửi đánh giá sản phẩm.');
      navigate('/login');
      return;
    }
    setSubmittingReview(true);
    try {
      await reviewService.create({
        productId: product.id,
        userId: user.id,
        userName: user.fullName,
        rating,
        title: reviewTitle,
        comment: reviewComment,
      });
      const [updatedProd, updatedRevs] = await Promise.all([
        productService.getDetail(slug),
        reviewService.list({ productId: product.id }),
      ]);
      setProduct(updatedProd);
      setReviews(updatedRevs);
      setReviewTitle('');
      setReviewComment('');
      toast.success('Cảm ơn bạn đã gửi đánh giá sản phẩm!');
    } catch (err) {
      toast.error(err.message || 'Không thể gửi đánh giá.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="container page-section">
      <Breadcrumb
        items={[
          { label: 'Sản phẩm', to: '/products' },
          { label: product.categoryName, to: `/products?category=${product.categoryId}` },
          { label: product.name },
        ]}
      />

      <div
        className="detail-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.05fr) minmax(0, 1fr)',
          gap: 'var(--space-8)',
          alignItems: 'start',
        }}
      >
        {/* Left: Visual Showcase */}
        <Card style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ aspectRatio: '4 / 3', backgroundColor: '#0d1322' }}>
            <SmartImage
              src={product.images?.[0]}
              alt={product.name}
              lazy={false}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          <div
            style={{
              padding: 'var(--space-4)',
              borderTop: '1px solid var(--color-border)',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              fontSize: 'var(--text-xs)',
              color: 'var(--color-text-secondary)',
            }}
          >
            <span className="flex items-center gap-2">
              <ShieldCheck size={16} className="text-accent" /> Bảo hành chính hãng toàn quốc
            </span>
            <span className="flex items-center gap-2">
              <Truck size={16} className="text-brand" /> Miễn phí giao hỏa tốc & cài đặt
            </span>
          </div>
        </Card>

        {/* Right: Configuration & Purchase */}
        <div className="flex-col gap-5">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="accent">{product.brand}</Badge>
            <span className="mono text-muted" style={{ fontSize: 'var(--text-xs)' }}>
              SKU: {product.sku}
            </span>
            {outOfStock ? (
              <Badge variant="error">Tạm hết hàng</Badge>
            ) : (
              <Badge variant="success">Còn {product.stock} sản phẩm sẵn kho</Badge>
            )}
          </div>

          <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, lineHeight: 1.25 }}>{product.name}</h1>

          <div className="flex items-center gap-4 flex-wrap" style={{ fontSize: 'var(--text-sm)' }}>
            <span className="flex items-center gap-1" style={{ color: '#fbbf24', fontWeight: 700 }}>
              <Star size={16} fill="#fbbf24" /> {product.rating} / 5.0
            </span>
            <span className="text-secondary">{product.reviewCount} đánh giá thực tế</span>
            <span className="text-secondary">Đã bán {product.soldCount}</span>
          </div>

          {/* Price Box */}
          <Card style={{ backgroundColor: 'var(--color-surface-subtle)', borderColor: 'var(--color-primary-border)' }}>
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="mono" style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--color-accent)' }}>
                {formatCurrency(finalPrice)}
              </span>
              {finalOriginalPrice > finalPrice && (
                <>
                  <span className="price-original" style={{ fontSize: 'var(--text-base)' }}>
                    {formatCurrency(finalOriginalPrice)}
                  </span>
                  <Badge variant="primary">Tiết kiệm {discount}%</Badge>
                </>
              )}
            </div>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginTop: 8 }}>
              {product.shortDescription}
            </p>
          </Card>

          {/* Variants */}
          {product.variants?.length > 0 && (
            <div className="flex-col gap-2">
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>Tùy chọn phiên bản cấu hình:</div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, idx) => {
                  const active = idx === selectedVariantIdx;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      style={{
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-md)',
                        border: `1px solid ${active ? 'var(--color-accent)' : 'var(--color-border-strong)'}`,
                        backgroundColor: active ? 'var(--color-accent-soft)' : 'var(--color-surface)',
                        textAlign: 'left',
                        fontSize: 'var(--text-sm)',
                      }}
                    >
                      <div style={{ fontWeight: 600 }}>{v.label}</div>
                      {v.priceDelta !== 0 && (
                        <div className="mono text-accent" style={{ fontSize: 'var(--text-xs)' }}>
                          {v.priceDelta > 0 ? `+${formatCurrency(v.priceDelta)}` : formatCurrency(v.priceDelta)}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="flex items-center gap-4 flex-wrap">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                border: '1px solid var(--color-border-strong)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-surface)',
              }}
            >
              <button
                type="button"
                className="icon-btn"
                disabled={quantity <= 1 || outOfStock}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Giảm số lượng"
              >
                <Minus size={15} />
              </button>
              <span className="mono" style={{ minWidth: 38, textAlign: 'center', fontWeight: 700 }}>
                {quantity}
              </span>
              <button
                type="button"
                className="icon-btn"
                disabled={quantity >= product.stock || outOfStock}
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                aria-label="Tăng số lượng"
              >
                <Plus size={15} />
              </button>
            </div>

            <Button
              variant="primary"
              size="lg"
              disabled={outOfStock}
              onClick={() => handleAddToCart(false)}
              leftIcon={<ShoppingCart size={18} />}
            >
              Thêm vào giỏ hàng
            </Button>

            <Button
              variant="accent"
              size="lg"
              disabled={outOfStock}
              onClick={() => handleAddToCart(true)}
            >
              Mua ngay
            </Button>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                toggleWishlist(product.id);
                toast.info(isWishlisted(product.id) ? 'Đã bỏ yêu thích' : 'Đã thêm vào yêu thích');
              }}
              leftIcon={<Heart size={15} fill={isWishlisted(product.id) ? 'currentColor' : 'none'} />}
            >
              {isWishlisted(product.id) ? 'Đã yêu thích' : 'Yêu thích'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => toggleCompare(product.id)}
              leftIcon={<GitCompareArrows size={15} />}
            >
              {isComparing(product.id) ? 'Đang trong so sánh' : 'So sánh thông số'}
            </Button>
          </div>
        </div>
      </div>

      {/* Specs & Description */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
          gap: 'var(--space-6)',
          marginTop: 'var(--space-10)',
        }}
      >
        <div className="flex-col gap-4">
          <h2 className="section-title" style={{ fontSize: 'var(--text-xl)' }}>
            Thông số kỹ thuật chi tiết
          </h2>
          <SpecTable specs={product.specs} />
        </div>

        <div className="flex-col gap-4">
          <h2 className="section-title" style={{ fontSize: 'var(--text-xl)' }}>
            Tổng quan thiết kế & Hiệu năng
          </h2>
          <Card>
            <p style={{ color: 'var(--color-text-secondary)', lineHeight: 1.75 }}>{product.description}</p>
          </Card>
        </div>
      </div>

      {/* Customer Reviews */}
      <section style={{ marginTop: 'var(--space-12)' }}>
        <h2 className="section-title" style={{ fontSize: 'var(--text-xl)', marginBottom: 'var(--space-5)' }}>
          Đánh giá từ khách hàng ({reviews.length})
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
            gap: 'var(--space-6)',
            alignItems: 'start',
          }}
        >
          {/* Review Form */}
          <Card>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700, marginBottom: 12 }}>
              Viết nhận xét của bạn
            </h3>
            <form onSubmit={handleReviewSubmit} className="flex-col gap-4">
              <div>
                <div className="form-label" style={{ marginBottom: 6 }}>
                  Mức độ hài lòng
                </div>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`page-btn ${rating >= star ? 'active' : ''}`}
                      aria-label={`${star} sao`}
                    >
                      {star}★
                    </button>
                  ))}
                </div>
              </div>

              <Input
                label="Tiêu đề ngắn gọn"
                placeholder="VD: Hiệu năng render cực nhanh, màn hình sắc nét"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
              />

              <div className="form-field">
                <label className="form-label">
                  Nội dung trải nghiệm <span className="form-required">*</span>
                </label>
                <textarea
                  className="form-control"
                  required
                  placeholder="Chia sẻ cảm nhận thực tế về chất lượng hoàn thiện, hiệu năng..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                />
              </div>

              <Button type="submit" variant="primary" loading={submittingReview}>
                Gửi đánh giá
              </Button>
              {!isAuthenticated && (
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                  Bạn cần <Link to="/login" className="text-accent">đăng nhập</Link> để đăng đánh giá.
                </p>
              )}
            </form>
          </Card>

          {/* Review List */}
          <div className="flex-col gap-4">
            {reviews.length === 0 ? (
              <Card>
                <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
                  Chưa có đánh giá nào cho sản phẩm này. Hãy là người đầu tiên chia sẻ trải nghiệm!
                </p>
              </Card>
            ) : (
              reviews.map((rev) => (
                <Card key={rev.id} className="flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <strong>{rev.userName}</strong>
                      {rev.verifiedPurchase && (
                        <Badge variant="success">
                          <CheckCircle2 size={12} /> Đã mua tại NEXCORE
                        </Badge>
                      )}
                    </div>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      {formatDate(rev.createdAt)}
                    </span>
                  </div>

                  <div style={{ color: '#fbbf24', fontSize: 'var(--text-sm)' }}>
                    {'★'.repeat(rev.rating)}
                    {'☆'.repeat(5 - rev.rating)}
                  </div>

                  {rev.title && <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>{rev.title}</div>}
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>{rev.comment}</p>

                  {rev.reply && (
                    <div
                      style={{
                        marginTop: 8,
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--color-surface-subtle)',
                        borderLeft: '3px solid var(--color-primary)',
                        fontSize: 'var(--text-xs)',
                      }}
                    >
                      <strong className="text-accent">Phản hồi từ NEXCORE:</strong>{' '}
                      <span className="text-secondary">{rev.reply}</span>
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

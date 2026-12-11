import React from 'react';
import { Link } from 'react-router-dom';
import { GitCompareArrows, Heart, ShoppingCart, Star } from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { SmartImage } from '../../../components/common/SmartImage';
import { useCart } from '../../../contexts/CartContext';
import { useCompare } from '../../../contexts/CompareContext';
import { useToast } from '../../../contexts/ToastContext';
import { calcDiscountPercent, formatCurrency } from '../../../utils/formatters';

export function ProductCard({ product }) {
  const toast = useToast();
  const { addToCart, toggleWishlist, isWishlisted } = useCart();
  const { toggleCompare, isComparing } = useCompare();

  const discount = calcDiscountPercent(product.price, product.originalPrice);
  const outOfStock = Number(product.stock) <= 0 || product.status === 'OUT_OF_STOCK';
  const lowStock = !outOfStock && Number(product.stock) <= 5;
  const wished = isWishlisted(product.id);
  const compared = isComparing(product.id);

  const handleAddCart = () => {
    if (outOfStock) return;
    addToCart(product, product.variants?.[0], 1);
    toast.success(`Đã thêm "${product.name}" vào giỏ hàng.`);
  };

  return (
    <article className="product-card">
      <div className="product-thumb-wrap">
        <Link to={`/products/${product.slug}`} aria-label={product.name}>
          <SmartImage src={product.images?.[0]} alt={product.name} />
        </Link>

        <div className="product-badges">
          {discount > 0 && <Badge variant="primary">-{discount}%</Badge>}
          {product.isNew && <Badge variant="accent">MỚI</Badge>}
          {outOfStock && <Badge variant="error">Hết hàng</Badge>}
          {lowStock && <Badge variant="warning">Còn {product.stock}</Badge>}
        </div>

        <div className="product-quick-actions">
          <button
            type="button"
            className={`product-action-pill ${wished ? 'is-active' : ''}`}
            onClick={() => {
              toggleWishlist(product.id);
              toast.info(wished ? 'Đã xóa khỏi yêu thích' : 'Đã lưu vào yêu thích');
            }}
            aria-label="Yêu thích"
            title="Thêm vào yêu thích"
          >
            <Heart size={15} fill={wished ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            className={`product-action-pill ${compared ? 'is-active' : ''}`}
            onClick={() => toggleCompare(product.id)}
            aria-label="So sánh thông số"
            title="So sánh thông số kỹ thuật"
          >
            <GitCompareArrows size={15} />
          </button>
        </div>
      </div>

      <div className="product-body">
        <div className="product-meta">
          <span>{product.brand}</span>
          <span className="flex items-center gap-1" style={{ color: '#fbbf24' }}>
            <Star size={13} fill="#fbbf24" /> {product.rating}
            <span style={{ color: 'var(--color-text-muted)' }}>({product.soldCount})</span>
          </span>
        </div>

        <Link to={`/products/${product.slug}`} className="product-title">
          {product.name}
        </Link>

        <p
          style={{
            fontSize: 'var(--text-xs)',
            color: 'var(--color-text-secondary)',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {product.shortDescription}
        </p>

        <div className="product-price-row">
          <span className="price-current">{formatCurrency(product.price)}</span>
          {product.originalPrice > product.price && (
            <span className="price-original">{formatCurrency(product.originalPrice)}</span>
          )}
        </div>

        <Button
          variant={outOfStock ? 'secondary' : 'primary'}
          size="sm"
          block
          disabled={outOfStock}
          onClick={handleAddCart}
          leftIcon={<ShoppingCart size={15} />}
          style={{ marginTop: 6 }}
        >
          {outOfStock ? 'Tạm hết hàng' : 'Thêm vào giỏ'}
        </Button>
      </div>
    </article>
  );
}

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { useCart } from '../../../contexts/CartContext';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { mockHandlers } from '../../../mocks/handlers';
import { ProductCard } from '../../storefront/components/ProductCard';

export function WishlistPage() {
  useDocumentTitle('Sản phẩm yêu thích');
  const { wishlistIds } = useCart();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const items = wishlistIds
      .map((id) => mockHandlers.getProductByIdOrSlug(id))
      .filter(Boolean);
    setProducts(items);
  }, [wishlistIds]);

  return (
    <div className="flex-col gap-5">
      <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>
        Sản phẩm yêu thích ({products.length})
      </h2>

      {products.length === 0 ? (
        <EmptyState
          icon={<Heart size={26} />}
          title="Danh sách yêu thích đang trống"
          description="Nhấn biểu tượng trái tim trên bất kỳ sản phẩm nào để lưu lại cấu hình bạn quan tâm."
          action={
            <Link to="/products">
              <Button variant="primary">Khám phá sản phẩm</Button>
            </Link>
          }
        />
      ) : (
        <div
          className="product-grid"
          style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))' }}
        >
          {products.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      )}
    </div>
  );
}

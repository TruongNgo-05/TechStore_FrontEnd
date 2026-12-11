import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { Pagination } from '../../../components/data/Pagination';
import { Drawer } from '../../../components/feedback/Drawer';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { Skeleton } from '../../../components/feedback/Skeleton';
import { Select } from '../../../components/forms/Select';
import { Breadcrumb } from '../../../components/navigation/Breadcrumb';
import { APP_CONFIG } from '../../../config/appConfig';
import { useDebounce } from '../../../hooks/useDebounce';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { categoryService } from '../../../services/categoryService';
import { productService } from '../../../services/productService';
import { FilterSidebar } from '../components/FilterSidebar';
import { ProductCard } from '../components/ProductCard';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'best_selling', label: 'Bán chạy nhất' },
  { value: 'price_asc', label: 'Giá: Thấp đến Cao' },
  { value: 'price_desc', label: 'Giá: Cao đến Thấp' },
  { value: 'rating', label: 'Đánh giá cao nhất' },
];

export function CatalogPage() {
  useDocumentTitle('Danh mục sản phẩm công nghệ');
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(search, 250);

  const [filters, setFilters] = useState({
    categoryId: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
    minPrice: '',
    maxPrice: '',
    onlyInStock: false,
  });
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(1);

  const [categories, setCategories] = useState([]);
  const [result, setResult] = useState({ items: [], total: 0, page: 1, totalPages: 1, brands: [] });
  const [loading, setLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    const paramSearch = searchParams.get('search') || '';
    const paramCat = searchParams.get('category') || '';
    const paramSort = searchParams.get('sort') || 'newest';
    setSearch(paramSearch);
    setFilters((prev) => ({ ...prev, categoryId: paramCat }));
    setSortBy(paramSort);
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    categoryService.list().then(setCategories);
  }, []);

  useEffect(() => {
    let active = true;
    async function fetchCatalog() {
      setLoading(true);
      try {
        const res = await productService.list({
          search: debouncedSearch,
          categoryId: filters.categoryId,
          brand: filters.brand,
          minPrice: filters.minPrice,
          maxPrice: filters.maxPrice,
          onlyInStock: filters.onlyInStock,
          sortBy,
          page,
          pageSize: APP_CONFIG.defaultPageSize,
        });
        if (active) setResult(res);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchCatalog();
    return () => {
      active = false;
    };
  }, [debouncedSearch, filters, sortBy, page]);

  const handleUpdateFilters = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setFilters({
      categoryId: '',
      brand: '',
      minPrice: '',
      maxPrice: '',
      onlyInStock: false,
    });
    setSortBy('newest');
    setPage(1);
    setSearchParams({});
  };

  const activeCategoryName = categories.find((c) => c.id === filters.categoryId)?.name;

  return (
    <div className="container page-section">
      <Breadcrumb items={[{ label: activeCategoryName || 'Tất cả sản phẩm' }]} />

      <div
        className="catalog-layout"
        style={{
          display: 'grid',
          gridTemplateColumns: '280px minmax(0, 1fr)',
          gap: 'var(--space-6)',
          alignItems: 'start',
        }}
      >
        {/* Desktop Filter Sidebar */}
        <aside className="desktop-only">
          <FilterSidebar
            categories={categories}
            brands={result.brands}
            filters={filters}
            onChangeFilters={handleUpdateFilters}
            onResetFilters={handleResetFilters}
          />
        </aside>

        {/* Main Product Area */}
        <div className="flex-col gap-5">
          <div className="card" style={{ padding: 'var(--space-4)' }}>
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div style={{ flex: '1 1 260px' }}>
                <div className="input-wrapper">
                  <span className="input-icon-left">
                    <Search size={16} />
                  </span>
                  <input
                    type="search"
                    className="form-control has-left-icon"
                    placeholder="Lọc theo tên máy, SKU, thông số..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <Button
                  variant="secondary"
                  size="sm"
                  className="mobile-only"
                  onClick={() => setMobileFilterOpen(true)}
                  leftIcon={<SlidersHorizontal size={15} />}
                >
                  Bộ lọc
                </Button>

                <div style={{ minWidth: 190 }}>
                  <Select
                    options={SORT_OPTIONS}
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Sắp xếp sản phẩm"
                  />
                </div>
              </div>
            </div>

            {/* Active Filter Summary */}
            <div className="flex items-center justify-between gap-2 flex-wrap" style={{ marginTop: 12 }}>
              <div className="flex items-center gap-2 flex-wrap">
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                  Tìm thấy <strong>{result.total}</strong> sản phẩm
                </span>
                {activeCategoryName && <Badge variant="primary">Danh mục: {activeCategoryName}</Badge>}
                {filters.brand && <Badge variant="accent">Hãng: {filters.brand}</Badge>}
                {filters.onlyInStock && <Badge variant="success">Còn hàng</Badge>}
              </div>
            </div>
          </div>

          {loading ? (
            <div
              className="product-grid"
              style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <Skeleton key={n} height={350} />
              ))}
            </div>
          ) : result.items.length === 0 ? (
            <EmptyState
              title="Không tìm thấy thiết bị phù hợp"
              description="Không có sản phẩm nào khớp với tiêu chí lọc hiện tại. Hãy thử mở rộng khoảng giá hoặc đặt lại bộ lọc."
              action={
                <Button variant="primary" onClick={handleResetFilters}>
                  Xóa toàn bộ bộ lọc
                </Button>
              }
            />
          ) : (
            <>
              <div
                className="product-grid"
                style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}
              >
                {result.items.map((prod) => (
                  <ProductCard key={prod.id} product={prod} />
                ))}
              </div>

              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                totalItems={result.total}
                pageSize={result.pageSize}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </div>

      {/* Mobile / Tablet Filter Drawer */}
      <Drawer open={mobileFilterOpen} onClose={() => setMobileFilterOpen(false)} title="Bộ lọc sản phẩm">
        <FilterSidebar
          categories={categories}
          brands={result.brands}
          filters={filters}
          onChangeFilters={(patch) => {
            handleUpdateFilters(patch);
          }}
          onResetFilters={() => {
            handleResetFilters();
            setMobileFilterOpen(false);
          }}
        />
      </Drawer>
    </div>
  );
}

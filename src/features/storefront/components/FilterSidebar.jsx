import React from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Checkbox } from '../../../components/forms/Checkbox';
import { Input } from '../../../components/forms/Input';

const PRICE_PRESETS = [
  { label: 'Tất cả mức giá', min: '', max: '' },
  { label: 'Dưới 10 triệu', min: '', max: 10000000 },
  { label: '10 – 40 triệu', min: 10000000, max: 40000000 },
  { label: '40 – 80 triệu', min: 40000000, max: 80000000 },
  { label: 'Trên 80 triệu', min: 80000000, max: '' },
];

export function FilterSidebar({
  categories = [],
  brands = [],
  filters,
  onChangeFilters,
  onResetFilters,
}) {
  return (
    <div className="card flex-col gap-6">
      <div className="flex items-center justify-between">
        <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>Bộ lọc cấu hình</h3>
        <Button size="sm" variant="ghost" onClick={onResetFilters} leftIcon={<RotateCcw size={13} />}>
          Đặt lại
        </Button>
      </div>

      {/* Categories */}
      <div className="flex-col gap-2">
        <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>
          Danh mục thiết bị
        </div>
        <button
          type="button"
          onClick={() => onChangeFilters({ categoryId: '' })}
          className={`admin-nav-item ${!filters.categoryId ? 'active' : ''}`}
          style={{ padding: '8px 10px' }}
        >
          Tất cả danh mục
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onChangeFilters({ categoryId: cat.id })}
            className={`admin-nav-item ${filters.categoryId === cat.id ? 'active' : ''}`}
            style={{ padding: '8px 10px', justifyContent: 'space-between' }}
          >
            <span>{cat.name}</span>
            <span className="mono text-muted" style={{ fontSize: 'var(--text-xs)' }}>
              {cat.productCount}
            </span>
          </button>
        ))}
      </div>

      {/* Brands */}
      <div className="flex-col gap-2">
        <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>
          Thương hiệu
        </div>
        <div className="flex flex-wrap gap-2">
          {brands.map((brand) => {
            const active = filters.brand === brand;
            return (
              <button
                key={brand}
                type="button"
                onClick={() => onChangeFilters({ brand: active ? '' : brand })}
                className={`badge ${active ? 'badge-primary' : 'badge-neutral'}`}
                style={{ cursor: 'pointer', padding: '5px 10px' }}
              >
                {brand}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price presets & custom */}
      <div className="flex-col gap-3">
        <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-text-secondary)', textTransform: 'uppercase' }}>
          Khoảng giá (VNĐ)
        </div>
        <div className="flex-col gap-1">
          {PRICE_PRESETS.map((preset) => {
            const isSelected =
              String(filters.minPrice) === String(preset.min) &&
              String(filters.maxPrice) === String(preset.max);
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChangeFilters({ minPrice: preset.min, maxPrice: preset.max })}
                className={`admin-nav-item ${isSelected ? 'active' : ''}`}
                style={{ padding: '7px 10px' }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <Input
            type="number"
            placeholder="Từ (đ)"
            value={filters.minPrice}
            onChange={(e) => onChangeFilters({ minPrice: e.target.value })}
          />
          <Input
            type="number"
            placeholder="Đến (đ)"
            value={filters.maxPrice}
            onChange={(e) => onChangeFilters({ maxPrice: e.target.value })}
          />
        </div>
      </div>

      {/* Availability */}
      <div>
        <Checkbox
          label="Chỉ hiển thị sản phẩm còn hàng"
          checked={filters.onlyInStock}
          onChange={(e) => onChangeFilters({ onlyInStock: e.target.checked })}
        />
      </div>
    </div>
  );
}

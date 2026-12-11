import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Copy,
  Cpu,
  HardDrive,
  Headphones,
  Keyboard,
  Laptop,
  Monitor,
  ShieldCheck,
  Sparkles,
  TicketPercent,
  Truck,
} from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { SmartImage } from '../../../components/common/SmartImage';
import { Skeleton } from '../../../components/feedback/Skeleton';
import { useToast } from '../../../contexts/ToastContext';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { categoryService } from '../../../services/categoryService';
import { productService } from '../../../services/productService';
import { voucherService } from '../../../services/voucherService';
import { formatCurrency } from '../../../utils/formatters';
import { ProductCard } from '../components/ProductCard';

const HERO_SLIDES = [
  {
    id: 'slide-1',
    image: '/images/banners/hero-workstation.svg',
    title: 'Workstation & AI Rigs 2026',
    link: '/products?category=cat-laptop',
  },
  {
    id: 'slide-2',
    image: '/images/banners/promo-setup.svg',
    title: 'Combo Setup Chuyên Nghiệp',
    link: '/products?category=cat-monitor',
  },
  {
    id: 'slide-3',
    image: '/images/banners/promo-audio.svg',
    title: 'Studio Audio & Streaming Pro',
    link: '/products?category=cat-audio',
  },
];

const CATEGORY_ICONS = {
  Laptop: <Laptop size={22} />,
  Cpu: <Cpu size={22} />,
  Monitor: <Monitor size={22} />,
  Keyboard: <Keyboard size={22} />,
  Headphones: <Headphones size={22} />,
  HardDrive: <HardDrive size={22} />,
};

export function HomePage() {
  useDocumentTitle('Trang chủ — Thiết bị Công nghệ Cao Cấp');
  const toast = useToast();

  const [slideIdx, setSlideIdx] = useState(0);
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHome() {
      setLoading(true);
      try {
        const [cats, featuredRes, bestRes, activeVouchers] = await Promise.all([
          categoryService.list(),
          productService.list({ onlyFeatured: true, pageSize: 8 }),
          productService.list({ sortBy: 'best_selling', pageSize: 4 }),
          voucherService.list({ onlyActive: true }),
        ]);
        if (!active) return;
        setCategories(cats);
        setFeaturedProducts(featuredRes.items);
        setBestSellers(bestRes.items);
        setVouchers(activeVouchers);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHome();
    return () => {
      active = false;
    };
  }, []);

  const handleCopyVoucher = (code) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    toast.success(`Đã sao chép mã "${code}". Áp dụng ngay tại bước Giỏ hàng!`);
  };

  return (
    <div>
      {/* Hero Banner Showcase */}
      <section className="container" style={{ paddingTop: 'var(--space-6)' }}>
        <div
          style={{
            position: 'relative',
            borderRadius: 'var(--radius-xl)',
            overflow: 'hidden',
            border: '1px solid var(--color-border-strong)',
            backgroundColor: 'var(--color-surface)',
          }}
        >
          <Link to={HERO_SLIDES[slideIdx].link}>
            <SmartImage
              src={HERO_SLIDES[slideIdx].image}
              alt={HERO_SLIDES[slideIdx].title}
              lazy={false}
              style={{ width: '100%', maxHeight: 380, objectFit: 'cover' }}
            />
          </Link>

          <button
            type="button"
            className="icon-btn"
            onClick={() => setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
            aria-label="Banner trước"
            style={{
              position: 'absolute',
              left: 14,
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: 'rgba(17, 24, 39, 0.85)',
              borderColor: 'var(--color-border-strong)',
            }}
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
            aria-label="Banner tiếp theo"
            style={{
              position: 'absolute',
              right: 14,
              top: '50%',
              transform: 'translateY(-50%)',
              backgroundColor: 'rgba(17, 24, 39, 0.85)',
              borderColor: 'var(--color-border-strong)',
            }}
          >
            <ChevronRight size={18} />
          </button>

          <div
            style={{
              position: 'absolute',
              bottom: 14,
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              gap: 8,
            }}
          >
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIdx(idx)}
                aria-label={`Chuyển tới ${s.title}`}
                style={{
                  width: idx === slideIdx ? 26 : 9,
                  height: 9,
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: idx === slideIdx ? 'var(--color-accent)' : 'rgba(248, 250, 252, 0.35)',
                  transition: 'all 200ms ease',
                }}
              />
            ))}
          </div>
        </div>

        {/* Service Highlights Bar */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
            gap: 'var(--space-4)',
            marginTop: 'var(--space-5)',
          }}
        >
          {[
            {
              icon: <Truck size={20} className="text-accent" />,
              title: 'Giao hỏa tốc 2H nội thành',
              desc: 'Miễn phí vận chuyển đơn từ 5.000.000đ',
            },
            {
              icon: <ShieldCheck size={20} className="text-brand" />,
              title: 'Chính hãng 100% nguyên seal',
              desc: 'Bảo hành điện tử & lỗi 1 đổi 1 trong 15 ngày',
            },
            {
              icon: <Cpu size={20} className="text-accent" />,
              title: 'Build PC & Cân màu miễn phí',
              desc: 'Đội ngũ kỹ sư phần cứng hỗ trợ trọn đời',
            },
            {
              icon: <Sparkles size={20} className="text-brand" />,
              title: 'Trả góp 0% qua thẻ tín dụng',
              desc: 'Duyệt hồ sơ trực tuyến trong 3 phút',
            },
          ].map((perk) => (
            <Card key={perk.title} style={{ padding: 'var(--space-4)', display: 'flex', gap: 12, alignItems: 'center' }}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-surface-elevated)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {perk.icon}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)' }}>{perk.title}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>{perk.desc}</div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Categories Section */}
      <section className="container page-section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Danh mục thiết bị chuyên sâu</h2>
            <p className="section-subtitle">Lựa chọn hệ sinh thái phần cứng tối ưu cho công việc và giải trí</p>
          </div>
          <Link to="/products">
            <Button variant="outline" size="sm" rightIcon={<ArrowRight size={15} />}>
              Xem toàn bộ kho hàng
            </Button>
          </Link>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(195px, 1fr))',
            gap: 'var(--space-4)',
          }}
        >
          {categories.map((cat) => (
            <Link key={cat.id} to={`/products?category=${cat.id}`}>
              <Card interactive style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="flex items-center justify-between">
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--color-primary-soft)',
                      color: 'var(--color-accent)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {CATEGORY_ICONS[cat.icon] || <Cpu size={22} />}
                  </div>
                  <Badge variant="neutral">{cat.productCount} SP</Badge>
                </div>
                <div style={{ fontWeight: 700, fontSize: 'var(--text-base)' }}>{cat.name}</div>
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
                  {cat.description}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Active Vouchers Strip */}
      {vouchers.length > 0 && (
        <section className="container" style={{ paddingBottom: 'var(--space-4)' }}>
          <div className="section-header">
            <div>
              <h2 className="section-title">Mã ưu đãi đang hoạt động</h2>
              <p className="section-subtitle">Sao chép mã giảm giá và áp dụng trực tiếp khi thanh toán</p>
            </div>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 'var(--space-4)',
            }}
          >
            {vouchers.map((v) => (
              <Card
                key={v.id}
                style={{
                  borderColor: 'var(--color-primary-border)',
                  background: 'linear-gradient(145deg, var(--color-surface) 0%, #161f33 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="accent">
                      <TicketPercent size={13} /> {v.code}
                    </Badge>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      Còn {Math.max(0, v.usageLimit - v.usedCount)} lượt
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 'var(--text-sm)', marginTop: 8 }}>{v.title}</div>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginTop: 4 }}>
                    {v.description}
                  </p>
                </div>
                <div className="flex items-center justify-between" style={{ paddingTop: 8, borderTop: '1px solid var(--color-border)' }}>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                    Đơn từ {formatCurrency(v.minOrderAmount)}
                  </span>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleCopyVoucher(v.code)}
                    leftIcon={<Copy size={13} />}
                  >
                    Sao chép mã
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="container page-section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Sản phẩm Flagship nổi bật</h2>
            <p className="section-subtitle">Những cấu hình hiệu năng cao được kỹ sư NEXCORE tuyển chọn</p>
          </div>
          <Link to="/products">
            <Button variant="primary" size="sm" rightIcon={<ArrowRight size={15} />}>
              Khám phá tất cả
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="product-grid">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} height={360} />
            ))}
          </div>
        ) : (
          <div className="product-grid">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Best Sellers */}
      <section className="container page-section" style={{ paddingTop: 0 }}>
        <div className="section-header">
          <div>
            <h2 className="section-title">Thiết bị bán chạy nhất tháng</h2>
            <p className="section-subtitle">Xếp hạng dựa trên lượt mua thực tế tại hệ thống NEXCORE</p>
          </div>
          <Link to="/products?sort=best_selling">
            <Button variant="ghost" size="sm" rightIcon={<ArrowRight size={15} />}>
              Xem bảng xếp hạng
            </Button>
          </Link>
        </div>

        <div className="product-grid">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}

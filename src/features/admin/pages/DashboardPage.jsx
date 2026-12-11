import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  DollarSign,
  Package,
  ShoppingBag,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { Skeleton } from '../../../components/feedback/Skeleton';
import { ORDER_STATUS_META } from '../../../constants/orderStatus';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { dashboardService } from '../../../services/dashboardService';
import { formatCompactNumber, formatCurrency } from '../../../utils/formatters';
import { StatCard } from '../components/StatCard';

export function DashboardPage() {
  useDocumentTitle('Admin Dashboard');
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    dashboardService
      .getMetrics()
      .then((res) => {
        if (active) setMetrics(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading || !metrics) {
    return (
      <div className="flex-col gap-6">
        <div className="kpi-grid">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} height={126} />
          ))}
        </div>
        <Skeleton height={320} />
      </div>
    );
  }

  return (
    <div className="flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Tổng quan hiệu suất kinh doanh</h1>
          <p className="section-subtitle">
            Số liệu được tổng hợp trực tiếp từ dữ liệu đơn hàng & kho thiết bị thực tế trên hệ thống
          </p>
        </div>
        <Link to="/admin/orders">
          <Button variant="primary" size="sm" rightIcon={<ArrowRight size={15} />}>
            Xử lý đơn chờ ({metrics.pendingOrdersCount})
          </Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <StatCard
          title="Tổng doanh thu ghi nhận"
          value={formatCompactNumber(metrics.totalRevenue)}
          subtitle={`Đã quyết toán: ${formatCompactNumber(metrics.deliveredRevenue)}`}
          badgeText="Đang tăng trưởng"
          badgeVariant="success"
          icon={<DollarSign size={19} />}
        />
        <StatCard
          title="Tổng đơn hàng"
          value={metrics.totalOrders}
          subtitle={`${metrics.pendingOrdersCount} đơn đang chờ xác nhận`}
          badgeText={metrics.pendingOrdersCount > 0 ? `${metrics.pendingOrdersCount} Chờ duyệt` : 'Ổn định'}
          badgeVariant={metrics.pendingOrdersCount > 0 ? 'warning' : 'accent'}
          icon={<ShoppingBag size={19} />}
        />
        <StatCard
          title="Danh mục thiết bị"
          value={`${metrics.totalProducts} SKU`}
          subtitle={`${metrics.lowStockCount} sản phẩm sắp hết / hết hàng`}
          badgeText={metrics.lowStockCount > 0 ? 'Cần nhập kho' : 'Đủ hàng'}
          badgeVariant={metrics.lowStockCount > 0 ? 'error' : 'success'}
          icon={<Package size={19} />}
        />
        <StatCard
          title="Khách hàng thành viên"
          value={metrics.customerCount}
          subtitle="Tài khoản khách hàng đang hoạt động"
          badgeText="NEXCORE Club"
          badgeVariant="primary"
          icon={<Users size={19} />}
        />
      </div>

      {/* Charts Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
          gap: 'var(--space-6)',
        }}
      >
        <Card className="flex-col gap-4">
          <div>
            <h2 style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>Biểu đồ doanh thu theo tháng</h2>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
              Đơn vị: VNĐ (Tính trên các đơn hàng hợp lệ không bị hủy)
            </p>
          </div>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.monthlyRevenue} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(v) => formatCompactNumber(v)} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1a2234',
                    borderColor: '#334155',
                    borderRadius: 10,
                    color: '#f8fafc',
                  }}
                  formatter={(value) => [formatCurrency(value), 'Doanh thu']}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#06B6D4"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="flex-col gap-4">
          <div>
            <h2 style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>Tỷ trọng doanh thu theo ngành hàng</h2>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
              Phân bổ giá trị bán ra giữa các nhóm thiết bị
            </p>
          </div>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics.categoryDistribution}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} tickFormatter={(v) => formatCompactNumber(v)} />
                <YAxis type="category" dataKey="name" stroke="#94a3b8" fontSize={11} width={135} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1a2234',
                    borderColor: '#334155',
                    borderRadius: 10,
                    color: '#f8fafc',
                  }}
                  formatter={(value) => [formatCurrency(value), 'Doanh số']}
                />
                <Bar dataKey="value" fill="#6366F1" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Bottom Operational Tables */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
          gap: 'var(--space-6)',
        }}
      >
        {/* Recent Orders */}
        <Card className="flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2" style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>
              <Clock size={17} className="text-accent" /> Đơn hàng gần nhất
            </h2>
            <Link to="/admin/orders" className="text-accent" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
              Xem tất cả →
            </Link>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Tổng tiền</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {metrics.recentOrders.map((ord) => {
                  const meta = ORDER_STATUS_META[ord.status] || { label: ord.status, variant: 'neutral' };
                  return (
                    <tr key={ord.id}>
                      <td className="mono" style={{ fontWeight: 700 }}>{ord.orderCode}</td>
                      <td>{ord.customerName}</td>
                      <td className="mono">{formatCurrency(ord.totalAmount)}</td>
                      <td>
                        <Badge variant={meta.variant}>{meta.label}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Low Stock Watchlist */}
        <Card className="flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2" style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>
              <AlertTriangle size={17} className="text-warning" /> Cảnh báo tồn kho thấp (≤ 5)
            </h2>
            <Link to="/admin/products" className="text-accent" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
              Nhập kho →
            </Link>
          </div>
          {metrics.lowStockProducts.length === 0 ? (
            <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
              Tất cả thiết bị đều đang có mức tồn kho an toàn.
            </p>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Thiết bị</th>
                    <th>Tồn kho</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.lowStockProducts.map((p) => (
                    <tr key={p.id}>
                      <td className="mono" style={{ fontSize: 'var(--text-xs)' }}>{p.sku}</td>
                      <td style={{ fontWeight: 600 }}>{p.name}</td>
                      <td>
                        <Badge variant={p.stock === 0 ? 'error' : 'warning'}>{p.stock} chiếc</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Menu, RotateCcw } from 'lucide-react';
import { Button } from '../components/common/Button';
import { ConfirmDialog } from '../components/feedback/ConfirmDialog';
import { Drawer } from '../components/feedback/Drawer';
import { AdminSidebar } from '../components/navigation/AdminSidebar';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { userService } from '../services/userService';

export function AdminLayout() {
  const navigate = useNavigate();
  const toast = useToast();
  const { logout, isAdmin } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      await userService.resetDemo();
      toast.success('Đã khôi phục toàn bộ dữ liệu mẫu ban đầu!');
      setResetOpen(false);
      window.location.href = '/login';
    } finally {
      setResetting(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.info('Đã đăng xuất khỏi khu vực quản trị.');
    navigate('/login');
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <AdminSidebar />
      </aside>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="NEXCORE ADMIN">
        <AdminSidebar onNavigate={() => setDrawerOpen(false)} />
      </Drawer>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="icon-btn mobile-only"
              onClick={() => setDrawerOpen(true)}
              aria-label="Mở menu quản trị"
            >
              <Menu size={20} />
            </button>
            <div>
              <span style={{ fontWeight: 700, fontSize: 'var(--text-base)' }}>
                Hệ thống Quản trị & Vận hành
              </span>
              <span
                className="desktop-only"
                style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginLeft: 12 }}
              >
                NEXCORE Retail Operations Console
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setResetOpen(true)}
                leftIcon={<RotateCcw size={14} />}
              >
                <span className="desktop-only">Khôi phục Mock Data</span>
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={handleLogout} leftIcon={<LogOut size={14} />}>
              Đăng xuất
            </Button>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleResetDemo}
        loading={resetting}
        title="Khôi phục dữ liệu mẫu ban đầu?"
        message="Thao tác này sẽ đặt lại toàn bộ sản phẩm, đơn hàng, đánh giá, mã giảm giá và tài khoản về trạng thái mặc định ban đầu."
        confirmText="Khôi phục ngay"
      />
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { Input } from '../../../components/forms/Input';
import { ROLES } from '../../../constants/roles';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { QuickDemoLogin } from '../components/QuickDemoLogin';

export function LoginPage() {
  useDocumentTitle('Đăng nhập');
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { login, quickLogin, loading } = useAuth();

  const [email, setEmail] = useState('customer@nexcore.vn');
  const [password, setPassword] = useState('Customer@123');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');

  const redirectAfterLogin = (authenticatedUser) => {
    const from = location.state?.from?.pathname;
    if (from) {
      navigate(from, { replace: true });
      return;
    }
    if (authenticatedUser.role === ROLES.ADMIN || authenticatedUser.role === ROLES.STAFF) {
      navigate('/admin', { replace: true });
    } else {
      navigate('/', { replace: true });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const user = await login({ email, password });
      toast.success(`Chào mừng ${user.fullName} quay trở lại!`);
      redirectAfterLogin(user);
    } catch (err) {
      setError(err.message || 'Đăng nhập thất bại.');
    }
  };

  const handleQuickLogin = async (role) => {
    setError('');
    try {
      const user = await quickLogin(role);
      toast.success(`Đã đăng nhập nhanh với vai trò ${user.role} (${user.fullName})`);
      redirectAfterLogin(user);
    } catch (err) {
      setError(err.message || 'Không thể đăng nhập nhanh.');
    }
  };

  return (
    <Card style={{ padding: 'var(--space-6)' }}>
      <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, marginBottom: 4 }}>Đăng nhập hệ thống</h2>
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-5)' }}>
        Truy cập tài khoản mua sắm hoặc bảng điều khiển vận hành NEXCORE.
      </p>

      {error && (
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-error-soft)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            color: '#fca5a5',
            fontSize: 'var(--text-sm)',
            marginBottom: 'var(--space-4)',
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex-col gap-4">
        <Input
          label="Email đăng nhập"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leftIcon={<Mail size={16} />}
          placeholder="name@nexcore.vn"
        />

        <Input
          label="Mật khẩu"
          type={showPwd ? 'text' : 'password'}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          leftIcon={<Lock size={16} />}
          rightIcon={
            <button type="button" onClick={() => setShowPwd((v) => !v)} aria-label="Hiện/ẩn mật khẩu">
              {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
          placeholder="••••••••"
        />

        <Button type="submit" variant="primary" size="lg" block loading={loading}>
          Đăng nhập
        </Button>
      </form>

      <div style={{ marginTop: 'var(--space-4)', textAlign: 'center', fontSize: 'var(--text-sm)' }}>
        <span className="text-secondary">Chưa có tài khoản khách hàng? </span>
        <Link to="/register" className="text-accent" style={{ fontWeight: 600 }}>
          Đăng ký ngay
        </Link>
      </div>

      <QuickDemoLogin onQuickLogin={handleQuickLogin} loading={loading} />
    </Card>
  );
}

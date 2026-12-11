import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, Phone, User } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { Input } from '../../../components/forms/Input';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';

export function RegisterPage() {
  useDocumentTitle('Đăng ký tài khoản');
  const navigate = useNavigate();
  const toast = useToast();
  const { register, loading } = useAuth();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Mật khẩu xác nhận không trùng khớp.');
      return;
    }
    try {
      const created = await register(form);
      toast.success(`Đăng ký thành công! Chào mừng ${created.fullName} đến với NEXCORE.`);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Không thể tạo tài khoản.');
    }
  };

  return (
    <Card style={{ padding: 'var(--space-6)' }}>
      <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 800, marginBottom: 4 }}>Tạo tài khoản mới</h2>
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-5)' }}>
        Trở thành thành viên NEXCORE để lưu cấu hình yêu thích, nhận mã ưu đãi và theo dõi đơn hàng.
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
          label="Họ và tên"
          required
          value={form.fullName}
          onChange={handleChange('fullName')}
          leftIcon={<User size={16} />}
          placeholder="Nguyễn Văn An"
        />
        <Input
          label="Email"
          type="email"
          required
          value={form.email}
          onChange={handleChange('email')}
          leftIcon={<Mail size={16} />}
          placeholder="an.nguyen@example.com"
        />
        <Input
          label="Số điện thoại"
          type="tel"
          required
          value={form.phone}
          onChange={handleChange('phone')}
          leftIcon={<Phone size={16} />}
          placeholder="0912345678"
        />
        <Input
          label="Mật khẩu"
          type="password"
          required
          value={form.password}
          onChange={handleChange('password')}
          leftIcon={<Lock size={16} />}
          placeholder="Tối thiểu 6 ký tự"
        />
        <Input
          label="Xác nhận mật khẩu"
          type="password"
          required
          value={form.confirmPassword}
          onChange={handleChange('confirmPassword')}
          leftIcon={<Lock size={16} />}
          placeholder="Nhập lại mật khẩu"
        />

        <Button type="submit" variant="primary" size="lg" block loading={loading}>
          Đăng ký thành viên
        </Button>
      </form>

      <div style={{ marginTop: 'var(--space-4)', textAlign: 'center', fontSize: 'var(--text-sm)' }}>
        <span className="text-secondary">Đã có tài khoản? </span>
        <Link to="/login" className="text-accent" style={{ fontWeight: 600 }}>
          Đăng nhập
        </Link>
      </div>
    </Card>
  );
}

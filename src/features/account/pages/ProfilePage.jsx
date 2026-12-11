import React, { useState } from 'react';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { Modal } from '../../../components/feedback/Modal';
import { Input } from '../../../components/forms/Input';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { userService } from '../../../services/userService';
import { generateId } from '../../../utils/helpers';
import { isValidVietnamPhone } from '../../../utils/validators';

export function ProfilePage() {
  useDocumentTitle('Hồ sơ cá nhân');
  const toast = useToast();
  const { user, syncSession } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  const [addrModalOpen, setAddrModalOpen] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: 'Nhà riêng',
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    city: 'Hà Nội',
    district: '',
    street: '',
  });

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error('Họ tên không được để trống.');
      return;
    }
    if (!isValidVietnamPhone(phone)) {
      toast.error('Số điện thoại không hợp lệ.');
      return;
    }
    setSaving(true);
    try {
      await userService.updateProfile(user.id, { fullName, phone });
      syncSession();
      toast.success('Đã cập nhật thông tin cá nhân.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newAddr.district.trim() || !newAddr.street.trim()) {
      toast.error('Vui lòng điền đầy đủ Quận/Huyện và Địa chỉ chi tiết.');
      return;
    }
    const existing = user.addresses || [];
    const created = {
      ...newAddr,
      id: generateId('addr'),
      isDefault: existing.length === 0,
    };
    await userService.updateProfile(user.id, {
      addresses: [...existing, created],
    });
    syncSession();
    setAddrModalOpen(false);
    setNewAddr({
      label: 'Văn phòng',
      fullName: user.fullName,
      phone: user.phone,
      city: 'Hà Nội',
      district: '',
      street: '',
    });
    toast.success('Đã thêm địa chỉ giao hàng mới.');
  };

  const handleDeleteAddress = async (addrId) => {
    const filtered = (user.addresses || []).filter((a) => a.id !== addrId);
    await userService.updateProfile(user.id, { addresses: filtered });
    syncSession();
    toast.info('Đã xóa địa chỉ.');
  };

  return (
    <div className="flex-col gap-6">
      <Card>
        <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginBottom: 'var(--space-4)' }}>
          Thông tin tài khoản
        </h2>
        <form onSubmit={handleSaveProfile} className="flex-col gap-4" style={{ maxWidth: 520 }}>
          <Input label="Email đăng nhập" value={user?.email || ''} disabled />
          <Input label="Họ và tên" required value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <Input label="Số điện thoại" required value={phone} onChange={(e) => setPhone(e.target.value)} />
          <div>
            <Button type="submit" variant="primary" loading={saving}>
              Lưu thay đổi
            </Button>
          </div>
        </form>
      </Card>

      <Card className="flex-col gap-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>Sổ địa chỉ giao hàng</h2>
          <Button size="sm" variant="secondary" onClick={() => setAddrModalOpen(true)} leftIcon={<Plus size={15} />}>
            Thêm địa chỉ mới
          </Button>
        </div>

        {(user?.addresses || []).length === 0 ? (
          <p className="text-secondary" style={{ fontSize: 'var(--text-sm)' }}>
            Bạn chưa lưu địa chỉ nhận hàng nào.
          </p>
        ) : (
          <div className="flex-col gap-3">
            {user.addresses.map((addr) => (
              <div
                key={addr.id}
                style={{
                  padding: '14px 16px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-surface-subtle)',
                  border: '1px solid var(--color-border-strong)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 12,
                }}
              >
                <div className="flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <MapPin size={15} className="text-accent" />
                    <strong>{addr.label}</strong>
                    {addr.isDefault && <Badge variant="primary">Mặc định</Badge>}
                  </div>
                  <div style={{ fontSize: 'var(--text-sm)' }}>
                    {addr.fullName} • <span className="mono">{addr.phone}</span>
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                    {addr.street}, {addr.district}, {addr.city}
                  </div>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => handleDeleteAddress(addr.id)}
                  style={{ color: 'var(--color-error)' }}
                  aria-label="Xóa địa chỉ"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={addrModalOpen} onClose={() => setAddrModalOpen(false)} title="Thêm địa chỉ nhận hàng">
        <form onSubmit={handleAddAddress} className="flex-col gap-3">
          <Input
            label="Nhãn địa chỉ (Nhà riêng / Công ty)"
            value={newAddr.label}
            onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
          />
          <Input
            label="Người nhận"
            required
            value={newAddr.fullName}
            onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
          />
          <Input
            label="Số điện thoại"
            required
            value={newAddr.phone}
            onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Input
              label="Tỉnh / Thành phố"
              required
              value={newAddr.city}
              onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
            />
            <Input
              label="Quận / Huyện"
              required
              value={newAddr.district}
              onChange={(e) => setNewAddr({ ...newAddr, district: e.target.value })}
            />
          </div>
          <Input
            label="Địa chỉ chi tiết"
            required
            value={newAddr.street}
            onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
          />
          <div className="flex justify-end gap-2" style={{ marginTop: 8 }}>
            <Button type="button" variant="ghost" onClick={() => setAddrModalOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" variant="primary">
              Lưu địa chỉ
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

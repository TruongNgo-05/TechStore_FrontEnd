import React, { useCallback, useEffect, useState } from 'react';
import { Lock, Search, Unlock } from 'lucide-react';
import { Badge } from '../../../components/common/Badge';
import { Button } from '../../../components/common/Button';
import { Card } from '../../../components/common/Card';
import { DataTable } from '../../../components/data/DataTable';
import { Input } from '../../../components/forms/Input';
import { Select } from '../../../components/forms/Select';
import { ROLE_BADGE_VARIANT, ROLE_LABELS, ROLES } from '../../../constants/roles';
import { useAuth } from '../../../contexts/AuthContext';
import { useToast } from '../../../contexts/ToastContext';
import { useDebounce } from '../../../hooks/useDebounce';
import { useDocumentTitle } from '../../../hooks/useDocumentTitle';
import { userService } from '../../../services/userService';
import { formatDate } from '../../../utils/formatters';

export function AdminUsersPage() {
  useDocumentTitle('Quản lý Người dùng & Phân quyền');
  const toast = useToast();
  const { user: currentUser } = useAuth();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 220);
  const [roleFilter, setRoleFilter] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const list = await userService.list({ search: debouncedSearch, role: roleFilter });
      setUsers(list);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, roleFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleChangeRole = async (targetUser, newRole) => {
    if (targetUser.id === currentUser.id) {
      toast.warning('Không thể tự thay đổi vai trò của tài khoản Admin đang đăng nhập.');
      return;
    }
    await userService.updateAdmin(targetUser.id, { role: newRole });
    toast.success(`Đã cập nhật vai trò của ${targetUser.fullName} thành ${ROLE_LABELS[newRole]}.`);
    loadUsers();
  };

  const handleToggleLock = async (targetUser) => {
    if (targetUser.id === currentUser.id) {
      toast.warning('Không thể tự khóa tài khoản đang đăng nhập.');
      return;
    }
    const nextStatus = targetUser.status === 'LOCKED' ? 'ACTIVE' : 'LOCKED';
    await userService.updateAdmin(targetUser.id, { status: nextStatus });
    toast.info(
      nextStatus === 'LOCKED'
        ? `Đã khóa tài khoản ${targetUser.email}.`
        : `Đã mở khóa tài khoản ${targetUser.email}.`
    );
    loadUsers();
  };

  const columns = [
    {
      key: 'user',
      title: 'Tài khoản',
      render: (row) => (
        <div>
          <div style={{ fontWeight: 700 }}>{row.fullName}</div>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
            {row.email} • <span className="mono">{row.phone}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      title: 'Vai trò hiện tại',
      render: (row) => <Badge variant={ROLE_BADGE_VARIANT[row.role] || 'neutral'}>{ROLE_LABELS[row.role]}</Badge>,
    },
    {
      key: 'assignRole',
      title: 'Phân quyền',
      render: (row) => (
        <div style={{ minWidth: 175 }}>
          <Select
            disabled={row.id === currentUser.id}
            value={row.role}
            onChange={(e) => handleChangeRole(row, e.target.value)}
            options={[
              { value: ROLES.CUSTOMER, label: ROLE_LABELS[ROLES.CUSTOMER] },
              { value: ROLES.STAFF, label: ROLE_LABELS[ROLES.STAFF] },
              { value: ROLES.ADMIN, label: ROLE_LABELS[ROLES.ADMIN] },
            ]}
          />
        </div>
      ),
    },
    {
      key: 'status',
      title: 'Trạng thái',
      render: (row) => (
        <Badge variant={row.status === 'ACTIVE' ? 'success' : 'error'}>
          {row.status === 'ACTIVE' ? 'Hoạt động' : 'Bị khóa'}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      title: 'Ngày tạo',
      render: (row) => <span style={{ fontSize: 'var(--text-xs)' }}>{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'actions',
      title: 'Kiểm soát',
      render: (row) => (
        <Button
          size="sm"
          variant={row.status === 'ACTIVE' ? 'danger' : 'secondary'}
          disabled={row.id === currentUser.id}
          onClick={() => handleToggleLock(row)}
          leftIcon={row.status === 'ACTIVE' ? <Lock size={14} /> : <Unlock size={14} />}
        >
          {row.status === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}
        </Button>
      ),
    },
  ];

  return (
    <div className="flex-col gap-5">
      <div>
        <h1 className="section-title">Quản lý Người dùng & Phân quyền RBAC</h1>
        <p className="section-subtitle">
          Điều chỉnh quyền hạn giữa Khách hàng, Nhân viên vận hành và Quản trị viên hệ thống
        </p>
      </div>

      <Card style={{ padding: 'var(--space-4)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <Input
            placeholder="Tìm theo họ tên, email, số điện thoại..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leftIcon={<Search size={16} />}
          />
          <Select
            placeholder="Tất cả vai trò"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            options={[
              { value: ROLES.CUSTOMER, label: ROLE_LABELS[ROLES.CUSTOMER] },
              { value: ROLES.STAFF, label: ROLE_LABELS[ROLES.STAFF] },
              { value: ROLES.ADMIN, label: ROLE_LABELS[ROLES.ADMIN] },
            ]}
          />
        </div>
      </Card>

      <DataTable columns={columns} data={users} loading={loading} />
    </div>
  );
}

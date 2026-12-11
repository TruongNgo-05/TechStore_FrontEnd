import { ROLES } from '../constants/roles';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { generateId } from '../utils/helpers';
import { isValidEmail, isValidVietnamPhone } from '../utils/validators';
import { ensureMockSeeded } from './seed';
import { mockStorage } from './store';

function sanitizeUser(user) {
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
}

export const mockAuthHandler = {
  getCurrentSession() {
    ensureMockSeeded();
    const session = mockStorage.getJSON(STORAGE_KEYS.SESSION, null);
    if (!session?.userId) return null;
    const users = mockStorage.getJSON(STORAGE_KEYS.USERS, []);
    const found = users.find((u) => u.id === session.userId);
    if (!found || found.status === 'LOCKED') {
      mockStorage.removeItem(STORAGE_KEYS.SESSION);
      return null;
    }
    return sanitizeUser(found);
  },

  login({ email, password }) {
    ensureMockSeeded();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const users = mockStorage.getJSON(STORAGE_KEYS.USERS, []);
    const user = users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user || user.password !== password) {
      throw new Error('Email hoặc mật khẩu không chính xác.');
    }
    if (user.status === 'LOCKED') {
      throw new Error('Tài khoản của bạn đã bị tạm khóa. Vui lòng liên hệ quản trị viên.');
    }

    mockStorage.setJSON(STORAGE_KEYS.SESSION, {
      userId: user.id,
      token: `mock-jwt-${user.id}-${Date.now()}`,
      loggedInAt: new Date().toISOString(),
    });
    return sanitizeUser(user);
  },

  quickLoginByRole(role) {
    ensureMockSeeded();
    const users = mockStorage.getJSON(STORAGE_KEYS.USERS, []);
    const target = users.find((u) => u.role === role && u.status === 'ACTIVE');
    if (!target) {
      throw new Error(`Không tìm thấy tài khoản mẫu hoạt động cho vai trò ${role}.`);
    }
    mockStorage.setJSON(STORAGE_KEYS.SESSION, {
      userId: target.id,
      token: `mock-jwt-${target.id}-${Date.now()}`,
      loggedInAt: new Date().toISOString(),
    });
    return sanitizeUser(target);
  },

  register({ fullName, email, phone, password }) {
    ensureMockSeeded();
    const cleanName = String(fullName || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = String(phone || '').trim();

    if (!cleanName) throw new Error('Vui lòng nhập họ và tên.');
    if (!isValidEmail(cleanEmail)) throw new Error('Địa chỉ email không hợp lệ.');
    if (!isValidVietnamPhone(cleanPhone)) throw new Error('Số điện thoại không hợp lệ.');
    if (String(password || '').length < 6) {
      throw new Error('Mật khẩu phải có ít nhất 6 ký tự.');
    }

    const users = mockStorage.getJSON(STORAGE_KEYS.USERS, []);
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('Email này đã được đăng ký trên hệ thống.');
    }

    const initials = cleanName
      .split(' ')
      .filter(Boolean)
      .slice(-2)
      .map((part) => part[0].toUpperCase())
      .join('');

    const newUser = {
      id: generateId('user'),
      fullName: cleanName,
      email: cleanEmail,
      password,
      phone: cleanPhone,
      role: ROLES.CUSTOMER,
      status: 'ACTIVE',
      tier: 'NEXCORE Member',
      avatarInitials: initials || 'NX',
      addresses: [],
      createdAt: new Date().toISOString(),
    };

    users.unshift(newUser);
    mockStorage.setJSON(STORAGE_KEYS.USERS, users);
    mockStorage.setJSON(STORAGE_KEYS.SESSION, {
      userId: newUser.id,
      token: `mock-jwt-${newUser.id}-${Date.now()}`,
      loggedInAt: new Date().toISOString(),
    });
    return sanitizeUser(newUser);
  },

  logout() {
    mockStorage.removeItem(STORAGE_KEYS.SESSION);
    return true;
  },
};

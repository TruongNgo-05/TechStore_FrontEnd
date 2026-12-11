export const ROLES = {
  GUEST: 'GUEST',
  CUSTOMER: 'CUSTOMER',
  STAFF: 'STAFF',
  ADMIN: 'ADMIN',
};

export const ROLE_LABELS = {
  [ROLES.GUEST]: 'Khách vãng lai',
  [ROLES.CUSTOMER]: 'Khách hàng',
  [ROLES.STAFF]: 'Nhân viên vận hành',
  [ROLES.ADMIN]: 'Quản trị viên',
};

export const ROLE_BADGE_VARIANT = {
  [ROLES.GUEST]: 'neutral',
  [ROLES.CUSTOMER]: 'accent',
  [ROLES.STAFF]: 'warning',
  [ROLES.ADMIN]: 'primary',
};

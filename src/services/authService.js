import { mockAuthHandler } from '../mocks/auth';
import { executeService } from './httpClient';

export const authService = {
  getSession() {
    return mockAuthHandler.getCurrentSession();
  },
  login(credentials) {
    return executeService(() => mockAuthHandler.login(credentials));
  },
  quickLogin(role) {
    return executeService(() => mockAuthHandler.quickLoginByRole(role), 120);
  },
  register(payload) {
    return executeService(() => mockAuthHandler.register(payload));
  },
  logout() {
    return mockAuthHandler.logout();
  },
};

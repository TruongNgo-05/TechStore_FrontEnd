import { mockHandlers } from '../mocks/handlers';
import { executeService } from './httpClient';

export const userService = {
  list(params) {
    return executeService(() => mockHandlers.getUsers(params), 120);
  },
  updateAdmin(userId, updates) {
    return executeService(() => mockHandlers.updateUserAdmin(userId, updates), 150);
  },
  updateProfile(userId, updates) {
    return executeService(() => mockHandlers.updateProfile(userId, updates), 150);
  },
  resetDemo() {
    return executeService(() => mockHandlers.resetDemoData(), 200);
  },
};

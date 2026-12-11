import { mockHandlers } from '../mocks/handlers';
import { executeService } from './httpClient';

export const dashboardService = {
  getMetrics() {
    return executeService(() => mockHandlers.getDashboardMetrics(), 160);
  },
};

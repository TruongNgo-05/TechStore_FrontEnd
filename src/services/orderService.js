import { mockHandlers } from '../mocks/handlers';
import { executeService } from './httpClient';

export const orderService = {
  list(params) {
    return executeService(() => mockHandlers.queryOrders(params));
  },
  getById(orderId) {
    return executeService(() => mockHandlers.getOrderById(orderId), 120);
  },
  create(payload) {
    return executeService(() => mockHandlers.createOrder(payload), 240);
  },
  updateStatus(payload) {
    return executeService(() => mockHandlers.updateOrderStatus(payload), 180);
  },
};

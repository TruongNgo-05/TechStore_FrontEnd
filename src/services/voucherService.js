import { mockHandlers } from '../mocks/handlers';
import { executeService } from './httpClient';

export const voucherService = {
  list(params) {
    return executeService(() => mockHandlers.getVouchers(params), 100);
  },
  validate(code, subtotal) {
    return executeService(() => mockHandlers.validateVoucher(code, subtotal), 120);
  },
  save(payload) {
    return executeService(() => mockHandlers.saveVoucher(payload), 150);
  },
  remove(voucherId) {
    return executeService(() => mockHandlers.deleteVoucher(voucherId), 150);
  },
};

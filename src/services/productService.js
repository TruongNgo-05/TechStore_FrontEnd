import { mockHandlers } from '../mocks/handlers';
import { executeService } from './httpClient';

export const productService = {
  list(params) {
    return executeService(() => mockHandlers.queryProducts(params));
  },
  getDetail(idOrSlug) {
    return executeService(() => mockHandlers.getProductByIdOrSlug(idOrSlug), 120);
  },
  save(payload) {
    return executeService(() => mockHandlers.saveProduct(payload));
  },
  updateStock(productId, stock) {
    return executeService(() => mockHandlers.updateProductStock(productId, stock), 120);
  },
  remove(productId) {
    return executeService(() => mockHandlers.deleteProduct(productId), 140);
  },
};

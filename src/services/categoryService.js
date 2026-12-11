import { mockHandlers } from '../mocks/handlers';
import { executeService } from './httpClient';

export const categoryService = {
  list(params) {
    return executeService(() => mockHandlers.getCategories(params), 100);
  },
  save(payload) {
    return executeService(() => mockHandlers.saveCategory(payload), 140);
  },
  remove(categoryId) {
    return executeService(() => mockHandlers.deleteCategory(categoryId), 140);
  },
};

import { CURRENT_SEED_VERSION, STORAGE_KEYS } from '../constants/storageKeys';
import { deepClone } from '../utils/helpers';
import { INITIAL_CATEGORIES } from './data/categories';
import { INITIAL_PRODUCTS } from './data/products';
import { INITIAL_USERS } from './data/users';
import { INITIAL_ORDERS } from './data/orders';
import { INITIAL_VOUCHERS } from './data/vouchers';
import { INITIAL_REVIEWS } from './data/reviews';
import { mockStorage } from './store';

export function ensureMockSeeded(forceReset = false) {
  const savedVersion = mockStorage.getItem(STORAGE_KEYS.SEED_VERSION);
  if (!forceReset && savedVersion === CURRENT_SEED_VERSION) {
    return false;
  }

  mockStorage.setJSON(STORAGE_KEYS.CATEGORIES, deepClone(INITIAL_CATEGORIES));
  mockStorage.setJSON(STORAGE_KEYS.PRODUCTS, deepClone(INITIAL_PRODUCTS));
  mockStorage.setJSON(STORAGE_KEYS.USERS, deepClone(INITIAL_USERS));
  mockStorage.setJSON(STORAGE_KEYS.ORDERS, deepClone(INITIAL_ORDERS));
  mockStorage.setJSON(STORAGE_KEYS.VOUCHERS, deepClone(INITIAL_VOUCHERS));
  mockStorage.setJSON(STORAGE_KEYS.REVIEWS, deepClone(INITIAL_REVIEWS));
  mockStorage.setItem(STORAGE_KEYS.SEED_VERSION, CURRENT_SEED_VERSION);

  if (forceReset) {
    mockStorage.removeItem(STORAGE_KEYS.SESSION);
    mockStorage.removeItem(STORAGE_KEYS.CART);
    mockStorage.removeItem(STORAGE_KEYS.WISHLIST);
    mockStorage.removeItem(STORAGE_KEYS.COMPARE);
  }
  return true;
}

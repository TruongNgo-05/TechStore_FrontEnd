import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { APP_CONFIG } from '../config/appConfig';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { mockStorage } from '../mocks/store';
import { useToast } from './ToastContext';

const CompareContext = createContext(null);

export function CompareProvider({ children }) {
  const toast = useToast();
  const [compareIds, setCompareIds] = useState(() => mockStorage.getJSON(STORAGE_KEYS.COMPARE, []));
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    mockStorage.setJSON(STORAGE_KEYS.COMPARE, compareIds);
  }, [compareIds]);

  const toggleCompare = useCallback(
    (productId) => {
      setCompareIds((prev) => {
        if (prev.includes(productId)) {
          return prev.filter((id) => id !== productId);
        }
        if (prev.length >= APP_CONFIG.maxCompareItems) {
          toast.warning(`Chỉ có thể so sánh tối đa ${APP_CONFIG.maxCompareItems} sản phẩm cùng lúc.`);
          return prev;
        }
        toast.info('Đã thêm sản phẩm vào danh sách so sánh thông số.');
        return [...prev, productId];
      });
    },
    [toast]
  );

  const removeCompare = useCallback((productId) => {
    setCompareIds((prev) => prev.filter((id) => id !== productId));
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    setIsModalOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      compareIds,
      isComparing: (id) => compareIds.includes(id),
      toggleCompare,
      removeCompare,
      clearCompare,
      isModalOpen,
      openCompareModal: () => setIsModalOpen(true),
      closeCompareModal: () => setIsModalOpen(false),
    }),
    [compareIds, toggleCompare, removeCompare, clearCompare, isModalOpen]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used within CompareProvider');
  return ctx;
}

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { mockStorage } from '../mocks/store';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => mockStorage.getJSON(STORAGE_KEYS.CART, []));
  const [wishlistIds, setWishlistIds] = useState(() =>
    mockStorage.getJSON(STORAGE_KEYS.WISHLIST, ['prod-01', 'prod-08'])
  );

  useEffect(() => {
    mockStorage.setJSON(STORAGE_KEYS.CART, items);
  }, [items]);

  useEffect(() => {
    mockStorage.setJSON(STORAGE_KEYS.WISHLIST, wishlistIds);
  }, [wishlistIds]);

  const addToCart = useCallback((product, variant = null, quantity = 1) => {
    const selectedVariant = variant || product.variants?.[0] || {
      id: 'default',
      label: 'Phiên bản tiêu chuẩn',
      priceDelta: 0,
    };
    const unitPrice = Number(product.price) + Number(selectedVariant.priceDelta || 0);
    const key = `${product.id}__${selectedVariant.id}`;

    setItems((prev) => {
      const existingIdx = prev.findIndex((it) => it.key === key);
      if (existingIdx !== -1) {
        const next = [...prev];
        const maxStock = Math.max(1, Number(product.stock) || 99);
        next[existingIdx] = {
          ...next[existingIdx],
          quantity: Math.min(maxStock, next[existingIdx].quantity + quantity),
          unitPrice,
          maxStock,
        };
        return next;
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          slug: product.slug,
          sku: product.sku,
          name: product.name,
          brand: product.brand,
          image: product.images?.[0] || '/images/fallback-product.svg',
          variantId: selectedVariant.id,
          variantLabel: selectedVariant.label,
          unitPrice,
          quantity: Math.min(Math.max(1, quantity), Math.max(1, Number(product.stock) || 99)),
          maxStock: Math.max(1, Number(product.stock) || 99),
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((key, quantity) => {
    const safeQty = Math.floor(Number(quantity) || 0);
    if (safeQty <= 0) {
      setItems((prev) => prev.filter((it) => it.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((it) =>
        it.key === key ? { ...it, quantity: Math.min(it.maxStock || 99, safeQty) } : it
      )
    );
  }, []);

  const removeFromCart = useCallback((key) => {
    setItems((prev) => prev.filter((it) => it.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const toggleWishlist = useCallback((productId) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const value = useMemo(() => {
    const totalItems = items.reduce((sum, it) => sum + it.quantity, 0);
    const subtotal = items.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0);
    return {
      items,
      totalItems,
      subtotal,
      wishlistIds,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted: (id) => wishlistIds.includes(id),
    };
  }, [items, wishlistIds, addToCart, updateQuantity, removeFromCart, clearCart, toggleWishlist]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

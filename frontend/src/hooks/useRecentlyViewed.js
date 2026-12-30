import { useState, useCallback } from 'react';

const STORAGE_KEY = 'atelier_recently_viewed';
const MAX_ITEMS = 6;

export function useRecentlyViewed() {
  const [recent, setRecent] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const recordProductView = useCallback((product) => {
    if (!product?._id) return;
    setRecent((prev) => {
      const filtered = prev.filter((p) => p._id !== product._id);
      const compact = {
        _id: product._id,
        name: product.name,
        slug: product.slug,
        sellingPrice: product.sellingPrice,
        originalPrice: product.originalPrice,
        images: product.images?.slice(0, 2) || [],
        colors: product.colors || [],
        sizes: product.sizes || [],
        isNewArrival: product.isNewArrival,
        totalStock: product.totalStock,
      };
      const next = [compact, ...filtered].slice(0, MAX_ITEMS);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { recent, recordProductView };
}

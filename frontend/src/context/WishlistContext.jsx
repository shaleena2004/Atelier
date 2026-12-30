import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);

  const loadWishlist = useCallback(async () => {
    if (!user) {
      setProducts([]);
      return;
    }
    try {
      const res = await api.get('/wishlist');
      setProducts(res.data.data || []);
    } catch {
      setProducts([]);
    }
  }, [user]);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const toggleWishlist = async (productId) => {
    const res = await api.post('/wishlist/toggle', { productId });
    setProducts(res.data.data.products || []);
    return res.data.data.action;
  };

  const isInWishlist = (productId) => products.some((p) => p._id === productId);

  return (
    <WishlistContext.Provider
      value={{
        products,
        toggleWishlist,
        isInWishlist,
        refreshWishlist: loadWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);

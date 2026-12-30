import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);
const LOCAL_CART_KEY = 'atelier_guest_cart';

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadCart = useCallback(async () => {
    if (user && user.role === 'CUSTOMER') {
      setLoading(true);
      try {
        const guestItems = JSON.parse(localStorage.getItem(LOCAL_CART_KEY) || '[]');
        if (guestItems.length > 0) {
          const syncPayload = guestItems.map((g) => ({
            productId: g.product._id,
            size: g.size,
            color: g.color,
            quantity: g.quantity,
          }));
          const res = await api.post('/cart/sync', { items: syncPayload });
          setItems(res.data.data.items || []);
          localStorage.removeItem(LOCAL_CART_KEY);
        } else {
          const res = await api.get('/cart');
          setItems(res.data.data.items || []);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    } else {
      const saved = JSON.parse(localStorage.getItem(LOCAL_CART_KEY) || '[]');
      setItems(saved);
    }
  }, [user]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const saveGuestCart = (nextItems) => {
    setItems(nextItems);
    localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(nextItems));
  };

  const addToCart = async (product, size, color, quantity = 1) => {
    if (user && user.role === 'CUSTOMER') {
      const res = await api.post('/cart', {
        productId: product._id,
        size,
        color,
        quantity,
      });
      setItems(res.data.data.items || []);
    } else {
      const next = [...items];
      const idx = next.findIndex(
        (i) => i.product._id === product._id && i.size === size && i.color === color
      );
      if (idx > -1) {
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
      } else {
        next.push({
          _id: `${product._id}-${size}-${color}`,
          product,
          size,
          color,
          quantity,
        });
      }
      saveGuestCart(next);
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (user && user.role === 'CUSTOMER') {
      const res = await api.put(`/cart/${itemId}`, { quantity });
      setItems(res.data.data.items || []);
    } else {
      const next =
        quantity <= 0
          ? items.filter((i) => i._id !== itemId)
          : items.map((i) => (i._id === itemId ? { ...i, quantity } : i));
      saveGuestCart(next);
    }
  };

  const removeItem = async (itemId) => {
    if (user && user.role === 'CUSTOMER') {
      const res = await api.delete(`/cart/${itemId}`);
      setItems(res.data.data.items || []);
    } else {
      saveGuestCart(items.filter((i) => i._id !== itemId));
    }
  };

  const clearCart = () => {
    setItems([]);
    localStorage.removeItem(LOCAL_CART_KEY);
  };

  const subtotal = items.reduce(
    (sum, item) => sum + (item.product?.sellingPrice || 0) * item.quantity,
    0
  );

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        subtotal,
        itemCount,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart: loadCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);

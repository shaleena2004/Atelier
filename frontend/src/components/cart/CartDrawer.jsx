import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Minus, Plus, Trash2, ArrowRight } from 'lucide-react';
import { useUI } from '../../context/UIContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { getImageUrl } from '../../services/api';
import { formatLKR } from '../../utils/formatters';
import { ATELIER_EASE } from '../motion/AtelierMotion';

const FREE_DELIVERY_THRESHOLD = 25000;

export default function CartDrawer() {
  const { cartDrawerOpen, closeCartDrawer } = useUI();
  const { items, subtotal, itemCount, updateQuantity, removeItem } = useCart();
  const { addToast } = useToast();

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && cartDrawerOpen) closeCartDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cartDrawerOpen, closeCartDrawer]);

  const progress = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));
  const remaining = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotal);

  const handleQty = async (itemId, qty) => {
    try {
      await updateQuantity(itemId, qty);
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not update bag.', 'error');
    }
  };

  return (
    <AnimatePresence>
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={closeCartDrawer}
            className="fixed inset-0 bg-obsidian/45 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.45, ease: ATELIER_EASE }}
            className="relative z-10 w-full max-w-md bg-ivory h-full flex flex-col border-l border-beige shadow-2xl"
            aria-label="Shopping Bag"
          >
            {/* Header */}
            <div className="px-7 py-6 border-b border-beige flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-taupe">ATELIER</p>
                <h2 className="font-serif text-2xl font-normal">Shopping Bag ({itemCount})</h2>
              </div>
              <button
                type="button"
                onClick={closeCartDrawer}
                className="p-2 text-taupe hover:text-obsidian transition-colors"
                aria-label="Close bag"
              >
                <X className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Complimentary Delivery Progress */}
            <div className="px-7 py-4 bg-cream border-b border-beige">
              <p className="text-[11px] text-espresso mb-2">
                {remaining === 0
                  ? 'You have unlocked complimentary islandwide delivery.'
                  : `Add ${formatLKR(remaining)} more for complimentary delivery.`}
              </p>
              <div className="h-[2px] w-full bg-sand overflow-hidden">
                <motion.div
                  className="h-full bg-obsidian"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5, ease: ATELIER_EASE }}
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-7 divide-y divide-beige">
              {items.length === 0 ? (
                <div className="py-24 text-center">
                  <p className="font-serif text-2xl mb-2">Your bag is empty</p>
                  <p className="text-xs text-taupe mb-6">
                    Discover our latest silhouettes and wardrobe foundations.
                  </p>
                  <Link to="/shop" onClick={closeCartDrawer} className="btn-primary">
                    Explore Boutique
                  </Link>
                </div>
              ) : (
                items.map((item) => {
                  const prod = item.product || {};
                  return (
                    <div key={item._id} className="py-5 flex gap-4">
                      <Link
                        to={`/product/${prod.slug}`}
                        onClick={closeCartDrawer}
                        className="w-20 aspect-[3/4] bg-cream flex-shrink-0 overflow-hidden"
                      >
                        <img
                          src={getImageUrl(prod.images?.[0]?.url)}
                          alt={prod.name}
                          className="w-full h-full object-cover"
                        />
                      </Link>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between gap-2">
                            <Link
                              to={`/product/${prod.slug}`}
                              onClick={closeCartDrawer}
                              className="font-serif text-base text-obsidian hover:text-espresso line-clamp-1"
                            >
                              {prod.name}
                            </Link>
                            <button
                              type="button"
                              onClick={() => removeItem(item._id)}
                              className="text-taupe hover:text-obsidian"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-[11px] text-taupe mt-0.5">
                            {item.size} • {item.color}
                          </p>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center border border-sand">
                            <button
                              type="button"
                              onClick={() => handleQty(item._id, item.quantity - 1)}
                              className="px-2.5 py-1 hover:bg-cream"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2.5 text-xs">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => handleQty(item._id, item.quantity + 1)}
                              className="px-2.5 py-1 hover:bg-cream"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-xs font-medium">
                            {formatLKR((prod.sellingPrice || 0) * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-7 border-t border-beige bg-cream/60 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="uppercase tracking-[0.18em] text-xs text-espresso">Subtotal</span>
                  <span className="font-medium text-obsidian">{formatLKR(subtotal)}</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/cart"
                    onClick={closeCartDrawer}
                    className="btn-secondary text-center py-3"
                  >
                    View Bag
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={closeCartDrawer}
                    className="btn-primary text-center py-3 flex items-center justify-center gap-2"
                  >
                    Checkout <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

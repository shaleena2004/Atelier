import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ArrowRight } from 'lucide-react';
import { useUI } from '../../context/UIContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { getImageUrl } from '../../services/api';
import { formatLKR } from '../../utils/formatters';
import { ATELIER_EASE } from '../motion/AtelierMotion';

export default function QuickViewModal() {
  const { quickViewProduct, closeQuickView, openCartDrawer } = useUI();
  const { addToCart } = useCart();
  const { addToast } = useToast();

  const [selectedSize, setSelectedSize] = useState('S');
  const [selectedColor, setSelectedColor] = useState('Default');
  const [activeImage, setActiveImage] = useState(0);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedSize(quickViewProduct.sizes?.[0] || 'S');
      setSelectedColor(quickViewProduct.colors?.[0]?.name || 'Default');
      setActiveImage(0);
    }
  }, [quickViewProduct]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && quickViewProduct) closeQuickView();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickViewProduct, closeQuickView]);

  const getAvailableStock = () => {
    if (!quickViewProduct) return 0;
    if (!quickViewProduct.variants || quickViewProduct.variants.length === 0) {
      return quickViewProduct.totalStock || 0;
    }
    const v = quickViewProduct.variants.find(
      (item) => item.size === selectedSize && item.color === selectedColor
    );
    return v ? v.stock : 0;
  };

  const handleAdd = async () => {
    if (!quickViewProduct) return;
    if (getAvailableStock() <= 0) {
      addToast('This size/colour selection is currently unavailable.', 'error');
      return;
    }
    setAdding(true);
    try {
      await addToCart(quickViewProduct, selectedSize, selectedColor, 1);
      closeQuickView();
      openCartDrawer();
      addToast(`${quickViewProduct.name} added to your bag.`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not add to bag.', 'error');
    } finally {
      setAdding(false);
    }
  };

  return (
    <AnimatePresence>
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeQuickView}
            className="fixed inset-0 bg-obsidian/55 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.4, ease: ATELIER_EASE }}
            className="relative z-10 bg-ivory max-w-4xl w-full grid grid-cols-1 md:grid-cols-12 border border-beige shadow-2xl overflow-hidden max-h-[90vh]"
          >
            <button
              type="button"
              onClick={closeQuickView}
              className="absolute top-4 right-4 z-20 p-2 bg-ivory/90 text-obsidian hover:bg-obsidian hover:text-ivory transition-colors"
              aria-label="Close quick view"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="md:col-span-6 bg-cream aspect-[3/4] relative overflow-hidden">
              <img
                src={getImageUrl(quickViewProduct.images?.[activeImage]?.url)}
                alt={quickViewProduct.name}
                className="w-full h-full object-cover"
              />
              {quickViewProduct.images?.length > 1 && (
                <div className="absolute bottom-4 left-4 flex gap-2">
                  {quickViewProduct.images.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveImage(i)}
                      className={`w-2.5 h-2.5 rounded-full transition-colors ${
                        activeImage === i ? 'bg-obsidian' : 'bg-ivory/70'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="md:col-span-6 p-7 sm:p-10 flex flex-col justify-between overflow-y-auto">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-taupe mb-2">
                  Quick View
                </p>
                <h2 className="font-serif text-3xl font-normal text-obsidian">
                  {quickViewProduct.name}
                </h2>
                <p className="mt-2 text-base font-medium text-obsidian">
                  {formatLKR(quickViewProduct.sellingPrice)}
                </p>
                <p className="mt-4 text-xs text-espresso leading-relaxed line-clamp-3">
                  {quickViewProduct.description}
                </p>

                {quickViewProduct.colors?.length > 0 && (
                  <div className="mt-6">
                    <p className="atelier-label">
                      Colour: <span className="text-obsidian">{selectedColor}</span>
                    </p>
                    <div className="flex gap-2.5">
                      {quickViewProduct.colors.map((c) => (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setSelectedColor(c.name)}
                          className={`w-6 h-6 rounded-full border p-0.5 ${
                            selectedColor === c.name
                              ? 'border-obsidian ring-1 ring-obsidian'
                              : 'border-sand'
                          }`}
                        >
                          <span
                            className="block w-full h-full rounded-full"
                            style={{ backgroundColor: c.hex || '#161412' }}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-6">
                  <p className="atelier-label">Size</p>
                  <div className="grid grid-cols-4 gap-2">
                    {(quickViewProduct.sizes || ['XS', 'S', 'M', 'L']).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`py-2.5 text-xs uppercase tracking-widest border transition-colors ${
                          selectedSize === sz
                            ? 'bg-obsidian text-ivory border-obsidian'
                            : 'border-sand hover:border-obsidian'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 space-y-3">
                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={adding || getAvailableStock() <= 0}
                  className="btn-primary w-full"
                >
                  {getAvailableStock() <= 0
                    ? 'Out of Stock in Selection'
                    : adding
                    ? 'Adding...'
                    : 'Add to Bag'}
                </button>
                <Link
                  to={`/product/${quickViewProduct.slug}`}
                  onClick={closeQuickView}
                  className="btn-ghost w-full justify-center gap-2 py-2"
                >
                  View Full Piece Details <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

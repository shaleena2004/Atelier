import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Ruler, X, Minus, Plus, Maximize2 } from 'lucide-react';
import api, { getImageUrl } from '../../services/api';
import { formatLKR } from '../../utils/formatters';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useUI } from '../../context/UIContext';
import { useRecentlyViewed } from '../../hooks/useRecentlyViewed';
import ProductCard from '../../components/product/ProductCard';
import LoadingState from '../../components/common/LoadingState';
import { ATELIER_EASE } from '../../components/motion/AtelierMotion';

export default function ProductDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { user } = useAuth();
  const { addToast } = useToast();
  const { openCartDrawer } = useUI();
  const { recent, recordProductView } = useRecentlyViewed();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/products/${slug}`)
      .then((res) => {
        const prod = res.data.data.product;
        setProduct(prod);
        setRelated(res.data.data.related || []);
        setSelectedSize(prod.sizes?.[0] || 'S');
        setSelectedColor(prod.colors?.[0]?.name || 'Default');
        setActiveImage(0);
        setQuantity(1);
        recordProductView(prod);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug, recordProductView]);

  if (loading) return <LoadingState fullPage />;
  if (!product) {
    return (
      <div className="atelier-container py-24 text-center">
        <h1 className="font-serif text-3xl mb-4">Piece Not Found</h1>
        <Link to="/shop" className="btn-primary">
          Return to Shop
        </Link>
      </div>
    );
  }

  const images =
    product.images?.length > 0 ? product.images : [{ url: '', alt: product.name }];

  const getAvailableStock = () => {
    if (!product.variants || product.variants.length === 0) {
      return product.totalStock || 0;
    }
    const v = product.variants.find(
      (item) => item.size === selectedSize && item.color === selectedColor
    );
    return v ? v.stock : 0;
  };

  const availableStock = getAvailableStock();
  const wishlisted = isInWishlist(product._id);
  const onSale = product.originalPrice && product.originalPrice > product.sellingPrice;
  const recentlyViewedOthers = recent.filter((r) => r._id !== product._id).slice(0, 4);

  const handleAddToCart = async () => {
    if (availableStock < quantity) {
      addToast('Selected size/colour is out of stock.', 'error');
      return;
    }
    setAdding(true);
    try {
      await addToCart(product, selectedSize, selectedColor, quantity);
      openCartDrawer();
      addToast(`${product.name} added to your bag.`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not add to bag.', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async () => {
    if (!user) {
      addToast('Please sign in to save items to your wishlist.');
      navigate('/login');
      return;
    }
    try {
      const action = await toggleWishlist(product._id);
      addToast(action === 'added' ? 'Saved to wishlist.' : 'Removed from wishlist.');
    } catch {
      addToast('Could not update wishlist.', 'error');
    }
  };

  return (
    <div className="atelier-container py-12 sm:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        {/* Image Gallery */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          {images.length > 1 && (
            <div className="flex sm:flex-col gap-3 sm:w-20 overflow-x-auto">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`aspect-[3/4] w-16 sm:w-full overflow-hidden border transition-opacity ${
                    activeImage === idx ? 'border-obsidian' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={getImageUrl(img.url)}
                    alt={img.alt || product.name}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
          <div className="flex-1 aspect-[3/4] bg-cream overflow-hidden relative group">
            <motion.img
              key={activeImage}
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, ease: ATELIER_EASE }}
              src={getImageUrl(images[activeImage]?.url)}
              alt={product.name}
              onClick={() => setLightboxOpen(true)}
              className="w-full h-full object-cover cursor-zoom-in"
            />
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Full-screen image view"
              className="absolute bottom-4 right-4 p-2.5 bg-ivory/90 text-obsidian opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Product Info */}
        <div className="lg:col-span-5 flex flex-col">
          {product.collectionRef && (
            <Link
              to={`/collections/${product.collectionRef.slug}`}
              className="text-[11px] uppercase tracking-[0.25em] text-taupe hover:text-obsidian mb-2"
            >
              {product.collectionRef.name}
            </Link>
          )}
          <h1 className="font-serif text-3xl sm:text-4xl font-normal text-obsidian">
            {product.name}
          </h1>

          <div className="mt-4 flex items-center gap-3">
            <span className="text-lg font-medium text-obsidian">
              {formatLKR(product.sellingPrice)}
            </span>
            {onSale && (
              <span className="text-sm text-taupe line-through">
                {formatLKR(product.originalPrice)}
              </span>
            )}
          </div>

          <p className="mt-6 text-sm text-espresso leading-relaxed">{product.description}</p>

          {/* Colour Selection */}
          {product.colors?.length > 0 && (
            <div className="mt-8">
              <p className="atelier-label">
                Colour: <span className="text-obsidian">{selectedColor}</span>
              </p>
              <div className="flex items-center gap-3">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    title={c.name}
                    className={`w-7 h-7 rounded-full border p-0.5 transition-transform ${
                      selectedColor === c.name
                        ? 'border-obsidian ring-1 ring-obsidian scale-110'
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

          {/* Size Selection */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-2">
              <span className="atelier-label mb-0">Size</span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.15em] text-taupe hover:text-obsidian"
              >
                <Ruler className="w-3.5 h-3.5" /> Size Guide
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {(product.sizes || ['XS', 'S', 'M', 'L']).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`py-3 text-xs uppercase tracking-[0.15em] border transition-colors ${
                    selectedSize === sz
                      ? 'bg-obsidian text-ivory border-obsidian'
                      : 'border-sand text-obsidian hover:border-obsidian'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-xs text-taupe">
              {availableStock > 0
                ? availableStock <= 3
                  ? `Only ${availableStock} left in this selection`
                  : 'In stock and ready to ship'
                : 'Out of stock in this selection'}
            </p>
          </div>

          {/* Quantity & Actions */}
          <div className="mt-8 flex items-center gap-3">
            <div className="flex items-center border border-sand h-12">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3.5 h-full text-obsidian hover:bg-cream"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-4 text-xs font-medium">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, availableStock), q + 1))}
                className="px-3.5 h-full text-obsidian hover:bg-cream"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={adding || availableStock <= 0}
              className="btn-primary flex-1 h-12"
            >
              {availableStock <= 0 ? 'Sold Out' : adding ? 'Adding...' : 'Add to Bag'}
            </button>

            <button
              type="button"
              onClick={handleWishlist}
              aria-label="Add to wishlist"
              className="h-12 w-12 border border-sand flex items-center justify-center hover:border-obsidian transition-colors"
            >
              <Heart className={`w-4 h-4 ${wishlisted ? 'fill-obsidian text-obsidian' : ''}`} />
            </button>
          </div>

          {/* Fabric & Care */}
          <div className="mt-12 pt-8 border-t border-beige space-y-5 text-xs leading-relaxed">
            <div>
              <h3 className="uppercase tracking-[0.2em] text-obsidian font-medium mb-2">
                Fabric & Care
              </h3>
              <p className="text-espresso">{product.fabricAndCare}</p>
            </div>
            {product.sku && (
              <p className="text-taupe uppercase tracking-wider">SKU: {product.sku}</p>
            )}
          </div>
        </div>
      </div>

      {/* Complete the Look / Related Products */}
      {related.length > 0 && (
        <section className="mt-24 pt-16 border-t border-beige">
          <p className="text-[10px] uppercase tracking-[0.28em] text-taupe mb-2">Complete the Look</p>
          <h2 className="font-serif text-3xl font-normal mb-10">You May Also Covet</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentlyViewedOthers.length > 0 && (
        <section className="mt-20 pt-14 border-t border-beige">
          <p className="text-[10px] uppercase tracking-[0.28em] text-taupe mb-2">Your History</p>
          <h2 className="font-serif text-3xl font-normal mb-10">Recently Viewed</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {recentlyViewedOthers.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Full-Screen Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-obsidian/95 flex items-center justify-center p-6"
            onClick={() => setLightboxOpen(false)}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-6 right-6 text-ivory p-2"
              aria-label="Close full-screen view"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={getImageUrl(images[activeImage]?.url)}
              alt={product.name}
              className="max-h-[90vh] max-w-[90vw] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 bg-obsidian/50 flex items-center justify-center p-4">
          <div className="bg-ivory max-w-lg w-full p-8 border border-beige relative">
            <button
              type="button"
              onClick={() => setSizeGuideOpen(false)}
              className="absolute top-6 right-6 text-taupe hover:text-obsidian"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-serif text-2xl mb-2">ATELIER Size Guide</h3>
            <p className="text-xs text-taupe mb-6">All measurements in inches.</p>
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-sand text-taupe uppercase tracking-wider">
                  <th className="py-2.5">Size</th>
                  <th className="py-2.5">Bust</th>
                  <th className="py-2.5">Waist</th>
                  <th className="py-2.5">Hip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                <tr><td className="py-2.5 font-medium">XS (UK 6)</td><td>32</td><td>25</td><td>35</td></tr>
                <tr><td className="py-2.5 font-medium">S (UK 8)</td><td>34</td><td>27</td><td>37</td></tr>
                <tr><td className="py-2.5 font-medium">M (UK 10)</td><td>36</td><td>29</td><td>39</td></tr>
                <tr><td className="py-2.5 font-medium">L (UK 12)</td><td>38</td><td>31</td><td>41</td></tr>
                <tr><td className="py-2.5 font-medium">XL (UK 14)</td><td>40</td><td>33</td><td>43</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

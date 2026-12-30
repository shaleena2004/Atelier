import { Link, useNavigate } from 'react-router-dom';
import { Heart, Eye, ShoppingBag } from 'lucide-react';
import { formatLKR } from '../../utils/formatters';
import { getImageUrl } from '../../services/api';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useUI } from '../../context/UIContext';

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { addToast } = useToast();
  const { openQuickView, openCartDrawer } = useUI();
  const navigate = useNavigate();

  const wishlisted = isInWishlist(product._id);
  const onSale = product.originalPrice && product.originalPrice > product.sellingPrice;
  const primaryImage = getImageUrl(product.images?.[0]?.url);
  const secondaryImage = product.images?.[1]?.url ? getImageUrl(product.images[1].url) : null;

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      addToast('Please sign in to save items to your wishlist.');
      navigate('/login');
      return;
    }
    try {
      const action = await toggleWishlist(product._id);
      addToast(action === 'added' ? 'Saved to your wishlist.' : 'Removed from wishlist.');
    } catch {
      addToast('Could not update wishlist.', 'error');
    }
  };

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.totalStock <= 0) return;

    // If product has multiple sizes or colours, open Quick View for clean selection
    if ((product.sizes?.length || 0) > 1 || (product.colors?.length || 0) > 1) {
      openQuickView(product);
      return;
    }

    try {
      const sz = product.sizes?.[0] || 'S';
      const col = product.colors?.[0]?.name || 'Default';
      await addToCart(product, sz, col, 1);
      openCartDrawer();
      addToast(`${product.name} added to bag.`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not add to bag.', 'error');
    }
  };

  return (
    <div className="group flex flex-col">
      <Link
        to={`/product/${product.slug}`}
        className="relative block aspect-[3/4] overflow-hidden bg-cream"
      >
        <img
          src={primaryImage}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover object-center transition-all duration-500 ${
            secondaryImage ? 'group-hover:opacity-0' : 'group-hover:scale-[1.03]'
          }`}
        />
        {secondaryImage && (
          <img
            src={secondaryImage}
            alt={`${product.name} alternate`}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
          {product.isNewArrival && (
            <span className="bg-ivory/95 px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-obsidian">
              New
            </span>
          )}
          {onSale && (
            <span className="bg-espresso px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-ivory">
              Sale
            </span>
          )}
          {product.totalStock <= 0 && (
            <span className="bg-obsidian/90 px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-ivory">
              Sold Out
            </span>
          )}
        </div>

        {/* Wishlist */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label="Toggle wishlist"
          className="absolute top-2.5 right-2.5 z-10 p-2 bg-ivory/90 text-obsidian hover:bg-obsidian hover:text-ivory transition-colors"
        >
          <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Subtle Quick Actions */}
        <div className="absolute inset-x-2.5 bottom-2.5 z-10 grid grid-cols-2 gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              openQuickView(product);
            }}
            className="bg-ivory/95 text-obsidian py-2 text-[10px] uppercase tracking-[0.15em] flex items-center justify-center gap-1 hover:bg-obsidian hover:text-ivory transition-colors"
          >
            <Eye className="w-3 h-3" /> Quick View
          </button>
          <button
            type="button"
            disabled={product.totalStock <= 0}
            onClick={handleQuickAdd}
            className="bg-obsidian/95 text-ivory py-2 text-[10px] uppercase tracking-[0.15em] flex items-center justify-center gap-1 hover:bg-espresso transition-colors disabled:opacity-50"
          >
            <ShoppingBag className="w-3 h-3" /> Add
          </button>
        </div>
      </Link>

      <div className="pt-3.5 space-y-1">
        <Link
          to={`/product/${product.slug}`}
          className="text-sm text-obsidian hover:text-espresso transition-colors line-clamp-1 block font-medium"
        >
          {product.name}
        </Link>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-obsidian">{formatLKR(product.sellingPrice)}</span>
            {onSale && (
              <span className="text-taupe line-through">{formatLKR(product.originalPrice)}</span>
            )}
          </div>

          {product.colors?.length > 0 && (
            <div className="flex items-center gap-1">
              {product.colors.slice(0, 4).map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="w-2.5 h-2.5 rounded-full border border-sand"
                  style={{ backgroundColor: c.hex || '#161412' }}
                />
              ))}
            </div>
          )}
        </div>

        {product.sizes?.length > 0 && (
          <p className="text-[10px] text-taupe tracking-wider">
            {product.sizes.join(' • ')}
          </p>
        )}
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { useWishlist } from '../../context/WishlistContext';
import ProductCard from '../../components/product/ProductCard';

export default function Wishlist() {
  const { products } = useWishlist();

  return (
    <div className="atelier-container py-14 sm:py-20">
      <div className="border-b border-beige pb-6 mb-12">
        <p className="text-[11px] uppercase tracking-[0.25em] text-taupe mb-2">Saved Edit</p>
        <h1 className="font-serif text-4xl font-normal">Wishlist</h1>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20 bg-cream border border-beige">
          <p className="font-serif text-2xl mb-3">Your wishlist is currently empty</p>
          <p className="text-xs text-taupe mb-6">
            Save your favourite ATELIER silhouettes to revisit them anytime.
          </p>
          <Link to="/shop" className="btn-primary">
            Explore Boutique
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

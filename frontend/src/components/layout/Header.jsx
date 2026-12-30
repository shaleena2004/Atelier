import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Search, User, Heart, ShoppingBag, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useUI } from '../../context/UIContext';

export default function Header({ announcement }) {
  const { user } = useAuth();
  const { itemCount } = useCart();
  const { products: wishlistItems } = useWishlist();
  const { openCartDrawer } = useUI();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const navLinks = [
    { to: '/new-arrivals', label: 'New Arrivals' },
    { to: '/shop', label: 'Clothing' },
    { to: '/shop?category=dresses', label: 'Dresses' },
    { to: '/shop?category=tops', label: 'Tops' },
    { to: '/shop?category=bottoms', label: 'Bottoms' },
    { to: '/collections', label: 'Collections' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-ivory border-b border-beige">
      {announcement && (
        <div className="bg-obsidian text-ivory text-[11px] tracking-[0.16em] uppercase text-center py-2 px-4">
          {announcement}
        </div>
      )}

      <div className="atelier-container h-16 sm:h-20 flex items-center justify-between gap-4">
        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="lg:hidden p-2 -ml-2 text-obsidian"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" strokeWidth={1.5} />
        </button>

        {/* Brand Wordmark */}
        <Link
          to="/"
          className="font-serif text-2xl sm:text-3xl tracking-[0.28em] text-obsidian font-normal"
        >
          ATELIER
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              className={({ isActive }) =>
                `text-xs uppercase tracking-[0.15em] transition-colors ${
                  isActive && link.to === location.pathname + location.search
                    ? 'text-obsidian font-medium underline underline-offset-8'
                    : 'text-espresso hover:text-obsidian'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Action Icons */}
        <div className="flex items-center gap-4 sm:gap-5">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="text-obsidian hover:text-espresso transition-colors"
            aria-label="Search"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </button>

          <Link
            to={user ? (user.role === 'ADMIN' ? '/admin/dashboard' : '/account') : '/login'}
            className="text-obsidian hover:text-espresso transition-colors"
            aria-label="Account"
          >
            <User className="w-[18px] h-[18px]" strokeWidth={1.5} />
          </Link>

          <Link
            to="/wishlist"
            className="relative hidden sm:inline-flex text-obsidian hover:text-espresso transition-colors"
            aria-label="Wishlist"
          >
            <Heart className="w-[18px] h-[18px]" strokeWidth={1.5} />
            {wishlistItems.length > 0 && (
              <span className="absolute -top-1.5 -right-2 text-[10px] font-medium text-espresso">
                {wishlistItems.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openCartDrawer}
            className="relative inline-flex items-center gap-1.5 text-obsidian hover:text-espresso transition-colors"
            aria-label="Shopping Bag"
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.5} />
            <span className="text-[11px] font-medium">({itemCount})</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      {searchOpen && (
        <div className="border-t border-beige bg-cream/60 py-3.5">
          <form onSubmit={handleSearchSubmit} className="atelier-container flex items-center gap-3">
            <Search className="w-4 h-4 text-taupe" strokeWidth={1.5} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dresses, tops, linen, tailoring..."
              autoFocus
              className="flex-1 bg-transparent text-sm text-obsidian placeholder:text-taupe focus:outline-none"
            />
            <button type="submit" className="text-xs uppercase tracking-[0.18em] text-obsidian font-medium">
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="text-taupe hover:text-obsidian"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-obsidian/40" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-ivory h-full p-7 flex flex-col justify-between z-10">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-beige mb-6">
                <span className="font-serif text-xl tracking-[0.28em]">ATELIER</span>
                <button type="button" onClick={() => setMobileOpen(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex flex-col gap-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.label}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className="text-xs uppercase tracking-[0.18em] text-obsidian py-1.5"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  to="/wishlist"
                  onClick={() => setMobileOpen(false)}
                  className="text-xs uppercase tracking-[0.18em] text-obsidian py-1.5"
                >
                  Wishlist
                </Link>
                <Link
                  to="/about"
                  onClick={() => setMobileOpen(false)}
                  className="text-xs uppercase tracking-[0.18em] text-obsidian py-1.5"
                >
                  About Atelier
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setMobileOpen(false)}
                  className="text-xs uppercase tracking-[0.18em] text-obsidian py-1.5"
                >
                  Contact
                </Link>
              </nav>
            </div>
            <div className="pt-5 border-t border-beige text-xs text-taupe">
              Colombo • LKR
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

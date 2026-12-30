import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-obsidian text-ivory pt-16 pb-10 border-t border-espresso/30">
      <div className="atelier-container">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-taupe/20">
          <div>
            <Link to="/" className="font-serif text-2xl tracking-[0.28em] text-ivory block mb-4">
              ATELIER
            </Link>
            <p className="text-xs leading-relaxed text-sand/80 max-w-xs">
              Contemporary women&apos;s fashion house crafted for understated elegance, refined
              tailoring, and timeless silhouettes.
            </p>
          </div>

          <div>
            <h4 className="text-[11px] uppercase tracking-[0.2em] text-taupe mb-4">Shop</h4>
            <ul className="space-y-2.5 text-xs text-sand/90">
              <li><Link to="/new-arrivals" className="hover:text-ivory transition-colors">New Arrivals</Link></li>
              <li><Link to="/shop" className="hover:text-ivory transition-colors">All Clothing</Link></li>
              <li><Link to="/shop?category=dresses" className="hover:text-ivory transition-colors">Dresses</Link></li>
              <li><Link to="/shop?category=tops" className="hover:text-ivory transition-colors">Tops</Link></li>
              <li><Link to="/shop?category=bottoms" className="hover:text-ivory transition-colors">Bottoms</Link></li>
              <li><Link to="/collections" className="hover:text-ivory transition-colors">Collections</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] uppercase tracking-[0.2em] text-taupe mb-4">
              Customer Care
            </h4>
            <ul className="space-y-2.5 text-xs text-sand/90">
              <li><Link to="/contact" className="hover:text-ivory transition-colors">Contact Us</Link></li>
              <li><Link to="/size-guide" className="hover:text-ivory transition-colors">Size Guide</Link></li>
              <li><Link to="/shipping-returns" className="hover:text-ivory transition-colors">Shipping & Returns</Link></li>
              <li><Link to="/faq" className="hover:text-ivory transition-colors">FAQ</Link></li>
              <li><Link to="/account" className="hover:text-ivory transition-colors">My Account</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] uppercase tracking-[0.2em] text-taupe mb-4">
              Policies & Contact
            </h4>
            <ul className="space-y-2.5 text-xs text-sand/90">
              <li><Link to="/about" className="hover:text-ivory transition-colors">About Atelier</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-ivory transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-ivory transition-colors">Terms & Conditions</Link></li>
              <li className="text-taupe pt-2">42 Ward Place, Colombo 07</li>
              <li className="text-taupe">concierge@atelier.lk</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-taupe">
          <p>© {new Date().getFullYear()} ATELIER. All rights reserved.</p>
          <p>Prices in Sri Lankan Rupees (LKR)</p>
        </div>
      </div>
    </footer>
  );
}

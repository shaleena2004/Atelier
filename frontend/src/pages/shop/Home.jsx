import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api, { getImageUrl } from '../../services/api';
import ProductCard from '../../components/product/ProductCard';
import { useToast } from '../../context/ToastContext';

export default function Home() {
  const { settings } = useOutletContext() || {};
  const { addToast } = useToast();

  const [activeSeasonData, setActiveSeasonData] = useState({ season: null, products: [] });
  const [newArrivals, setNewArrivals] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [submittingNews, setSubmittingNews] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/collections/active'),
      api.get('/products?newArrival=true&limit=4'),
      api.get('/products?sort=bestselling&limit=4'),
      api.get('/categories'),
    ])
      .then(([seasonRes, newRes, bestRes, catRes]) => {
        setActiveSeasonData(seasonRes.data.data || { season: null, products: [] });
        setNewArrivals(newRes.data.data || []);
        setBestSellers(bestRes.data.data || []);
        setCategories(catRes.data.data || []);
      })
      .catch(() => {});
  }, []);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubmittingNews(true);
    try {
      const res = await api.post('/store/newsletter', { email: newsletterEmail });
      addToast(res.data.message || 'Subscribed to ATELIER.');
      setNewsletterEmail('');
    } catch (err) {
      addToast(err.response?.data?.message || 'Subscription failed.', 'error');
    } finally {
      setSubmittingNews(false);
    }
  };

  const activeSeason = activeSeasonData.season;
  const seasonalProducts = activeSeasonData.products || [];

  const heroImage =
    activeSeason?.heroBannerImage ||
    activeSeason?.coverImage ||
    settings?.heroImage ||
    'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=80';

  const heroHeading =
    activeSeason?.heroHeading || activeSeason?.name || settings?.heroTitle || 'New Season Arrivals';
  const heroSubheading =
    activeSeason?.heroSubheading ||
    activeSeason?.subtitle ||
    settings?.heroSubtitle ||
    'Understated silhouettes in pure silk, linen, and tailored wool.';
  const heroCta = activeSeason?.heroCtaText || 'Shop Now';
  const heroLink = activeSeason ? `/collections/${activeSeason.slug}` : '/shop';

  return (
    <div>
      {/* 1. Clean Full-Width Hero Banner (Driven by Active Season) */}
      <section className="relative h-[78vh] min-h-[500px] max-h-[760px] w-full overflow-hidden bg-obsidian text-ivory">
        <img
          src={getImageUrl(heroImage)}
          alt={heroHeading}
          className="h-full w-full object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-obsidian/30" />
        <div className="absolute inset-0 atelier-container flex flex-col items-start justify-end pb-16 sm:pb-20">
          {activeSeason?.season && (
            <p className="text-[11px] uppercase tracking-[0.28em] text-cream mb-3">
              {activeSeason.season}
            </p>
          )}
          <h1 className="font-serif text-4xl sm:text-6xl font-normal max-w-2xl leading-tight">
            {heroHeading}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-cream/90 max-w-lg">
            {heroSubheading}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to={heroLink}
              className="bg-ivory text-obsidian px-8 py-3.5 text-xs uppercase tracking-[0.2em] font-medium hover:bg-cream transition-colors"
            >
              {heroCta}
            </Link>
            <Link
              to="/new-arrivals"
              className="border border-ivory text-ivory px-8 py-3.5 text-xs uppercase tracking-[0.2em] hover:bg-ivory hover:text-obsidian transition-colors"
            >
              New Arrivals
            </Link>
          </div>
        </div>
      </section>

      {/* 2. New Arrivals */}
      <section className="py-16 sm:py-20 atelier-container">
        <div className="flex items-end justify-between mb-8 pb-4 border-b border-beige">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-taupe mb-1">Just Landed</p>
            <h2 className="font-serif text-3xl font-normal">New Arrivals</h2>
          </div>
          <Link to="/new-arrivals" className="btn-ghost flex items-center gap-1.5">
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
          {newArrivals.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      </section>

      {/* 3. Shop by Category */}
      {categories.length > 0 && (
        <section className="py-16 bg-cream/60 border-y border-beige">
          <div className="atelier-container">
            <div className="text-center mb-10">
              <p className="text-[11px] uppercase tracking-[0.22em] text-taupe mb-1">
                Wardrobe Foundations
              </p>
              <h2 className="font-serif text-3xl font-normal">Shop by Category</h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.slice(0, 6).map((cat) => (
                <Link
                  key={cat._id}
                  to={`/shop?category=${cat.slug}`}
                  className="group block bg-ivory border border-beige overflow-hidden"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-cream">
                    <img
                      src={getImageUrl(cat.image)}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="py-3 px-3 text-center">
                    <span className="text-xs uppercase tracking-[0.16em] text-obsidian group-hover:text-espresso">
                      {cat.name}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Active Season Featured Collection & Seasonal Edit */}
      {activeSeason && (
        <section className="py-16 sm:py-20 atelier-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-cream border border-beige mb-12">
            <div className="lg:col-span-7 aspect-[16/10] overflow-hidden bg-beige">
              <img
                src={getImageUrl(activeSeason.coverImage || activeSeason.heroBannerImage)}
                alt={activeSeason.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-5 p-8 sm:p-10 space-y-4">
              <p className="text-[11px] uppercase tracking-[0.22em] text-taupe">
                Active Season • {activeSeason.season || 'Collection'}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-normal">
                {activeSeason.name}
              </h2>
              <p className="text-sm text-espresso leading-relaxed">
                {activeSeason.description}
              </p>
              <div className="pt-2">
                <Link to={`/collections/${activeSeason.slug}`} className="btn-primary">
                  Explore {activeSeason.name}
                </Link>
              </div>
            </div>
          </div>

          {seasonalProducts.length > 0 && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
              {seasonalProducts.slice(0, 4).map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* 5. Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="py-16 sm:py-20 bg-cream/40 border-t border-beige">
          <div className="atelier-container">
            <div className="flex items-end justify-between mb-8 pb-4 border-b border-beige">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-taupe mb-1">
                  Client Favourites
                </p>
                <h2 className="font-serif text-3xl font-normal">Best Sellers</h2>
              </div>
              <Link to="/shop?sort=bestselling" className="btn-ghost flex items-center gap-1.5">
                Shop All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
              {bestSellers.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Clean Newsletter Section */}
      <section className="py-16 bg-beige/40 border-t border-beige">
        <div className="atelier-container max-w-lg text-center">
          <p className="text-[11px] uppercase tracking-[0.22em] text-taupe mb-2">Newsletter</p>
          <h2 className="font-serif text-3xl font-normal mb-3">Stay Updated with ATELIER</h2>
          <p className="text-xs text-espresso mb-6">
            Be the first to know about new seasonal drops, restocks, and private offers.
          </p>
          <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="atelier-input bg-ivory flex-1"
            />
            <button type="submit" disabled={submittingNews} className="btn-primary whitespace-nowrap">
              {submittingNews ? 'Subscribing...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

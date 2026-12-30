import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import api from '../../services/api';
import ProductCard from '../../components/product/ProductCard';
import LoadingState from '../../components/common/LoadingState';

export default function Shop({ isNewArrivalOnly = false }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const collection = searchParams.get('collection') || '';
  const size = searchParams.get('size') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || 1);

  useEffect(() => {
    Promise.all([api.get('/categories'), api.get('/collections')])
      .then(([catRes, colRes]) => {
        setCategories(catRes.data.data || []);
        setCollections(colRes.data.data || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (isNewArrivalOnly) params.set('newArrival', 'true');
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    if (collection) params.set('collection', collection);
    if (size) params.set('size', size);
    if (sort) params.set('sort', sort);
    params.set('page', String(page));
    params.set('limit', '12');

    api
      .get(`/products?${params.toString()}`)
      .then((res) => {
        setProducts(res.data.data || []);
        setMeta(res.data.meta || { page: 1, totalPages: 1, total: 0 });
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [isNewArrivalOnly, search, category, collection, size, sort, page]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.set('page', '1');
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearchParams({});
  };

  return (
    <div className="atelier-container py-14 sm:py-20">
      <div className="border-b border-beige pb-8 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-taupe mb-2">
            ATELIER Boutique
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal">
            {isNewArrivalOnly ? 'New Arrivals' : 'Shop All'}
          </h1>
          {search && (
            <p className="mt-2 text-xs text-espresso">
              Showing results for &ldquo;{search}&rdquo; ({meta.total})
            </p>
          )}
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-2 border border-sand px-4 py-2.5 text-xs uppercase tracking-[0.18em] hover:border-obsidian transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="bg-transparent border border-sand px-4 py-2.5 text-xs uppercase tracking-[0.15em] focus:outline-none focus:border-obsidian"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="bestselling">Most Coveted</option>
          </select>
        </div>
      </div>

      {/* Expandable Filter Bar */}
      {filtersOpen && (
        <div className="bg-cream p-6 mb-10 border border-beige grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <label className="atelier-label">Category</label>
            <select
              value={category}
              onChange={(e) => updateParam('category', e.target.value)}
              className="atelier-input bg-ivory"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="atelier-label">Collection</label>
            <select
              value={collection}
              onChange={(e) => updateParam('collection', e.target.value)}
              className="atelier-input bg-ivory"
            >
              <option value="">All Collections</option>
              {collections.map((c) => (
                <option key={c._id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="atelier-label">Size</label>
            <select
              value={size}
              onChange={(e) => updateParam('size', e.target.value)}
              className="atelier-input bg-ivory"
            >
              <option value="">All Sizes</option>
              {['XS', 'S', 'M', 'L', 'XL'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={clearFilters}
              className="btn-secondary w-full flex items-center justify-center gap-2"
            >
              <X className="w-3.5 h-3.5" /> Reset Filters
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <LoadingState />
      ) : products.length === 0 ? (
        <div className="text-center py-24 border border-beige bg-cream/40">
          <p className="font-serif text-2xl mb-3">No pieces match your selection</p>
          <p className="text-xs text-taupe mb-6">
            Try clearing your active filters or browsing all silhouettes.
          </p>
          <button type="button" onClick={clearFilters} className="btn-primary">
            View All Pieces
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {meta.totalPages > 1 && (
            <div className="mt-16 flex items-center justify-center gap-3">
              {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => updateParam('page', String(p))}
                  className={`w-10 h-10 text-xs border transition-colors ${
                    p === meta.page
                      ? 'bg-obsidian text-ivory border-obsidian'
                      : 'border-sand text-obsidian hover:border-obsidian'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getImageUrl } from '../../services/api';
import LoadingState from '../../components/common/LoadingState';

export default function Collections() {
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/collections')
      .then((res) => setCollections(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState fullPage />;

  return (
    <div className="atelier-container py-16 sm:py-24">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <p className="text-[11px] uppercase tracking-[0.25em] text-taupe mb-2">Seasonal Edits</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-normal mb-4">Collections</h1>
        <p className="text-sm text-espresso leading-relaxed">
          Each ATELIER collection is conceived as a cohesive wardrobe study in silhouette, texture,
          and quiet restraint.
        </p>
      </div>

      {collections.length === 0 ? (
        <p className="text-center text-sm text-taupe py-16">Collections coming soon.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {collections.map((col) => (
            <Link key={col._id} to={`/collections/${col.slug}`} className="group block">
              <div className="aspect-[3/4] overflow-hidden bg-cream mb-5">
                <img
                  src={getImageUrl(col.coverImage)}
                  alt={col.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>
              <p className="text-[10px] uppercase tracking-[0.25em] text-taupe mb-1">
                {col.season || 'Capsule'}
              </p>
              <h2 className="font-serif text-2xl font-normal text-obsidian group-hover:text-espresso transition-colors">
                {col.name}
              </h2>
              {col.subtitle && <p className="text-xs text-espresso mt-1">{col.subtitle}</p>}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

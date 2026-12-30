import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import api, { getImageUrl } from '../../services/api';
import ProductCard from '../../components/product/ProductCard';
import LoadingState from '../../components/common/LoadingState';

export default function CollectionDetails() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const isPreview = searchParams.get('preview') === 'true';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/collections/${slug}${isPreview ? '?preview=true' : ''}`)
      .then((res) => setData(res.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [slug, isPreview]);

  if (loading) return <LoadingState fullPage />;
  if (!data) {
    return (
      <div className="atelier-container py-24 text-center">
        <h1 className="font-serif text-3xl mb-4">Collection Not Found</h1>
        <Link to="/collections" className="btn-primary">
          Return to Collections
        </Link>
      </div>
    );
  }

  const { collection, products } = data;

  return (
    <div>
      <section className="relative h-[55vh] min-h-[400px] bg-obsidian overflow-hidden">
        <img
          src={getImageUrl(collection.coverImage)}
          alt={collection.name}
          className="w-full h-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-obsidian/40 flex flex-col items-center justify-center text-center text-ivory px-6">
          <p className="text-[11px] uppercase tracking-[0.3em] text-sand mb-3">
            {collection.season || 'Capsule Collection'}
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl font-normal">{collection.name}</h1>
          {collection.description && (
            <p className="mt-4 max-w-xl text-sm text-cream/90">{collection.description}</p>
          )}
        </div>
      </section>

      <section className="atelier-container py-16 sm:py-24">
        {products.length === 0 ? (
          <p className="text-center text-sm text-taupe py-12">
            Pieces for this collection are being prepared.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

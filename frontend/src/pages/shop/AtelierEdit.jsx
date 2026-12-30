import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getImageUrl } from '../../services/api';
import { useUI } from '../../context/UIContext';
import { formatLKR } from '../../utils/formatters';
import { RevealText, RevealImage, RevealBlock } from '../../components/motion/AtelierMotion';
import LoadingState from '../../components/common/LoadingState';

export default function AtelierEdit() {
  const { openQuickView } = useUI();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/products?featured=true&limit=8')
      .then((res) => setProducts(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState fullPage />;

  return (
    <div className="atelier-container py-16 sm:py-24">
      <div className="text-center max-w-2xl mx-auto mb-20">
        <p className="text-[10px] uppercase tracking-[0.32em] text-taupe mb-3">
          Curated Fashion Story
        </p>
        <RevealText as="h1" className="font-serif text-4xl sm:text-6xl font-normal mb-5">
          The ATELIER Edit
        </RevealText>
        <p className="text-sm text-espresso leading-relaxed">
          A considered selection of signature silhouettes—chosen for their architectural drape,
          noble natural fibres, and enduring versatility.
        </p>
      </div>

      <div className="space-y-24">
        {products.map((product, idx) => {
          const reverse = idx % 2 === 1;
          return (
            <div
              key={product._id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center pb-16 border-b border-beige last:border-b-0"
            >
              <div className={`lg:col-span-6 ${reverse ? 'lg:order-2' : ''}`}>
                <Link to={`/product/${product.slug}`} className="block aspect-[3/4] bg-cream">
                  <RevealImage className="w-full h-full">
                    <img
                      src={getImageUrl(product.images?.[0]?.url)}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </RevealImage>
                </Link>
              </div>

              <RevealBlock className={`lg:col-span-5 space-y-5 ${reverse ? 'lg:order-1' : 'lg:col-start-8'}`}>
                <span className="font-serif text-5xl text-sand block">
                  0{idx + 1}
                </span>
                <p className="text-[10px] uppercase tracking-[0.25em] text-taupe">
                  {product.collectionRef?.name || 'Signature Piece'}
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal text-obsidian">
                  {product.name}
                </h2>
                <p className="text-base font-medium text-espresso">
                  {formatLKR(product.sellingPrice)}
                </p>
                <p className="text-sm text-espresso/90 leading-relaxed">{product.description}</p>
                <p className="text-xs text-taupe italic">{product.fabricAndCare}</p>

                <div className="flex flex-wrap gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => openQuickView(product)}
                    className="btn-primary"
                  >
                    Quick View & Select Size
                  </button>
                  <Link to={`/product/${product.slug}`} className="btn-secondary">
                    Full Piece Details
                  </Link>
                </div>
              </RevealBlock>
            </div>
          );
        })}
      </div>
    </div>
  );
}

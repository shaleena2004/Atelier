import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ArrowRight } from 'lucide-react';
import api, { getImageUrl } from '../../services/api';
import { useUI } from '../../context/UIContext';
import { formatLKR } from '../../utils/formatters';
import { RevealText, RevealImage, RevealBlock } from '../../components/motion/AtelierMotion';
import LoadingState from '../../components/common/LoadingState';

const LOOK_PLATES = [
  {
    id: 'look-01',
    number: 'LOOK 01',
    title: 'Structured Tailoring in Espresso Wool',
    caption: 'Architectural shoulders balanced with fluid wide-leg proportions.',
    image:
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1400&q=80',
    hotspot: { top: '42%', left: '48%' },
  },
  {
    id: 'look-02',
    number: 'LOOK 02',
    title: 'Liquid Mulberry Silk for Evening',
    caption: 'Bias-cut drape designed to move effortlessly after dusk.',
    image:
      'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=1400&q=80',
    hotspot: { top: '52%', left: '50%' },
  },
  {
    id: 'look-03',
    number: 'LOOK 03',
    title: 'Monolith Linen in Warm Sand',
    caption: 'Breathable Belgian linen tailored for tropical poise.',
    image:
      'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=1400&q=80',
    hotspot: { top: '46%', left: '52%' },
  },
];

export default function Lookbook() {
  const { openQuickView } = useUI();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeLookIdx, setActiveLookIdx] = useState(0);

  useEffect(() => {
    api
      .get('/products?limit=12')
      .then((res) => setProducts(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState fullPage />;

  return (
    <div className="atelier-container py-16 sm:py-24">
      <div className="max-w-2xl mb-16">
        <p className="text-[10px] uppercase tracking-[0.32em] text-taupe mb-3">
          ATELIER Digital Lookbook
        </p>
        <RevealText as="h1" className="font-serif text-4xl sm:text-6xl font-normal mb-5">
          Studies in Quiet Restraint
        </RevealText>
        <p className="text-sm text-espresso leading-relaxed">
          Select any editorial plate below to inspect the silhouettes featured in the look and
          explore them directly.
        </p>
      </div>

      <div className="space-y-24">
        {LOOK_PLATES.map((plate, idx) => {
          const linkedProduct = products[idx % Math.max(1, products.length)];
          const isEven = idx % 2 === 0;

          return (
            <div
              key={plate.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
            >
              <div
                className={`lg:col-span-7 relative aspect-[4/5] bg-cream overflow-hidden ${
                  isEven ? '' : 'lg:order-2'
                }`}
              >
                <RevealImage className="w-full h-full">
                  <img
                    src={plate.image}
                    alt={plate.title}
                    className="w-full h-full object-cover"
                  />
                </RevealImage>
                {linkedProduct && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveLookIdx(idx);
                      openQuickView(linkedProduct);
                    }}
                    style={{ top: plate.hotspot.top, left: plate.hotspot.left }}
                    aria-label={`Shop ${linkedProduct.name}`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-transform hover:scale-110 ${
                      activeLookIdx === idx
                        ? 'bg-obsidian text-ivory ring-4 ring-ivory/60'
                        : 'bg-ivory/95 text-obsidian'
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                )}
              </div>

              <RevealBlock className={`lg:col-span-5 space-y-5 ${isEven ? '' : 'lg:order-1'}`}>
                <p className="text-[10px] uppercase tracking-[0.28em] text-taupe">{plate.number}</p>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal">{plate.title}</h2>
                <p className="text-sm text-espresso leading-relaxed">{plate.caption}</p>

                {linkedProduct && (
                  <div className="mt-6 bg-cream border border-beige p-5 flex items-center gap-4">
                    <img
                      src={getImageUrl(linkedProduct.images?.[0]?.url)}
                      alt={linkedProduct.name}
                      className="w-16 aspect-[3/4] object-cover bg-ivory"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-lg text-obsidian truncate">
                        {linkedProduct.name}
                      </p>
                      <p className="text-xs text-espresso mt-0.5">
                        {formatLKR(linkedProduct.sellingPrice)}
                      </p>
                      <div className="flex items-center gap-4 mt-2">
                        <button
                          type="button"
                          onClick={() => openQuickView(linkedProduct)}
                          className="text-[10px] uppercase tracking-[0.2em] underline underline-offset-4"
                        >
                          Quick View
                        </button>
                        <Link
                          to={`/product/${linkedProduct.slug}`}
                          className="text-[10px] uppercase tracking-[0.2em] text-taupe hover:text-obsidian inline-flex items-center gap-1"
                        >
                          Details <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </RevealBlock>
            </div>
          );
        })}
      </div>
    </div>
  );
}

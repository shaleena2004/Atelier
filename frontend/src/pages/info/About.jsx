export default function About() {
  return (
    <div>
      <section className="atelier-container py-20 sm:py-28 max-w-4xl text-center">
        <p className="text-[11px] uppercase tracking-[0.3em] text-taupe mb-4">The House</p>
        <h1 className="font-serif text-4xl sm:text-6xl font-normal leading-tight mb-6">
          Simplicity is the Ultimate Form of Elegance
        </h1>
        <p className="text-sm sm:text-base text-espresso leading-relaxed">
          ATELIER was founded in Colombo with a singular devotion: to craft understated,
          architectural womenswear from noble natural fibres. Every silhouette is designed to move
          effortlessly from day to evening—quiet, composed, and enduring.
        </p>
      </section>

      <section className="atelier-container pb-24 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-cream p-8 border border-beige">
          <p className="text-[11px] uppercase tracking-[0.2em] text-taupe mb-3">01 / Craft</p>
          <h2 className="font-serif text-2xl mb-3">Considered Tailoring</h2>
          <p className="text-xs text-espresso leading-relaxed">
            Each pattern is draped and refined in small runs, prioritising clean French seams,
            balanced proportions, and longevity over seasonal excess.
          </p>
        </div>
        <div className="bg-cream p-8 border border-beige">
          <p className="text-[11px] uppercase tracking-[0.2em] text-taupe mb-3">02 / Materials</p>
          <h2 className="font-serif text-2xl mb-3">Noble Fibres</h2>
          <p className="text-xs text-espresso leading-relaxed">
            We source 22-momme mulberry silk, Belgian linen, organic cotton gabardine, and
            breathable virgin wool suited to warm and temperate climates alike.
          </p>
        </div>
        <div className="bg-cream p-8 border border-beige">
          <p className="text-[11px] uppercase tracking-[0.2em] text-taupe mb-3">03 / Ethos</p>
          <h2 className="font-serif text-2xl mb-3">Quiet Luxury</h2>
          <p className="text-xs text-espresso leading-relaxed">
            Free of loud logos and fleeting trends, ATELIER pieces are built to become the quiet
            backbone of a modern woman’s wardrobe.
          </p>
        </div>
      </section>
    </div>
  );
}

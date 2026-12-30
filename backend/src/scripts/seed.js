import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Category } from '../models/Category.js';
import { Collection } from '../models/Collection.js';
import { Product } from '../models/Product.js';
import { Coupon } from '../models/Coupon.js';
import { StoreSettings } from '../models/StoreSettings.js';

const seedDatabase = async () => {
  await connectDB();
  console.log('Connected to MongoDB for seeding...');

  // 1. Admin Account from Environment Variables
  if (!env.adminEmail || !env.adminPassword) {
    console.warn(
      'Skipping admin creation: Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env to create the initial admin.'
    );
  } else {
    const existingAdmin = await User.findOne({ email: env.adminEmail.toLowerCase() });
    if (!existingAdmin) {
      await User.create({
        name: env.adminName || 'Atelier Director',
        email: env.adminEmail.toLowerCase(),
        password: env.adminPassword,
        role: 'ADMIN',
      });
      console.log(`Admin user created: ${env.adminEmail}`);
    } else {
      console.log(`Admin user already exists: ${env.adminEmail}`);
    }
  }

  // 2. Store Settings
  await StoreSettings.findOneAndUpdate(
    { key: 'default' },
    { $setOnInsert: { key: 'default' } },
    { upsert: true, new: true }
  );

  // 3. Categories
  const categoryData = [
    {
      name: 'Dresses',
      slug: 'dresses',
      description: 'Fluid silhouettes for day and evening.',
      image:
        'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80',
    },
    {
      name: 'Tops',
      slug: 'tops',
      description: 'Refined shirting, blouses, and tailored tops.',
      image:
        'https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=900&q=80',
    },
    {
      name: 'Bottoms',
      slug: 'bottoms',
      description: 'Elongated trousers and tailored skirts.',
      image:
        'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80',
    },
    {
      name: 'Tailoring',
      slug: 'tailoring',
      description: 'Architectural blazers and structured suiting.',
      image:
        'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=80',
    },
    {
      name: 'Knitwear',
      slug: 'knitwear',
      description: 'Fine-gauge merino and cashmere layers.',
      image:
        'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80',
    },
    {
      name: 'Outerwear',
      slug: 'outerwear',
      description: 'Timeless coats and trench silhouettes.',
      image:
        'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=900&q=80',
    },
  ];

  const categories = {};
  for (const c of categoryData) {
    const doc = await Category.findOneAndUpdate({ slug: c.slug }, c, {
      upsert: true,
      new: true,
    });
    categories[c.slug] = doc;
  }

  // 4. Collections / Seasons
  const collectionData = [
    {
      name: 'Spring / Summer 2027',
      slug: 'spring-summer-2027',
      subtitle: 'Light, Linen & Sculpted Ease',
      season: 'SS27',
      status: 'ACTIVE',
      description:
        'Breathable Belgian linen, raw silk, and fluid tailoring in warm ivory, sand, and espresso.',
      coverImage:
        'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=1200&q=80',
      heroBannerImage:
        'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=80',
      heroHeading: 'Spring / Summer 2027',
      heroSubheading: 'Understated silhouettes crafted in pure linen, silk, and fine cotton.',
      heroCtaText: 'Shop Now',
      displayOrder: 1,
      isPublished: true,
    },
    {
      name: 'Autumn / Winter 2027',
      slug: 'autumn-winter-2027',
      subtitle: "L'Hiver Silencieux",
      season: 'AW27',
      status: 'UPCOMING',
      description:
        'Muted earth tones, double-faced wool, and sculpted tailoring designed for quiet confidence.',
      coverImage:
        'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=80',
      heroBannerImage:
        'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1800&q=80',
      heroHeading: 'Autumn / Winter 2027',
      heroSubheading: 'Architectural wool tailoring and fine-gauge cashmere layers.',
      heroCtaText: 'Explore Collection',
      displayOrder: 2,
      isPublished: true,
    },
    {
      name: 'Festive Collection 2027',
      slug: 'festive-collection-2027',
      subtitle: 'After-Hours Silhouettes',
      season: 'Festive 2027',
      status: 'UPCOMING',
      description:
        'Bias-cut satin dresses and liquid-drape separates for understated evening elegance.',
      coverImage:
        'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=1200&q=80',
      heroBannerImage:
        'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1800&q=80',
      heroHeading: 'Festive Collection 2027',
      heroSubheading: 'Evening drape in 22-momme mulberry silk.',
      heroCtaText: 'Shop Evening',
      displayOrder: 3,
      isPublished: true,
    },
  ];

  const collections = {};
  for (const col of collectionData) {
    const doc = await Collection.findOneAndUpdate({ slug: col.slug }, col, {
      upsert: true,
      new: true,
    });
    collections[col.slug] = doc;
  }

  // 5. Products
  const existingProducts = await Product.countDocuments();
  if (existingProducts === 0) {
    const sampleProducts = [
      {
        name: 'Camille Double-Breasted Wool Blazer',
        slug: 'camille-double-breasted-wool-blazer',
        sku: 'ATL-TL-001',
        description:
          'Tailored from Italian virgin wool with softly padded shoulders, horn buttons, and a relaxed yet architectural drape.',
        fabricAndCare: '100% Virgin Wool. Lining: 100% Cupro. Specialist dry clean only.',
        sellingPrice: 38500,
        originalPrice: null,
        category: categories['tailoring']._id,
        collectionRef: collections['autumn-winter-2027']._id,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1000&q=80',
            alt: 'Camille Blazer Front',
          },
          {
            url: 'https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=1000&q=80',
            alt: 'Camille Blazer Detail',
          },
        ],
        colors: [
          { name: 'Espresso', hex: '#4A3728' },
          { name: 'Obsidian', hex: '#161412' },
        ],
        sizes: ['XS', 'S', 'M', 'L'],
        variants: [
          { size: 'XS', color: 'Espresso', stock: 4, sku: 'ATL-TL-001-XS-ESP' },
          { size: 'S', color: 'Espresso', stock: 7, sku: 'ATL-TL-001-S-ESP' },
          { size: 'M', color: 'Espresso', stock: 6, sku: 'ATL-TL-001-M-ESP' },
          { size: 'L', color: 'Espresso', stock: 3, sku: 'ATL-TL-001-L-ESP' },
          { size: 'S', color: 'Obsidian', stock: 5, sku: 'ATL-TL-001-S-OBS' },
          { size: 'M', color: 'Obsidian', stock: 5, sku: 'ATL-TL-001-M-OBS' },
        ],
        isNewArrival: true,
        isFeatured: true,
        isPublished: true,
      },
      {
        name: 'Celine Bias-Cut Silk Slip Dress',
        slug: 'celine-bias-cut-silk-slip-dress',
        sku: 'ATL-DR-002',
        description:
          'Cut on the bias from 22-momme mulberry silk charmeuse, skimming the silhouette with delicate rouleau straps.',
        fabricAndCare: '100% Mulberry Silk. Dry clean only. Steam on low heat.',
        sellingPrice: 32000,
        originalPrice: 36000,
        category: categories['dresses']._id,
        collectionRef: collections['festive-collection-2027']._id,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1000&q=80',
            alt: 'Celine Silk Slip Dress',
          },
          {
            url: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=1000&q=80',
            alt: 'Celine Silk Dress Side',
          },
        ],
        colors: [
          { name: 'Ivory', hex: '#FAF7F2' },
          { name: 'Obsidian', hex: '#161412' },
        ],
        sizes: ['XS', 'S', 'M', 'L'],
        variants: [
          { size: 'XS', color: 'Ivory', stock: 5, sku: 'ATL-DR-002-XS-IVR' },
          { size: 'S', color: 'Ivory', stock: 8, sku: 'ATL-DR-002-S-IVR' },
          { size: 'M', color: 'Ivory', stock: 6, sku: 'ATL-DR-002-M-IVR' },
          { size: 'S', color: 'Obsidian', stock: 4, sku: 'ATL-DR-002-S-OBS' },
          { size: 'M', color: 'Obsidian', stock: 4, sku: 'ATL-DR-002-M-OBS' },
        ],
        isNewArrival: true,
        isFeatured: true,
        isPublished: true,
      },
      {
        name: 'Margaux Pleated Wide-Leg Trouser',
        slug: 'margaux-pleated-wide-leg-trouser',
        sku: 'ATL-TR-003',
        description:
          'High-waisted pleated trousers crafted in fluid linen-viscose suiting with an elongated full-length leg.',
        fabricAndCare: '65% Linen, 35% Viscose. Dry clean or gentle cold hand wash.',
        sellingPrice: 21500,
        originalPrice: null,
        category: categories['bottoms']._id,
        collectionRef: collections['spring-summer-2027']._id,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1000&q=80',
            alt: 'Margaux Wide-Leg Trouser',
          },
        ],
        colors: [
          { name: 'Sand', hex: '#D6CBB9' },
          { name: 'Taupe', hex: '#9C8D7E' },
        ],
        sizes: ['XS', 'S', 'M', 'L'],
        variants: [
          { size: 'XS', color: 'Sand', stock: 6, sku: 'ATL-TR-003-XS-SND' },
          { size: 'S', color: 'Sand', stock: 9, sku: 'ATL-TR-003-S-SND' },
          { size: 'M', color: 'Sand', stock: 7, sku: 'ATL-TR-003-M-SND' },
          { size: 'L', color: 'Taupe', stock: 4, sku: 'ATL-TR-003-L-TPE' },
        ],
        isNewArrival: true,
        isFeatured: true,
        isPublished: true,
      },
      {
        name: 'Noemi Draped Silk Blouse',
        slug: 'noemi-draped-silk-blouse',
        sku: 'ATL-BL-004',
        description:
          'Relaxed button-down blouse with French seams, mother-of-pearl buttons, and softly gathered cuffs.',
        fabricAndCare: '100% Crepe de Chine Silk. Dry clean only.',
        sellingPrice: 24000,
        originalPrice: null,
        category: categories['tops']._id,
        collectionRef: collections['spring-summer-2027']._id,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=1000&q=80',
            alt: 'Noemi Silk Blouse',
          },
        ],
        colors: [{ name: 'Cream', hex: '#F5F0E8' }],
        sizes: ['XS', 'S', 'M', 'L'],
        variants: [
          { size: 'XS', color: 'Cream', stock: 5, sku: 'ATL-BL-004-XS-CRM' },
          { size: 'S', color: 'Cream', stock: 8, sku: 'ATL-BL-004-S-CRM' },
          { size: 'M', color: 'Cream', stock: 6, sku: 'ATL-BL-004-M-CRM' },
          { size: 'L', color: 'Cream', stock: 3, sku: 'ATL-BL-004-L-CRM' },
        ],
        isNewArrival: false,
        isFeatured: true,
        isPublished: true,
      },
      {
        name: 'Solene Fine-Gauge Cashmere Cardigan',
        slug: 'solene-fine-gauge-cashmere-cardigan',
        sku: 'ATL-KN-005',
        description:
          'Featherlight Mongolian cashmere knit with tonal horn buttons and a softly ribbed neckline.',
        fabricAndCare: '100% Grade-A Cashmere. Cold hand wash flat dry.',
        sellingPrice: 29500,
        originalPrice: 34000,
        category: categories['knitwear']._id,
        collectionRef: collections['autumn-winter-2027']._id,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=80',
            alt: 'Solene Cashmere Cardigan',
          },
        ],
        colors: [
          { name: 'Taupe', hex: '#9C8D7E' },
          { name: 'Ivory', hex: '#FAF7F2' },
        ],
        sizes: ['S', 'M', 'L'],
        variants: [
          { size: 'S', color: 'Taupe', stock: 4, sku: 'ATL-KN-005-S-TPE' },
          { size: 'M', color: 'Taupe', stock: 5, sku: 'ATL-KN-005-M-TPE' },
          { size: 'L', color: 'Ivory', stock: 3, sku: 'ATL-KN-005-L-IVR' },
        ],
        isNewArrival: true,
        isFeatured: false,
        isPublished: true,
      },
      {
        name: 'Aurelie Belted Trench Coat',
        slug: 'aurelie-belted-trench-coat',
        sku: 'ATL-OW-006',
        description:
          'Water-repellent cotton gabardine trench with storm flap, raglan sleeves, and a tonal waist tie.',
        fabricAndCare: '100% Organic Cotton Gabardine. Dry clean only.',
        sellingPrice: 46500,
        originalPrice: null,
        category: categories['outerwear']._id,
        collectionRef: collections['autumn-winter-2027']._id,
        images: [
          {
            url: 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=1000&q=80',
            alt: 'Aurelie Belted Trench Coat',
          },
        ],
        colors: [{ name: 'Soft Beige', hex: '#EAE2D6' }],
        sizes: ['XS', 'S', 'M', 'L'],
        variants: [
          { size: 'XS', color: 'Soft Beige', stock: 3, sku: 'ATL-OW-006-XS-BGE' },
          { size: 'S', color: 'Soft Beige', stock: 5, sku: 'ATL-OW-006-S-BGE' },
          { size: 'M', color: 'Soft Beige', stock: 4, sku: 'ATL-OW-006-M-BGE' },
          { size: 'L', color: 'Soft Beige', stock: 2, sku: 'ATL-OW-006-L-BGE' },
        ],
        isNewArrival: true,
        isFeatured: true,
        isPublished: true,
      },
    ];

    for (const p of sampleProducts) {
      await Product.create(p);
    }
    console.log('Seeded 6 sample ATELIER products.');
  }

  // 6. Sample Coupon
  await Coupon.findOneAndUpdate(
    { code: 'ATELIER10' },
    {
      code: 'ATELIER10',
      description: '10% welcome privilege on orders over LKR 15,000',
      discountType: 'PERCENTAGE',
      discountValue: 10,
      minOrderAmount: 15000,
      isActive: true,
    },
    { upsert: true, new: true }
  );

  console.log('ATELIER seed complete.');
  process.exit(0);
};

seedDatabase().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

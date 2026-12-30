import mongoose from 'mongoose';

const storeSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
    },
    storeName: { type: String, default: 'ATELIER' },
    currency: { type: String, default: 'LKR' },
    defaultDeliveryFee: { type: Number, default: 650, min: 0 },
    freeDeliveryThreshold: { type: Number, default: 25000, min: 0 },
    contactEmail: { type: String, default: 'concierge@atelier.lk' },
    contactPhone: { type: String, default: '+94 11 269 4800' },
    storeAddress: { type: String, default: '42 Ward Place, Colombo 07, Sri Lanka' },
    instagramUrl: { type: String, default: 'https://instagram.com' },
    announcementText: {
      type: String,
      default: 'Complimentary islandwide delivery on orders above LKR 25,000',
    },
    heroTitle: { type: String, default: 'Quiet Luxury, Tailored for Now' },
    heroSubtitle: {
      type: String,
      default: 'Autumn / Winter Capsule — Understated silhouettes in pure silk, linen, and wool.',
    },
    heroImage: {
      type: String,
      default:
        'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1800&q=80',
    },
    heroButtonText: { type: String, default: 'Explore Collection' },
    editorialTitle: { type: String, default: 'The Architecture of Ease' },
    editorialDescription: {
      type: String,
      default:
        'Each garment is conceived in our Colombo studio with an emphasis on proportion, natural drape, and enduring craftsmanship.',
    },
    editorialImage: {
      type: String,
      default:
        'https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=1600&q=80',
    },
    aboutTitle: { type: String, default: 'Simplicity is the Ultimate Form of Elegance' },
    aboutDescription: {
      type: String,
      default:
        'Founded as a modern women’s house, ATELIER creates considered wardrobe foundations designed to outlast fleeting seasons.',
    },
    aboutImage: {
      type: String,
      default:
        'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1400&q=80',
    },
  },
  { timestamps: true }
);

export const StoreSettings = mongoose.model('StoreSettings', storeSettingsSchema);

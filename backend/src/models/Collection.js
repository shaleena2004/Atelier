import mongoose from 'mongoose';

const collectionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Collection name is required'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    subtitle: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    coverImage: {
      type: String,
      default: '',
    },
    heroBannerImage: {
      type: String,
      default: '',
    },
    heroHeading: {
      type: String,
      trim: true,
      default: '',
    },
    heroSubheading: {
      type: String,
      trim: true,
      default: '',
    },
    heroCtaText: {
      type: String,
      trim: true,
      default: 'Shop Now',
    },
    season: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'UPCOMING', 'ARCHIVED'],
      default: 'UPCOMING',
      index: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Collection = mongoose.model('Collection', collectionSchema);

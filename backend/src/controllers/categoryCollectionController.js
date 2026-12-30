import { Category } from '../models/Category.js';
import { Collection } from '../models/Collection.js';
import { Product } from '../models/Product.js';
import { AppError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import { slugify } from '../utils/slugify.js';

export const getCategories = asyncHandler(async (req, res) => {
  const filter = req.query.all === 'true' ? {} : { isPublished: true };
  const categories = await Category.find(filter).sort({ name: 1 });
  return sendSuccess(res, 200, 'Categories fetched.', categories);
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, isPublished } = req.body;
  const slug = slugify(req.body.slug || name);
  const category = await Category.create({ name, slug, description, image, isPublished });
  return sendSuccess(res, 201, 'Category created.', category);
});

export const updateCategory = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  if (updates.name && !updates.slug) updates.slug = slugify(updates.name);
  const category = await Category.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!category) throw new AppError('Category not found.', 404);
  return sendSuccess(res, 200, 'Category updated.', category);
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new AppError('Category not found.', 404);
  return sendSuccess(res, 200, 'Category deleted.');
});

export const getCollections = asyncHandler(async (req, res) => {
  const filter = req.query.all === 'true' ? {} : { isPublished: true, status: { $ne: 'ARCHIVED' } };
  const collections = await Collection.find(filter).sort({
    status: 1,
    displayOrder: 1,
    createdAt: -1,
  });
  return sendSuccess(res, 200, 'Collections fetched.', collections);
});

export const getActiveSeason = asyncHandler(async (_req, res) => {
  let season = await Collection.findOne({ status: 'ACTIVE', isPublished: true });
  if (!season) {
    season = await Collection.findOne({ isPublished: true }).sort({ displayOrder: 1, createdAt: -1 });
  }

  if (!season) {
    return sendSuccess(res, 200, 'No active season configured.', { season: null, products: [] });
  }

  const products = await Product.find({
    collectionRef: season._id,
    isPublished: true,
  })
    .populate('category', 'name slug')
    .sort({ createdAt: -1 })
    .limit(8);

  return sendSuccess(res, 200, 'Active season fetched.', { season, products });
});

export const getCollectionBySlug = asyncHandler(async (req, res) => {
  const isAdminPreview = req.query.preview === 'true' && req.user?.role === 'ADMIN';
  const filter = isAdminPreview
    ? { slug: req.params.slug }
    : { slug: req.params.slug, isPublished: true };

  const collection = await Collection.findOne(filter);
  if (!collection) throw new AppError('Collection not found.', 404);

  const productFilter = isAdminPreview
    ? { collectionRef: collection._id }
    : { collectionRef: collection._id, isPublished: true };

  const products = await Product.find(productFilter)
    .populate('category', 'name slug')
    .sort({ createdAt: -1 });

  return sendSuccess(res, 200, 'Collection fetched.', { collection, products });
});

export const createCollection = asyncHandler(async (req, res) => {
  const {
    name,
    subtitle,
    description,
    coverImage,
    heroBannerImage,
    heroHeading,
    heroSubheading,
    heroCtaText,
    season,
    status = 'UPCOMING',
    displayOrder,
    isPublished = true,
  } = req.body;
  const slug = slugify(req.body.slug || name);

  if (status === 'ACTIVE') {
    await Collection.updateMany({ status: 'ACTIVE' }, { $set: { status: 'ARCHIVED' } });
  }

  const collection = await Collection.create({
    name,
    slug,
    subtitle,
    description,
    coverImage,
    heroBannerImage,
    heroHeading,
    heroSubheading,
    heroCtaText,
    season,
    status,
    displayOrder,
    isPublished,
  });
  return sendSuccess(res, 201, 'Season / Collection created.', collection);
});

export const updateCollection = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  if (updates.name && !updates.slug) updates.slug = slugify(updates.name);

  if (updates.status === 'ACTIVE') {
    await Collection.updateMany(
      { _id: { $ne: req.params.id }, status: 'ACTIVE' },
      { $set: { status: 'ARCHIVED' } }
    );
    updates.isPublished = true;
  }

  const collection = await Collection.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });
  if (!collection) throw new AppError('Collection not found.', 404);
  return sendSuccess(res, 200, 'Season / Collection updated.', collection);
});

export const activateSeason = asyncHandler(async (req, res) => {
  const target = await Collection.findById(req.params.id);
  if (!target) throw new AppError('Season / Collection not found.', 404);

  await Collection.updateMany(
    { _id: { $ne: target._id }, status: 'ACTIVE' },
    { $set: { status: 'ARCHIVED' } }
  );

  target.status = 'ACTIVE';
  target.isPublished = true;
  await target.save();

  return sendSuccess(res, 200, `Active season switched to "${target.name}".`, target);
});

export const addProductsToSeason = asyncHandler(async (req, res) => {
  const { productIds = [] } = req.body;
  const collection = await Collection.findById(req.params.id);
  if (!collection) throw new AppError('Season / Collection not found.', 404);

  await Product.updateMany(
    { _id: { $in: productIds } },
    { $set: { collectionRef: collection._id } }
  );

  const products = await Product.find({ collectionRef: collection._id }).select(
    'name slug sellingPrice images totalStock isPublished'
  );
  return sendSuccess(res, 200, 'Products assigned to season.', products);
});

export const removeProductFromSeason = asyncHandler(async (req, res) => {
  const product = await Product.findOneAndUpdate(
    { _id: req.params.productId, collectionRef: req.params.id },
    { $set: { collectionRef: null } },
    { new: true }
  );
  if (!product) throw new AppError('Product not found in this season.', 404);
  return sendSuccess(res, 200, 'Product removed from season.', product);
});

export const deleteCollection = asyncHandler(async (req, res) => {
  const collection = await Collection.findByIdAndDelete(req.params.id);
  if (!collection) throw new AppError('Collection not found.', 404);
  await Product.updateMany({ collectionRef: req.params.id }, { $set: { collectionRef: null } });
  return sendSuccess(res, 200, 'Collection deleted.');
});

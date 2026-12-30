import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { Collection } from '../models/Collection.js';
import { AppError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import { slugify } from '../utils/slugify.js';
import { uploadImageBuffer } from '../services/imageService.js';

export const getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    collection,
    newArrival,
    featured,
    onSale,
    size,
    color,
    minPrice,
    maxPrice,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = req.query;

  const filter = { isPublished: true };

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
    ];
  }

  if (category) {
    const catDoc = await Category.findOne({ slug: category });
    filter.category = catDoc ? catDoc._id : category;
  }

  if (collection) {
    const colDoc = await Collection.findOne({ slug: collection });
    filter.collectionRef = colDoc ? colDoc._id : collection;
  }

  if (newArrival === 'true') filter.isNewArrival = true;
  if (featured === 'true') filter.isFeatured = true;
  if (onSale === 'true') {
    filter.originalPrice = { $ne: null };
    filter.$expr = { $gt: ['$originalPrice', '$sellingPrice'] };
  }
  if (size) filter.sizes = size;
  if (color) filter['colors.name'] = { $regex: color, $options: 'i' };

  if (minPrice || maxPrice) {
    filter.sellingPrice = {};
    if (minPrice) filter.sellingPrice.$gte = Number(minPrice);
    if (maxPrice) filter.sellingPrice.$lte = Number(maxPrice);
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { sellingPrice: 1 },
    price_desc: { sellingPrice: -1 },
    bestselling: { soldCount: -1 },
  };
  const sortOrder = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(48, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .populate('collectionRef', 'name slug')
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  return sendSuccess(res, 200, 'Products fetched.', products, {
    page: pageNum,
    limit: limitNum,
    total,
    totalPages: Math.ceil(total / limitNum),
  });
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({
    slug: req.params.slug,
    isPublished: true,
  })
    .populate('category', 'name slug')
    .populate('collectionRef', 'name slug');

  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const related = await Product.find({
    _id: { $ne: product._id },
    isPublished: true,
    $or: [
      { collectionRef: product.collectionRef?._id },
      { category: product.category?._id },
    ],
  })
    .limit(4)
    .select('name slug sellingPrice originalPrice images colors sizes isNewArrival totalStock');

  return sendSuccess(res, 200, 'Product fetched.', { product, related });
});

export const adminGetProducts = asyncHandler(async (req, res) => {
  const { search, category, published, page = 1, limit = 20 } = req.query;
  const filter = {};

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
    ];
  }
  if (category) filter.category = category;
  if (published === 'true') filter.isPublished = true;
  if (published === 'false') filter.isPublished = false;

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(100, Math.max(1, Number(limit)));

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .populate('collectionRef', 'name slug')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  return sendSuccess(res, 200, 'Admin products fetched.', products, {
    page: pageNum,
    limit: limitNum,
    total,
    totalPages: Math.ceil(total / limitNum),
  });
});

export const adminGetProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name slug')
    .populate('collectionRef', 'name slug');
  if (!product) throw new AppError('Product not found.', 404);
  return sendSuccess(res, 200, 'Product fetched.', product);
});

export const adminCreateProduct = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  const baseSlug = slugify(data.slug || data.name);
  const existingSlug = await Product.findOne({ slug: baseSlug });
  data.slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  if (!data.category) data.category = null;
  if (!data.collectionRef) data.collectionRef = null;

  const product = await Product.create(data);
  return sendSuccess(res, 201, 'Product created successfully.', product);
});

export const adminUpdateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  const updates = { ...req.body };
  if (updates.name && !updates.slug) {
    updates.slug = product.slug;
  }
  if (updates.category === '') updates.category = null;
  if (updates.collectionRef === '') updates.collectionRef = null;

  Object.assign(product, updates);
  await product.save();

  return sendSuccess(res, 200, 'Product updated successfully.', product);
});

export const adminDeleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }
  return sendSuccess(res, 200, 'Product deleted successfully.');
});

export const adminUploadImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new AppError('Please select at least one image to upload.', 400);
  }

  const uploaded = await Promise.all(
    req.files.map((file) => uploadImageBuffer(file, 'atelier/products'))
  );

  return sendSuccess(res, 201, 'Images uploaded successfully.', uploaded);
});

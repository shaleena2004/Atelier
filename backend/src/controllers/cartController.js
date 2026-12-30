import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { AppError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';

const getAvailableStockForVariant = (product, size, color) => {
  if (!product.variants || product.variants.length === 0) {
    return product.totalStock;
  }
  const variant = product.variants.find((v) => v.size === size && v.color === color);
  return variant ? variant.stock : 0;
};

export const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate(
    'items.product',
    'name slug sellingPrice originalPrice images sizes colors variants totalStock isPublished'
  );
  return sendSuccess(res, 200, 'Cart fetched.', cart || { user: req.user._id, items: [] });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, size, color, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product || !product.isPublished) {
    throw new AppError('Product not found.', 404);
  }

  const available = getAvailableStockForVariant(product, size, color);
  if (available < quantity) {
    throw new AppError('Requested quantity exceeds available stock.', 400);
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const existingItem = cart.items.find(
    (item) => item.product.toString() === productId && item.size === size && item.color === color
  );

  if (existingItem) {
    const newQty = existingItem.quantity + quantity;
    if (newQty > available) {
      throw new AppError(`Only ${available} available in stock.`, 400);
    }
    existingItem.quantity = newQty;
  } else {
    cart.items.push({ product: productId, size, color, quantity });
  }

  await cart.save();
  await cart.populate(
    'items.product',
    'name slug sellingPrice originalPrice images sizes colors variants totalStock isPublished'
  );

  return sendSuccess(res, 200, 'Added to bag.', cart);
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new AppError('Cart not found.', 404);

  const item = cart.items.id(req.params.itemId);
  if (!item) throw new AppError('Cart item not found.', 404);

  const product = await Product.findById(item.product);
  if (!product) throw new AppError('Product not found.', 404);

  const available = getAvailableStockForVariant(product, item.size, item.color);
  if (quantity > available) {
    throw new AppError(`Only ${available} available in stock.`, 400);
  }

  if (quantity <= 0) {
    item.deleteOne();
  } else {
    item.quantity = quantity;
  }

  await cart.save();
  await cart.populate(
    'items.product',
    'name slug sellingPrice originalPrice images sizes colors variants totalStock isPublished'
  );

  return sendSuccess(res, 200, 'Bag updated.', cart);
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new AppError('Cart not found.', 404);

  const item = cart.items.id(req.params.itemId);
  if (item) item.deleteOne();

  await cart.save();
  await cart.populate(
    'items.product',
    'name slug sellingPrice originalPrice images sizes colors variants totalStock isPublished'
  );

  return sendSuccess(res, 200, 'Item removed from bag.', cart);
});

export const syncCart = asyncHandler(async (req, res) => {
  const { items = [] } = req.body;
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  for (const incoming of items) {
    const product = await Product.findById(incoming.productId);
    if (!product || !product.isPublished) continue;
    const available = getAvailableStockForVariant(product, incoming.size, incoming.color);
    if (available <= 0) continue;

    const existing = cart.items.find(
      (i) =>
        i.product.toString() === incoming.productId &&
        i.size === incoming.size &&
        i.color === incoming.color
    );
    const qty = Math.min(incoming.quantity || 1, available);
    if (existing) {
      existing.quantity = Math.min(existing.quantity + qty, available);
    } else {
      cart.items.push({
        product: incoming.productId,
        size: incoming.size,
        color: incoming.color,
        quantity: qty,
      });
    }
  }

  await cart.save();
  await cart.populate(
    'items.product',
    'name slug sellingPrice originalPrice images sizes colors variants totalStock isPublished'
  );

  return sendSuccess(res, 200, 'Bag synchronized.', cart);
});

import { Wishlist } from '../models/Wishlist.js';
import { Product } from '../models/Product.js';
import { AppError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate(
    'products',
    'name slug sellingPrice originalPrice images colors sizes totalStock isNewArrival isPublished'
  );
  return sendSuccess(res, 200, 'Wishlist fetched.', wishlist?.products || []);
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found.', 404);

  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) {
    wishlist = new Wishlist({ user: req.user._id, products: [] });
  }

  const index = wishlist.products.findIndex((id) => id.toString() === productId);
  let action = 'added';
  if (index > -1) {
    wishlist.products.splice(index, 1);
    action = 'removed';
  } else {
    wishlist.products.push(productId);
  }

  await wishlist.save();
  await wishlist.populate(
    'products',
    'name slug sellingPrice originalPrice images colors sizes totalStock isNewArrival isPublished'
  );

  return sendSuccess(res, 200, `Product ${action} from wishlist.`, {
    action,
    products: wishlist.products,
  });
});

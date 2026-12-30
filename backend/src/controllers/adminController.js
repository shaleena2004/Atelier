import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { Coupon } from '../models/Coupon.js';
import { NewsletterSubscriber } from '../models/NewsletterSubscriber.js';
import { StoreSettings } from '../models/StoreSettings.js';
import { AppError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';

export const getDashboardAnalytics = asyncHandler(async (_req, res) => {
  const [
    revenueAgg,
    totalOrders,
    pendingOrders,
    processingOrders,
    deliveredOrders,
    totalCustomers,
    totalProducts,
    lowStockProducts,
    recentOrders,
    bestSellingProducts,
    salesByDay,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
    Order.countDocuments(),
    Order.countDocuments({ status: 'Pending' }),
    Order.countDocuments({ status: { $in: ['Confirmed', 'Processing', 'Shipped'] } }),
    Order.countDocuments({ status: 'Delivered' }),
    User.countDocuments({ role: 'CUSTOMER' }),
    Product.countDocuments(),
    Product.find({ totalStock: { $lte: 5 } })
      .sort({ totalStock: 1 })
      .limit(8)
      .select('name slug sku totalStock sellingPrice images'),
    Order.find().sort({ createdAt: -1 }).limit(6),
    Product.find({ isPublished: true })
      .sort({ soldCount: -1 })
      .limit(5)
      .select('name slug soldCount sellingPrice images totalStock'),
    Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 14 },
    ]),
  ]);

  return sendSuccess(res, 200, 'Dashboard analytics fetched.', {
    stats: {
      totalRevenue: revenueAgg[0]?.total || 0,
      totalOrders,
      pendingOrders,
      processingOrders,
      deliveredOrders,
      totalCustomers,
      totalProducts,
    },
    lowStockProducts,
    recentOrders,
    bestSellingProducts,
    salesChart: salesByDay.map((d) => ({
      date: d._id,
      revenue: d.revenue,
      orders: d.orders,
    })),
  });
});

export const getCustomers = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = { role: 'CUSTOMER' };
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  const customers = await User.find(filter).sort({ createdAt: -1 }).select('-password');
  return sendSuccess(res, 200, 'Customers fetched.', customers);
});

export const getCustomerById = asyncHandler(async (req, res) => {
  const customer = await User.findOne({ _id: req.params.id, role: 'CUSTOMER' }).select('-password');
  if (!customer) throw new AppError('Customer not found.', 404);
  const orders = await Order.find({ user: customer._id }).sort({ createdAt: -1 });
  return sendSuccess(res, 200, 'Customer profile fetched.', { customer, orders });
});

export const getInventory = asyncHandler(async (_req, res) => {
  const products = await Product.find()
    .populate('category', 'name')
    .sort({ totalStock: 1, name: 1 })
    .select('name slug sku totalStock variants sellingPrice isPublished images category');
  return sendSuccess(res, 200, 'Inventory fetched.', products);
});

export const updateInventoryStock = asyncHandler(async (req, res) => {
  const { variants, totalStock } = req.body;
  const product = await Product.findById(req.params.productId);
  if (!product) throw new AppError('Product not found.', 404);

  if (Array.isArray(variants)) {
    product.variants = variants;
  } else if (typeof totalStock === 'number') {
    product.totalStock = Math.max(0, totalStock);
  }

  await product.save();
  return sendSuccess(res, 200, 'Inventory updated.', product);
});

export const getCoupons = asyncHandler(async (_req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  return sendSuccess(res, 200, 'Coupons fetched.', coupons);
});

export const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  return sendSuccess(res, 201, 'Coupon created.', coupon);
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!coupon) throw new AppError('Coupon not found.', 404);
  return sendSuccess(res, 200, 'Coupon updated.', coupon);
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw new AppError('Coupon not found.', 404);
  return sendSuccess(res, 200, 'Coupon deleted.');
});

export const subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const existing = await NewsletterSubscriber.findOne({ email });
  if (existing) {
    return sendSuccess(res, 200, 'You are already subscribed to ATELIER.', existing);
  }
  const sub = await NewsletterSubscriber.create({ email });
  return sendSuccess(res, 201, 'Thank you for subscribing to ATELIER.', sub);
});

export const getNewsletterSubscribers = asyncHandler(async (_req, res) => {
  const subscribers = await NewsletterSubscriber.find().sort({ createdAt: -1 });
  return sendSuccess(res, 200, 'Subscribers fetched.', subscribers);
});

export const getStoreSettings = asyncHandler(async (_req, res) => {
  let settings = await StoreSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = await StoreSettings.create({ key: 'default' });
  }
  return sendSuccess(res, 200, 'Store settings fetched.', settings);
});

export const updateStoreSettings = asyncHandler(async (req, res) => {
  const settings = await StoreSettings.findOneAndUpdate(
    { key: 'default' },
    { $set: req.body },
    { new: true, upsert: true, runValidators: true }
  );
  return sendSuccess(res, 200, 'Store settings updated.', settings);
});

export const getAdminReports = asyncHandler(async (_req, res) => {
  const [ordersByStatus, monthlyRevenue, topProducts] = await Promise.all([
    Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          revenue: { $sum: '$totalAmount' },
        },
      },
    ]),
    Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          orders: { $sum: 1 },
          revenue: { $sum: '$totalAmount' },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
    Product.find()
      .sort({ soldCount: -1 })
      .limit(10)
      .select('name sku sellingPrice soldCount totalStock'),
  ]);

  return sendSuccess(res, 200, 'Reports fetched.', {
    ordersByStatus,
    monthlyRevenue,
    topProducts,
  });
});

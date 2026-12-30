import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Coupon } from '../models/Coupon.js';
import { Cart } from '../models/Cart.js';
import { StoreSettings } from '../models/StoreSettings.js';
import { AppError, asyncHandler, sendSuccess } from '../utils/apiResponse.js';
import { generateOrderNumber } from '../utils/slugify.js';
import { deductOrderStock, restoreOrderStock } from '../services/inventoryService.js';
import { sendOrderConfirmationEmail, sendOrderStatusEmail } from '../services/emailService.js';

const getOrCreateSettings = async () => {
  let settings = await StoreSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = await StoreSettings.create({ key: 'default' });
  }
  return settings;
};

const evaluateCoupon = async (code, subtotal) => {
  if (!code) return { discountAmount: 0, coupon: null };
  const coupon = await Coupon.findOne({ code: code.toUpperCase().trim(), isActive: true });
  if (!coupon) throw new AppError('Invalid or inactive coupon code.', 400);

  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    throw new AppError('This coupon has expired.', 400);
  }
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    throw new AppError('This coupon has reached its usage limit.', 400);
  }
  if (subtotal < coupon.minOrderAmount) {
    throw new AppError(
      `Minimum order of LKR ${coupon.minOrderAmount.toLocaleString()} required for this coupon.`,
      400
    );
  }

  let discountAmount =
    coupon.discountType === 'PERCENTAGE'
      ? Math.round((subtotal * coupon.discountValue) / 100)
      : coupon.discountValue;

  if (coupon.maxDiscountAmount) {
    discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);
  }
  discountAmount = Math.min(discountAmount, subtotal);

  return { discountAmount, coupon };
};

export const validateCouponCode = asyncHandler(async (req, res) => {
  const { code, subtotal = 0 } = req.body;
  const { discountAmount, coupon } = await evaluateCoupon(code, Number(subtotal));
  return sendSuccess(res, 200, 'Coupon applied.', {
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    discountAmount,
  });
});

export const createOrder = asyncHandler(async (req, res) => {
  const { customerInfo, shippingAddress, items, couponCode, paymentMethod } = req.body;

  // Never trust frontend prices: always load products from MongoDB
  const productIds = items.map((i) => i.product);
  const products = await Product.find({ _id: { $in: productIds }, isPublished: true });
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const verifiedItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = productMap.get(item.product);
    if (!product) {
      throw new AppError('One or more products in your bag are unavailable.', 400);
    }

    const lineTotal = product.sellingPrice * item.quantity;
    subtotal += lineTotal;

    verifiedItems.push({
      product: product._id,
      name: product.name,
      slug: product.slug,
      image: product.images?.[0]?.url || '',
      price: product.sellingPrice,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      lineTotal,
    });
  }

  const { discountAmount, coupon } = await evaluateCoupon(couponCode, subtotal);
  const settings = await getOrCreateSettings();
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const deliveryFee =
    discountedSubtotal >= settings.freeDeliveryThreshold ? 0 : settings.defaultDeliveryFee;
  const totalAmount = discountedSubtotal + deliveryFee;

  // Atomically verify & deduct stock
  await deductOrderStock(verifiedItems);

  let order;
  try {
    order = await Order.create({
      orderNumber: generateOrderNumber(),
      user: req.user ? req.user._id : null,
      customerInfo,
      shippingAddress,
      items: verifiedItems,
      subtotal,
      discountAmount,
      couponCode: coupon ? coupon.code : null,
      deliveryFee,
      totalAmount,
      paymentMethod: paymentMethod || 'CASH_ON_DELIVERY',
      paymentStatus: 'UNPAID',
      status: 'Pending',
      stockDeducted: true,
      statusHistory: [
        {
          status: 'Pending',
          note: 'Order placed via ATELIER storefront',
          updatedBy: req.user ? req.user._id : undefined,
        },
      ],
    });
  } catch (err) {
    await restoreOrderStock(verifiedItems);
    throw err;
  }

  if (coupon) {
    await Coupon.updateOne({ _id: coupon._id }, { $inc: { usedCount: 1 } });
  }

  if (req.user) {
    await Cart.updateOne({ user: req.user._id }, { $set: { items: [] } });
  }

  sendOrderConfirmationEmail(order).catch(() => {});

  return sendSuccess(res, 201, 'Order placed successfully.', order);
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  return sendSuccess(res, 200, 'Orders fetched.', orders);
});

export const getMyOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) {
    throw new AppError('Order not found.', 404);
  }
  return sendSuccess(res, 200, 'Order fetched.', order);
});

export const adminGetOrders = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status && status !== 'ALL') filter.status = status;
  if (search) {
    filter.$or = [
      { orderNumber: { $regex: search, $options: 'i' } },
      { 'customerInfo.fullName': { $regex: search, $options: 'i' } },
      { 'customerInfo.email': { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(100, Math.max(1, Number(limit)));

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Order.countDocuments(filter),
  ]);

  return sendSuccess(res, 200, 'Admin orders fetched.', orders, {
    page: pageNum,
    limit: limitNum,
    total,
    totalPages: Math.ceil(total / limitNum),
  });
});

export const adminGetOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) throw new AppError('Order not found.', 404);
  return sendSuccess(res, 200, 'Order fetched.', order);
});

export const adminUpdateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found.', 404);

  const prevStatus = order.status;
  if (prevStatus === 'Cancelled' && status !== 'Cancelled') {
    throw new AppError('Cancelled orders cannot be reopened.', 400);
  }

  if (status === 'Cancelled' && prevStatus !== 'Cancelled' && order.stockDeducted) {
    await restoreOrderStock(order.items);
    order.stockDeducted = false;
  }

  order.status = status;
  if (status === 'Delivered' && order.paymentMethod === 'CASH_ON_DELIVERY') {
    order.paymentStatus = 'PAID';
  }
  order.statusHistory.push({
    status,
    note: note || `Status updated from ${prevStatus} to ${status}`,
    updatedBy: req.user._id,
  });

  await order.save();
  sendOrderStatusEmail(order).catch(() => {});

  return sendSuccess(res, 200, 'Order status updated.', order);
});

export const adminExportOrdersCsv = asyncHandler(async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).limit(1000);
  const header = [
    'OrderNumber',
    'Date',
    'Customer',
    'Email',
    'Phone',
    'City',
    'Subtotal_LKR',
    'Delivery_LKR',
    'Discount_LKR',
    'Total_LKR',
    'Status',
    'PaymentMethod',
  ].join(',');

  const rows = orders.map((o) =>
    [
      o.orderNumber,
      o.createdAt.toISOString(),
      `"${(o.customerInfo.fullName || '').replace(/"/g, '""')}"`,
      o.customerInfo.email,
      o.customerInfo.phone,
      `"${(o.shippingAddress.city || '').replace(/"/g, '""')}"`,
      o.subtotal,
      o.deliveryFee,
      o.discountAmount,
      o.totalAmount,
      o.status,
      o.paymentMethod,
    ].join(',')
  );

  const csv = [header, ...rows].join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="atelier-orders.csv"');
  return res.status(200).send(csv);
});

import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';
import { couponSchema, orderStatusSchema } from '../validators/schemas.js';
import {
  adminGetProducts,
  adminGetProductById,
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct,
  adminUploadImages,
} from '../controllers/productController.js';
import {
  createCategory,
  updateCategory,
  deleteCategory,
  createCollection,
  updateCollection,
  activateSeason,
  addProductsToSeason,
  removeProductFromSeason,
  deleteCollection,
} from '../controllers/categoryCollectionController.js';
import {
  adminGetOrders,
  adminGetOrderById,
  adminUpdateOrderStatus,
  adminExportOrdersCsv,
} from '../controllers/orderController.js';
import {
  getDashboardAnalytics,
  getCustomers,
  getCustomerById,
  getInventory,
  updateInventoryStock,
  getCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  getNewsletterSubscribers,
  updateStoreSettings,
  getAdminReports,
} from '../controllers/adminController.js';

const router = Router();

// Strictly protect all /api/admin routes
router.use(requireAuth, requireAdmin);

// Dashboard
router.get('/dashboard', getDashboardAnalytics);

// Uploads
router.post('/upload', uploadImages.array('images', 8), adminUploadImages);

// Products
router.get('/products', adminGetProducts);
router.get('/products/:id', adminGetProductById);
router.post('/products', adminCreateProduct);
router.put('/products/:id', adminUpdateProduct);
router.delete('/products/:id', adminDeleteProduct);

// Categories
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// Collections / Seasons
router.post('/collections', createCollection);
router.put('/collections/:id', updateCollection);
router.patch('/collections/:id/activate', activateSeason);
router.post('/collections/:id/products', addProductsToSeason);
router.delete('/collections/:id/products/:productId', removeProductFromSeason);
router.delete('/collections/:id', deleteCollection);

// Reports
router.get('/reports', getAdminReports);

// Orders
router.get('/orders', adminGetOrders);
router.get('/orders/export/csv', adminExportOrdersCsv);
router.get('/orders/:id', adminGetOrderById);
router.patch('/orders/:id/status', validateBody(orderStatusSchema), adminUpdateOrderStatus);

// Customers
router.get('/customers', getCustomers);
router.get('/customers/:id', getCustomerById);

// Inventory
router.get('/inventory', getInventory);
router.put('/inventory/:productId', updateInventoryStock);

// Coupons
router.get('/coupons', getCoupons);
router.post('/coupons', validateBody(couponSchema), createCoupon);
router.put('/coupons/:id', updateCoupon);
router.delete('/coupons/:id', deleteCoupon);

// Newsletter
router.get('/newsletter', getNewsletterSubscribers);

// Store Settings
router.put('/settings', updateStoreSettings);

export default router;

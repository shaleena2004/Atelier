import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  phone: z.string().trim().optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(30).optional().default(''),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default('Home'),
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(25),
  addressLine: z.string().trim().min(5).max(250),
  city: z.string().trim().min(2).max(80),
  postalCode: z.string().trim().min(3).max(20),
  isDefault: z.boolean().optional().default(false),
});

export const checkoutOrderSchema = z.object({
  customerInfo: z.object({
    fullName: z.string().trim().min(2, 'Full name is required'),
    email: z.string().trim().email('Valid email is required').toLowerCase(),
    phone: z.string().trim().min(7, 'Phone number is required'),
  }),
  shippingAddress: z.object({
    addressLine: z.string().trim().min(5, 'Delivery address is required'),
    city: z.string().trim().min(2, 'City is required'),
    postalCode: z.string().trim().min(3, 'Postal code is required'),
    deliveryInstructions: z.string().trim().max(500).optional().default(''),
  }),
  items: z
    .array(
      z.object({
        product: z.string().min(1),
        size: z.string().min(1),
        color: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, 'Your bag is empty'),
  couponCode: z.string().trim().optional().nullable(),
  paymentMethod: z.enum(['CASH_ON_DELIVERY', 'CARD_PENDING']).default('CASH_ON_DELIVERY'),
});

export const orderStatusSchema = z.object({
  status: z.enum(['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']),
  note: z.string().trim().max(300).optional().default(''),
});

export const couponSchema = z.object({
  code: z.string().trim().min(2).max(30).toUpperCase(),
  description: z.string().trim().max(200).optional().default(''),
  discountType: z.enum(['PERCENTAGE', 'FIXED']),
  discountValue: z.number().min(1),
  minOrderAmount: z.number().min(0).optional().default(0),
  maxDiscountAmount: z.number().min(0).nullable().optional().default(null),
  usageLimit: z.number().int().min(1).nullable().optional().default(null),
  expiresAt: z.string().nullable().optional().default(null),
  isActive: z.boolean().optional().default(true),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').toLowerCase(),
});

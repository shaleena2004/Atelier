import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2 } from 'lucide-react';
import api, { getImageUrl } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatLKR } from '../../utils/formatters';

const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(7, 'Valid phone number is required'),
  addressLine: z.string().min(5, 'Delivery address is required'),
  city: z.string().min(2, 'City is required'),
  postalCode: z.string().min(3, 'Postal code is required'),
  deliveryInstructions: z.string().optional(),
});

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [settings, setSettings] = useState({ defaultDeliveryFee: 650, freeDeliveryThreshold: 25000 });
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const defaultAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      addressLine: defaultAddr?.addressLine || '',
      city: defaultAddr?.city || '',
      postalCode: defaultAddr?.postalCode || '',
      deliveryInstructions: '',
    },
  });

  useEffect(() => {
    if (user) {
      setValue('fullName', defaultAddr?.fullName || user.name || '');
      setValue('email', user.email || '');
      setValue('phone', defaultAddr?.phone || user.phone || '');
      if (defaultAddr) {
        setValue('addressLine', defaultAddr.addressLine);
        setValue('city', defaultAddr.city);
        setValue('postalCode', defaultAddr.postalCode);
      }
    }
  }, [user, defaultAddr, setValue]);

  useEffect(() => {
    api
      .get('/store/settings')
      .then((res) => {
        if (res.data.data) setSettings(res.data.data);
      })
      .catch(() => {});
  }, []);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      const res = await api.post('/orders/validate-coupon', {
        code: couponInput.trim(),
        subtotal,
      });
      setAppliedCoupon(res.data.data);
      addToast(`Coupon ${res.data.data.code} applied.`);
    } catch (err) {
      setAppliedCoupon(null);
      addToast(err.response?.data?.message || 'Invalid coupon.', 'error');
    }
  };

  const discount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const deliveryFee =
    discountedSubtotal >= settings.freeDeliveryThreshold ? 0 : settings.defaultDeliveryFee;
  const total = discountedSubtotal + deliveryFee;

  const onSubmit = async (formData) => {
    setPlacing(true);
    try {
      const payload = {
        customerInfo: {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
        },
        shippingAddress: {
          addressLine: formData.addressLine,
          city: formData.city,
          postalCode: formData.postalCode,
          deliveryInstructions: formData.deliveryInstructions || '',
        },
        items: items.map((i) => ({
          product: i.product._id,
          size: i.size,
          color: i.color,
          quantity: i.quantity,
        })),
        couponCode: appliedCoupon?.code || null,
        paymentMethod: 'CASH_ON_DELIVERY',
      };

      const res = await api.post('/orders', payload);
      setPlacedOrder(res.data.data);
      clearCart();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not place order.', 'error');
    } finally {
      setPlacing(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="atelier-container py-24 max-w-2xl text-center">
        <CheckCircle2 className="w-12 h-12 text-espresso mx-auto mb-6" strokeWidth={1.2} />
        <p className="text-[11px] uppercase tracking-[0.25em] text-taupe mb-2">
          Order Confirmed
        </p>
        <h1 className="font-serif text-4xl font-normal mb-4">Thank You for Your Order</h1>
        <p className="text-sm text-espresso mb-8">
          Order Reference: <strong className="text-obsidian">{placedOrder.orderNumber}</strong>
        </p>

        <div className="bg-cream border border-beige p-8 text-left text-xs space-y-3 mb-8">
          <div className="flex justify-between">
            <span className="text-taupe">Recipient</span>
            <span>{placedOrder.customerInfo.fullName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-taupe">Delivery Address</span>
            <span>
              {placedOrder.shippingAddress.addressLine}, {placedOrder.shippingAddress.city}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-taupe">Payment Method</span>
            <span>Cash on Delivery</span>
          </div>
          <div className="flex justify-between pt-3 border-t border-sand text-sm font-medium">
            <span>Total Due on Delivery</span>
            <span>{formatLKR(placedOrder.totalAmount)}</span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-4">
          {user && (
            <Link to={`/account/orders/${placedOrder._id}`} className="btn-primary">
              Track Order
            </Link>
          )}
          <Link to="/shop" className="btn-secondary">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="atelier-container py-24 text-center">
        <h1 className="font-serif text-3xl mb-4">Your bag is empty</h1>
        <Link to="/shop" className="btn-primary">
          Explore Boutique
        </Link>
      </div>
    );
  }

  return (
    <div className="atelier-container py-14 sm:py-20">
      <h1 className="font-serif text-4xl font-normal mb-10 pb-6 border-b border-beige">Checkout</h1>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7 space-y-8">
          <div>
            <h2 className="font-serif text-2xl mb-5">Client Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2">
                <label className="atelier-label">Full Name</label>
                <input {...register('fullName')} className="atelier-input" />
                {errors.fullName && (
                  <p className="text-xs text-red-700 mt-1">{errors.fullName.message}</p>
                )}
              </div>
              <div>
                <label className="atelier-label">Email Address</label>
                <input type="email" {...register('email')} className="atelier-input" />
                {errors.email && (
                  <p className="text-xs text-red-700 mt-1">{errors.email.message}</p>
                )}
              </div>
              <div>
                <label className="atelier-label">Phone Number</label>
                <input {...register('phone')} placeholder="+94 77 000 0000" className="atelier-input" />
                {errors.phone && (
                  <p className="text-xs text-red-700 mt-1">{errors.phone.message}</p>
                )}
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-2xl mb-5">Delivery Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2">
                <label className="atelier-label">Street Address</label>
                <input {...register('addressLine')} className="atelier-input" />
                {errors.addressLine && (
                  <p className="text-xs text-red-700 mt-1">{errors.addressLine.message}</p>
                )}
              </div>
              <div>
                <label className="atelier-label">City</label>
                <input {...register('city')} className="atelier-input" />
                {errors.city && <p className="text-xs text-red-700 mt-1">{errors.city.message}</p>}
              </div>
              <div>
                <label className="atelier-label">Postal Code</label>
                <input {...register('postalCode')} className="atelier-input" />
                {errors.postalCode && (
                  <p className="text-xs text-red-700 mt-1">{errors.postalCode.message}</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="atelier-label">Delivery Instructions (Optional)</label>
                <textarea rows={2} {...register('deliveryInstructions')} className="atelier-input" />
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-2xl mb-4">Payment Method</h2>
            <div className="border border-obsidian bg-cream p-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] font-medium">Cash on Delivery</p>
                <p className="text-xs text-taupe mt-1">
                  Pay in LKR upon receiving your ATELIER parcel.
                </p>
              </div>
              <span className="w-3 h-3 rounded-full bg-obsidian" />
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="bg-cream p-8 border border-beige">
            <h2 className="font-serif text-2xl mb-6">Order Summary</h2>
            <div className="space-y-4 pb-6 border-b border-sand">
              {items.map((item) => (
                <div key={item._id} className="flex gap-4 text-xs">
                  <img
                    src={getImageUrl(item.product?.images?.[0]?.url)}
                    alt={item.product?.name}
                    className="w-14 h-18 object-cover bg-ivory"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-obsidian">{item.product?.name}</p>
                    <p className="text-taupe">
                      {item.size} / {item.color} × {item.quantity}
                    </p>
                  </div>
                  <p className="font-medium">
                    {formatLKR((item.product?.sellingPrice || 0) * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="py-5 border-b border-sand flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Privilege / Coupon Code"
                className="atelier-input bg-ivory flex-1 py-2.5 text-xs"
              />
              <button type="button" onClick={handleApplyCoupon} className="btn-secondary py-2.5 px-5">
                Apply
              </button>
            </div>

            <div className="py-5 space-y-2.5 text-xs border-b border-sand">
              <div className="flex justify-between">
                <span className="text-espresso">Subtotal</span>
                <span>{formatLKR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-espresso">
                  <span>Privilege Discount ({appliedCoupon.code})</span>
                  <span>-{formatLKR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-espresso">Delivery Fee</span>
                <span>{deliveryFee === 0 ? 'Complimentary' : formatLKR(deliveryFee)}</span>
              </div>
            </div>

            <div className="flex justify-between py-5 text-base font-medium">
              <span>Total</span>
              <span>{formatLKR(total)}</span>
            </div>

            <button type="submit" disabled={placing} className="btn-primary w-full">
              {placing ? 'Confirming Order...' : 'Place Order'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

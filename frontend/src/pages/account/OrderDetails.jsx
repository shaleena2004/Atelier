import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api, { getImageUrl } from '../../services/api';
import { formatLKR, formatDate, ORDER_STATUS_STYLES } from '../../utils/formatters';
import LoadingState from '../../components/common/LoadingState';

const STEPS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/orders/my-orders/${id}`)
      .then((res) => setOrder(res.data.data))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingState fullPage />;
  if (!order) {
    return (
      <div className="atelier-container py-24 text-center">
        <h1 className="font-serif text-3xl mb-4">Order Not Found</h1>
        <Link to="/account/orders" className="btn-primary">
          Back to Orders
        </Link>
      </div>
    );
  }

  const currentStepIdx = STEPS.indexOf(order.status);

  return (
    <div className="atelier-container py-14 sm:py-20 max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 mb-10 border-b border-beige">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-taupe mb-2">
            Order Reference
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-normal">{order.orderNumber}</h1>
          <p className="text-xs text-taupe mt-1">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <span
          className={`px-4 py-1.5 text-xs uppercase tracking-[0.18em] ${
            ORDER_STATUS_STYLES[order.status] || ''
          }`}
        >
          {order.status}
        </span>
      </div>

      {/* Progress Tracker */}
      {order.status !== 'Cancelled' && (
        <div className="mb-12 bg-cream p-6 border border-beige">
          <div className="grid grid-cols-5 gap-2 text-center">
            {STEPS.map((step, idx) => {
              const done = idx <= currentStepIdx;
              return (
                <div key={step} className="flex flex-col items-center">
                  <div
                    className={`w-3 h-3 rounded-full mb-2 ${
                      done ? 'bg-obsidian' : 'bg-sand'
                    }`}
                  />
                  <span
                    className={`text-[10px] uppercase tracking-wider ${
                      done ? 'text-obsidian font-medium' : 'text-taupe'
                    }`}
                  >
                    {step}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Items */}
      <div className="divide-y divide-beige border-y border-beige mb-10">
        {order.items.map((item, i) => (
          <div key={i} className="py-5 flex items-center gap-5">
            <img
              src={getImageUrl(item.image)}
              alt={item.name}
              className="w-16 h-20 object-cover bg-cream"
            />
            <div className="flex-1">
              <p className="font-serif text-lg">{item.name}</p>
              <p className="text-xs text-taupe">
                Size: {item.size} • Colour: {item.color} • Qty: {item.quantity}
              </p>
            </div>
            <p className="text-sm font-medium">{formatLKR(item.lineTotal)}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs">
        <div className="bg-cream p-6 border border-beige space-y-2">
          <h2 className="uppercase tracking-[0.2em] text-obsidian font-medium mb-3">
            Delivery Information
          </h2>
          <p className="font-medium">{order.customerInfo.fullName}</p>
          <p className="text-espresso">{order.shippingAddress.addressLine}</p>
          <p className="text-espresso">
            {order.shippingAddress.city}, {order.shippingAddress.postalCode}
          </p>
          <p className="text-taupe">{order.customerInfo.phone}</p>
        </div>

        <div className="bg-cream p-6 border border-beige space-y-2">
          <h2 className="uppercase tracking-[0.2em] text-obsidian font-medium mb-3">
            Payment Summary
          </h2>
          <div className="flex justify-between">
            <span className="text-espresso">Subtotal</span>
            <span>{formatLKR(order.subtotal)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between">
              <span className="text-espresso">Discount</span>
              <span>-{formatLKR(order.discountAmount)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-espresso">Delivery Fee</span>
            <span>{order.deliveryFee === 0 ? 'Complimentary' : formatLKR(order.deliveryFee)}</span>
          </div>
          <div className="flex justify-between pt-3 border-t border-sand text-sm font-medium">
            <span>Total</span>
            <span>{formatLKR(order.totalAmount)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatLKR } from '../../utils/formatters';
import api, { getImageUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function Cart() {
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  const { addToast } = useToast();
  const [settings, setSettings] = useState({ defaultDeliveryFee: 650, freeDeliveryThreshold: 25000 });

  useEffect(() => {
    api
      .get('/store/settings')
      .then((res) => {
        if (res.data.data) setSettings(res.data.data);
      })
      .catch(() => {});
  }, []);

  const deliveryFee =
    subtotal === 0 ? 0 : subtotal >= settings.freeDeliveryThreshold ? 0 : settings.defaultDeliveryFee;
  const total = subtotal + deliveryFee;

  const handleQty = async (itemId, nextQty) => {
    try {
      await updateQuantity(itemId, nextQty);
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not update quantity.', 'error');
    }
  };

  if (items.length === 0) {
    return (
      <div className="atelier-container py-28 text-center">
        <p className="text-[11px] uppercase tracking-[0.25em] text-taupe mb-2">Shopping Bag</p>
        <h1 className="font-serif text-4xl font-normal mb-4">Your Bag is Empty</h1>
        <p className="text-xs text-espresso mb-8">
          Explore our latest arrivals and timeless silhouettes.
        </p>
        <Link to="/shop" className="btn-primary">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="atelier-container py-14 sm:py-20">
      <h1 className="font-serif text-4xl font-normal mb-10 pb-6 border-b border-beige">
        Shopping Bag
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8 divide-y divide-beige">
          {items.map((item) => {
            const prod = item.product || {};
            return (
              <div key={item._id} className="py-6 flex gap-5 sm:gap-7">
                <Link
                  to={`/product/${prod.slug}`}
                  className="w-24 sm:w-28 aspect-[3/4] bg-cream flex-shrink-0 overflow-hidden"
                >
                  <img
                    src={getImageUrl(prod.images?.[0]?.url)}
                    alt={prod.name}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between gap-4">
                    <div>
                      <Link
                        to={`/product/${prod.slug}`}
                        className="font-serif text-lg text-obsidian hover:text-espresso"
                      >
                        {prod.name}
                      </Link>
                      <p className="text-xs text-taupe mt-1">
                        Size: {item.size} • Colour: {item.color}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-obsidian whitespace-nowrap">
                      {formatLKR((prod.sellingPrice || 0) * item.quantity)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center border border-sand">
                      <button
                        type="button"
                        onClick={() => handleQty(item._id, item.quantity - 1)}
                        className="p-2 hover:bg-cream"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 text-xs">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => handleQty(item._id, item.quantity + 1)}
                        className="p-2 hover:bg-cream"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item._id)}
                      className="inline-flex items-center gap-1.5 text-xs text-taupe hover:text-obsidian"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="bg-cream p-8 border border-beige">
            <h2 className="font-serif text-2xl font-normal mb-6">Order Summary</h2>
            <div className="space-y-3 text-xs border-b border-sand pb-5">
              <div className="flex justify-between">
                <span className="text-espresso">Subtotal</span>
                <span className="font-medium">{formatLKR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-espresso">Delivery</span>
                <span>{deliveryFee === 0 ? 'Complimentary' : formatLKR(deliveryFee)}</span>
              </div>
              {subtotal < settings.freeDeliveryThreshold && (
                <p className="text-[11px] text-taupe pt-1">
                  Add {formatLKR(settings.freeDeliveryThreshold - subtotal)} more for complimentary
                  delivery.
                </p>
              )}
            </div>
            <div className="flex justify-between py-5 text-sm font-medium">
              <span>Total</span>
              <span>{formatLKR(total)}</span>
            </div>
            <Link to="/checkout" className="btn-primary w-full">
              Proceed to Checkout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

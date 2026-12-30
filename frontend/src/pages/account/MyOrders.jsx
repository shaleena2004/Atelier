import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { formatLKR, formatDate, ORDER_STATUS_STYLES } from '../../utils/formatters';
import LoadingState from '../../components/common/LoadingState';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my-orders')
      .then((res) => setOrders(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState fullPage />;

  return (
    <div className="atelier-container py-14 sm:py-20">
      <div className="flex items-end justify-between pb-6 mb-10 border-b border-beige">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-taupe mb-2">Client History</p>
          <h1 className="font-serif text-4xl font-normal">My Orders</h1>
        </div>
        <Link to="/account" className="btn-ghost">
          Back to Account
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20 bg-cream border border-beige">
          <p className="font-serif text-2xl mb-3">No orders placed yet</p>
          <Link to="/shop" className="btn-primary mt-4">
            Explore Boutique
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order._id}
              to={`/account/orders/${order._id}`}
              className="block bg-cream border border-beige p-6 hover:border-obsidian transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] font-medium text-obsidian">
                    {order.orderNumber}
                  </p>
                  <p className="text-xs text-taupe mt-1">
                    Placed on {formatDate(order.createdAt)} • {order.items.length} item(s)
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={`px-3 py-1 text-[10px] uppercase tracking-[0.18em] ${
                      ORDER_STATUS_STYLES[order.status] || ''
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="text-sm font-medium">{formatLKR(order.totalAmount)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

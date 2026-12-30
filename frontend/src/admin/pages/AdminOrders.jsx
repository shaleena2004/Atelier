import { useEffect, useState, useCallback } from 'react';
import { Download, Eye, X } from 'lucide-react';
import api from '../../services/api';
import { formatLKR, formatDate, ORDER_STATUS_STYLES } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';
import LoadingState from '../../components/common/LoadingState';

const STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const { addToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(
        `/admin/orders?status=${statusFilter}&search=${encodeURIComponent(search)}&limit=50`
      );
      setOrders(res.data.data || []);
    } catch {
      addToast('Failed to load orders.', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, addToast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      const res = await api.patch(`/admin/orders/${orderId}/status`, { status: nextStatus });
      addToast(`Order updated to ${nextStatus}.`);
      setSelectedOrder(res.data.data);
      loadOrders();
    } catch (err) {
      addToast(err.response?.data?.message || 'Status update failed.', 'error');
    }
  };

  const handleExportCsv = async () => {
    try {
      const res = await api.get('/admin/orders/export/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'atelier-orders.csv';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast('Could not export CSV.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-normal">Order Management</h1>
        <button type="button" onClick={handleExportCsv} className="btn-secondary flex items-center gap-2 py-2.5 px-5">
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order # or customer..."
          className="atelier-input bg-white max-w-xs py-2.5 text-xs"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="atelier-input bg-white w-48 py-2.5 text-xs"
        >
          <option value="ALL">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingState />
      ) : (
        <div className="bg-white border border-beige overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-beige text-taupe uppercase tracking-wider bg-cream/50">
                <th className="p-4">Order #</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Date</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {orders.map((o) => (
                <tr key={o._id} className="hover:bg-cream/20">
                  <td className="p-4 font-medium">{o.orderNumber}</td>
                  <td className="p-4">
                    <p className="text-obsidian">{o.customerInfo.fullName}</p>
                    <p className="text-taupe">{o.customerInfo.email}</p>
                  </td>
                  <td className="p-4 text-taupe">{formatDate(o.createdAt)}</td>
                  <td className="p-4 font-medium">{formatLKR(o.totalAmount)}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 text-[10px] uppercase ${ORDER_STATUS_STYLES[o.status] || ''}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(o)}
                      className="inline-flex items-center gap-1 text-espresso hover:text-obsidian"
                    >
                      <Eye className="w-3.5 h-3.5" /> Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Detail Drawer/Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-obsidian/50 flex items-center justify-center p-4">
          <div className="bg-white max-w-2xl w-full p-8 border border-beige max-h-[90vh] overflow-y-auto relative space-y-6">
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="absolute top-6 right-6 text-taupe hover:text-obsidian"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <p className="text-[11px] uppercase tracking-widest text-taupe">Order Inspection</p>
              <h2 className="font-serif text-2xl">{selectedOrder.orderNumber}</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-cream p-4 border border-beige">
              <div>
                <p className="text-taupe uppercase tracking-wider mb-1">Client</p>
                <p className="font-medium">{selectedOrder.customerInfo.fullName}</p>
                <p>{selectedOrder.customerInfo.email}</p>
                <p>{selectedOrder.customerInfo.phone}</p>
              </div>
              <div>
                <p className="text-taupe uppercase tracking-wider mb-1">Delivery</p>
                <p>{selectedOrder.shippingAddress.addressLine}</p>
                <p>
                  {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.postalCode}
                </p>
                <p className="text-taupe mt-1">Payment: {selectedOrder.paymentMethod}</p>
              </div>
            </div>

            <div className="divide-y divide-beige border-y border-beige text-xs">
              {selectedOrder.items.map((item, idx) => (
                <div key={idx} className="py-3 flex justify-between">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-taupe">
                      {item.size} / {item.color} × {item.quantity}
                    </p>
                  </div>
                  <p className="font-medium">{formatLKR(item.lineTotal)}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="text-sm font-medium">
                Total: {formatLKR(selectedOrder.totalAmount)}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-taupe">Update Status:</span>
                <select
                  value={selectedOrder.status}
                  onChange={(e) => handleStatusChange(selectedOrder._id, e.target.value)}
                  className="atelier-input py-2 text-xs w-40"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s} disabled={selectedOrder.status === 'Cancelled' && s !== 'Cancelled'}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

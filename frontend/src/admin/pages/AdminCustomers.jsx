import { useEffect, useState, useCallback } from 'react';
import { X } from 'lucide-react';
import api from '../../services/api';
import { formatDate, formatLKR } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';
import LoadingState from '../../components/common/LoadingState';

export default function AdminCustomers() {
  const { addToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/customers?search=${encodeURIComponent(search)}`);
      setCustomers(res.data.data || []);
    } catch {
      addToast('Failed to load customers.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, addToast]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const openCustomer = async (id) => {
    try {
      const res = await api.get(`/admin/customers/${id}`);
      setSelected(res.data.data);
    } catch {
      addToast('Could not load customer profile.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-normal">Customer Directory</h1>

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email..."
        className="atelier-input bg-white max-w-sm py-2.5 text-xs"
      />

      {loading ? (
        <LoadingState />
      ) : (
        <div className="bg-white border border-beige overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-beige text-taupe uppercase tracking-wider bg-cream/50">
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Joined</th>
                <th className="p-4 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {customers.map((c) => (
                <tr key={c._id} className="hover:bg-cream/20">
                  <td className="p-4 font-medium">{c.name}</td>
                  <td className="p-4">{c.email}</td>
                  <td className="p-4 text-taupe">{c.phone || '—'}</td>
                  <td className="p-4 text-taupe">{formatDate(c.createdAt)}</td>
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => openCustomer(c._id)}
                      className="text-espresso hover:underline"
                    >
                      View History
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-50 bg-obsidian/50 flex items-center justify-center p-4">
          <div className="bg-white max-w-xl w-full p-8 border border-beige relative max-h-[85vh] overflow-y-auto space-y-5">
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="absolute top-6 right-6 text-taupe hover:text-obsidian"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="font-serif text-2xl">{selected.customer.name}</h2>
            <p className="text-xs text-taupe">{selected.customer.email}</p>

            <h3 className="text-xs uppercase tracking-widest pt-4 border-t border-beige">
              Order History ({selected.orders.length})
            </h3>
            {selected.orders.length === 0 ? (
              <p className="text-xs text-taupe">No orders placed yet.</p>
            ) : (
              <div className="divide-y divide-beige text-xs">
                {selected.orders.map((o) => (
                  <div key={o._id} className="py-3 flex justify-between">
                    <div>
                      <p className="font-medium">{o.orderNumber}</p>
                      <p className="text-taupe">
                        {formatDate(o.createdAt)} • {o.status}
                      </p>
                    </div>
                    <span className="font-medium">{formatLKR(o.totalAmount)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

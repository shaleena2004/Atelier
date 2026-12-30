import { useEffect, useState, useCallback } from 'react';
import { Trash2 } from 'lucide-react';
import api from '../../services/api';
import { formatLKR } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

export default function AdminCoupons() {
  const { addToast } = useToast();
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    minOrderAmount: 0,
  });

  const loadCoupons = useCallback(async () => {
    try {
      const res = await api.get('/admin/coupons');
      setCoupons(res.data.data || []);
    } catch {
      addToast('Could not load coupons.', 'error');
    }
  }, [addToast]);

  useEffect(() => {
    loadCoupons();
  }, [loadCoupons]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/coupons', {
        ...form,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount),
      });
      setForm({ code: '', description: '', discountType: 'PERCENTAGE', discountValue: 10, minOrderAmount: 0 });
      addToast('Coupon created.');
      loadCoupons();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not create coupon.', 'error');
    }
  };

  const handleToggle = async (c) => {
    await api.put(`/admin/coupons/${c._id}`, { isActive: !c.isActive });
    loadCoupons();
  };

  const handleDelete = async (id) => {
    await api.delete(`/admin/coupons/${id}`);
    addToast('Coupon deleted.');
    loadCoupons();
  };

  return (
    <div className="space-y-8">
      <h1 className="font-serif text-3xl font-normal">Discounts & Privilege Codes</h1>

      <form onSubmit={handleCreate} className="bg-white border border-beige p-6 grid grid-cols-1 sm:grid-cols-5 gap-4 items-end">
        <div>
          <label className="atelier-label">Code</label>
          <input
            type="text"
            required
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            placeholder="ATELIER15"
            className="atelier-input py-2 text-xs"
          />
        </div>
        <div>
          <label className="atelier-label">Type</label>
          <select
            value={form.discountType}
            onChange={(e) => setForm({ ...form, discountType: e.target.value })}
            className="atelier-input py-2 text-xs"
          >
            <option value="PERCENTAGE">Percentage (%)</option>
            <option value="FIXED">Fixed (LKR)</option>
          </select>
        </div>
        <div>
          <label className="atelier-label">Value</label>
          <input
            type="number"
            required
            min={1}
            value={form.discountValue}
            onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
            className="atelier-input py-2 text-xs"
          />
        </div>
        <div>
          <label className="atelier-label">Min Order (LKR)</label>
          <input
            type="number"
            min={0}
            value={form.minOrderAmount}
            onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
            className="atelier-input py-2 text-xs"
          />
        </div>
        <button type="submit" className="btn-primary py-2.5">
          Create Code
        </button>
      </form>

      <div className="bg-white border border-beige overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="border-b border-beige text-taupe uppercase tracking-wider bg-cream/50">
              <th className="p-4">Code</th>
              <th className="p-4">Discount</th>
              <th className="p-4">Min Order</th>
              <th className="p-4">Used</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige">
            {coupons.map((c) => (
              <tr key={c._id}>
                <td className="p-4 font-medium">{c.code}</td>
                <td className="p-4">
                  {c.discountType === 'PERCENTAGE' ? `${c.discountValue}%` : formatLKR(c.discountValue)}
                </td>
                <td className="p-4">{formatLKR(c.minOrderAmount)}</td>
                <td className="p-4">{c.usedCount}</td>
                <td className="p-4">
                  <button
                    type="button"
                    onClick={() => handleToggle(c)}
                    className={`px-2.5 py-0.5 text-[10px] uppercase ${
                      c.isActive ? 'bg-obsidian text-ivory' : 'bg-beige text-taupe'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Paused'}
                  </button>
                </td>
                <td className="p-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(c._id)}
                    className="text-red-700 hover:text-red-900"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

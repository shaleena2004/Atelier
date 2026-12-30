import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { CalendarRange, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { formatLKR, formatDate, ORDER_STATUS_STYLES } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';
import LoadingState from '../../components/common/LoadingState';

export default function AdminDashboard() {
  const { addToast } = useToast();
  const [data, setData] = useState(null);
  const [seasons, setSeasons] = useState([]);
  const [selectedSeasonId, setSelectedSeasonId] = useState('');
  const [switchingSeason, setSwitchingSeason] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const [dashRes, colRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/collections?all=true'),
      ]);
      setData(dashRes.data.data);
      const list = colRes.data.data || [];
      setSeasons(list);
      const active = list.find((s) => s.status === 'ACTIVE');
      if (active) setSelectedSeasonId(active._id);
    } catch {
      addToast('Failed to load dashboard.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const activeSeason = seasons.find((s) => s.status === 'ACTIVE');

  const handleSwitchSeason = async () => {
    if (!selectedSeasonId || selectedSeasonId === activeSeason?._id) return;
    const target = seasons.find((s) => s._id === selectedSeasonId);
    if (
      !window.confirm(
        `Switch Active Season to "${target?.name}"? The storefront homepage and featured collection will update immediately.`
      )
    ) {
      return;
    }

    setSwitchingSeason(true);
    try {
      const res = await api.patch(`/admin/collections/${selectedSeasonId}/activate`);
      addToast(res.data.message || 'Active season updated.');
      loadDashboard();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not switch season.', 'error');
    } finally {
      setSwitchingSeason(false);
    }
  };

  if (loading) return <LoadingState label="Loading Dashboard..." />;
  if (!data) return <p className="text-sm text-red-700">Failed to load dashboard metrics.</p>;

  const { stats, lowStockProducts, recentOrders, bestSellingProducts, salesChart } = data;

  const statCards = [
    { label: 'Total Sales', value: formatLKR(stats.totalRevenue) },
    { label: 'Total Orders', value: stats.totalOrders },
    { label: 'Pending Orders', value: stats.pendingOrders },
    { label: 'Total Customers', value: stats.totalCustomers },
    { label: 'Low Stock Items', value: lowStockProducts.length },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-normal">Dashboard Overview</h1>
        <Link to="/admin/products/new" className="btn-primary">
          + Add Product
        </Link>
      </div>

      {/* Active Season Switcher Bar */}
      <div className="bg-white border border-beige p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <CalendarRange className="w-5 h-5 text-espresso mt-0.5" />
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-taupe">
              Active Storefront Season
            </p>
            <p className="font-serif text-2xl text-obsidian flex items-center gap-2">
              {activeSeason ? activeSeason.name : 'No Active Season'}
              {activeSeason && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedSeasonId}
            onChange={(e) => setSelectedSeasonId(e.target.value)}
            className="atelier-input bg-ivory py-2.5 text-xs min-w-[220px]"
          >
            {seasons.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.status})
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={switchingSeason || !selectedSeasonId || selectedSeasonId === activeSeason?._id}
            onClick={handleSwitchSeason}
            className="btn-primary py-2.5 px-6"
          >
            {switchingSeason ? 'Switching...' : 'Switch Active Season'}
          </button>
          <Link to="/admin/seasons" className="btn-secondary py-2.5 px-4">
            Manage Seasons
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="bg-white border border-beige p-5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-taupe mb-2">{card.label}</p>
            <p className="font-serif text-2xl text-obsidian">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Sales Overview & Best Sellers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white border border-beige p-6">
          <h2 className="font-serif text-xl mb-6">Sales Overview (LKR)</h2>
          {salesChart.length === 0 ? (
            <p className="text-xs text-taupe py-16 text-center">No order revenue recorded yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={salesChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EAE2D6" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9C8D7E' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#9C8D7E' }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#4A3728"
                    fill="#EAE2D6"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white border border-beige p-6">
          <h2 className="font-serif text-xl mb-5">Best-Selling Products</h2>
          {bestSellingProducts.length === 0 ? (
            <p className="text-xs text-taupe">No sales data yet.</p>
          ) : (
            <div className="space-y-4">
              {bestSellingProducts.map((p) => (
                <div key={p._id} className="flex items-center justify-between text-xs border-b border-beige pb-3">
                  <div>
                    <p className="font-medium text-obsidian">{p.name}</p>
                    <p className="text-taupe">{p.soldCount} sold</p>
                  </div>
                  <span className="font-medium">{formatLKR(p.sellingPrice)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-beige p-6 overflow-x-auto">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-xl">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs uppercase tracking-wider text-espresso hover:underline">
              View All
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-xs text-taupe">No orders placed yet.</p>
          ) : (
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-beige text-taupe uppercase tracking-wider">
                  <th className="py-2.5">Order</th>
                  <th className="py-2.5">Customer</th>
                  <th className="py-2.5">Date</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                {recentOrders.map((o) => (
                  <tr key={o._id}>
                    <td className="py-3 font-medium">{o.orderNumber}</td>
                    <td className="py-3">{o.customerInfo.fullName}</td>
                    <td className="py-3 text-taupe">{formatDate(o.createdAt)}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 text-[10px] uppercase ${ORDER_STATUS_STYLES[o.status] || ''}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="py-3 text-right font-medium">{formatLKR(o.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-beige p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-serif text-xl">Low-Stock Products</h2>
            <Link to="/admin/inventory" className="text-xs uppercase tracking-wider text-espresso hover:underline">
              Manage Stock
            </Link>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="text-xs text-taupe">All products are well stocked.</p>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((p) => (
                <div key={p._id} className="flex items-center justify-between text-xs border-b border-beige pb-2.5">
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-taupe">{p.sku || 'No SKU'}</p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 text-[11px] font-medium ${
                      p.totalStock <= 0 ? 'bg-red-100 text-red-800' : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {p.totalStock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

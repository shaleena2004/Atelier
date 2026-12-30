import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import api from '../../services/api';
import { formatLKR } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';
import LoadingState from '../../components/common/LoadingState';

export default function AdminReports() {
  const { addToast } = useToast();
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/reports')
      .then((res) => setReports(res.data.data))
      .catch(() => addToast('Failed to load reports.', 'error'))
      .finally(() => setLoading(false));
  }, [addToast]);

  const handleExportCsv = async () => {
    try {
      const res = await api.get('/admin/orders/export/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'atelier-orders-report.csv';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast('Could not export CSV.', 'error');
    }
  };

  if (loading) return <LoadingState />;
  if (!reports) return null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-normal">Sales & Order Reports</h1>
        <button
          type="button"
          onClick={handleExportCsv}
          className="btn-secondary flex items-center gap-2 py-2.5 px-5"
        >
          <Download className="w-3.5 h-3.5" /> Export Orders CSV
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-beige p-6">
          <h2 className="font-serif text-xl mb-4">Orders by Status</h2>
          {reports.ordersByStatus.length === 0 ? (
            <p className="text-xs text-taupe">No order data yet.</p>
          ) : (
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-beige text-taupe uppercase">
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5">Orders</th>
                  <th className="py-2.5 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                {reports.ordersByStatus.map((row) => (
                  <tr key={row._id}>
                    <td className="py-3 font-medium">{row._id}</td>
                    <td className="py-3">{row.count}</td>
                    <td className="py-3 text-right">{formatLKR(row.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-white border border-beige p-6">
          <h2 className="font-serif text-xl mb-4">Monthly Revenue</h2>
          {reports.monthlyRevenue.length === 0 ? (
            <p className="text-xs text-taupe">No monthly revenue recorded yet.</p>
          ) : (
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-beige text-taupe uppercase">
                  <th className="py-2.5">Month</th>
                  <th className="py-2.5">Orders</th>
                  <th className="py-2.5 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                {reports.monthlyRevenue.map((row) => (
                  <tr key={row._id}>
                    <td className="py-3 font-medium">{row._id}</td>
                    <td className="py-3">{row.orders}</td>
                    <td className="py-3 text-right">{formatLKR(row.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="bg-white border border-beige p-6">
        <h2 className="font-serif text-xl mb-4">Top Performing Products</h2>
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="border-b border-beige text-taupe uppercase">
              <th className="py-2.5">Product</th>
              <th className="py-2.5">SKU</th>
              <th className="py-2.5">Price</th>
              <th className="py-2.5">Units Sold</th>
              <th className="py-2.5 text-right">Remaining Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige">
            {reports.topProducts.map((p) => (
              <tr key={p._id}>
                <td className="py-3 font-medium">{p.name}</td>
                <td className="py-3 text-taupe">{p.sku || '—'}</td>
                <td className="py-3">{formatLKR(p.sellingPrice)}</td>
                <td className="py-3">{p.soldCount}</td>
                <td className="py-3 text-right">{p.totalStock}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

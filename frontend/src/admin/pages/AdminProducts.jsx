import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import api, { getImageUrl } from '../../services/api';
import { formatLKR } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';
import LoadingState from '../../components/common/LoadingState';

export default function AdminProducts() {
  const { addToast } = useToast();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/products?search=${encodeURIComponent(search)}&limit=50`);
      setProducts(res.data.data || []);
    } catch {
      addToast('Failed to load products.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, addToast]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleTogglePublish = async (product) => {
    try {
      await api.put(`/admin/products/${product._id}`, {
        isPublished: !product.isPublished,
      });
      addToast(`Product ${product.isPublished ? 'unpublished' : 'published'}.`);
      loadProducts();
    } catch {
      addToast('Could not update status.', 'error');
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/products/${product._id}`);
      addToast('Product deleted.');
      loadProducts();
    } catch {
      addToast('Could not delete product.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-normal">Product Management</h1>
        <Link to="/admin/products/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Product
        </Link>
      </div>

      <div className="bg-white border border-beige p-4 flex items-center gap-3 max-w-md">
        <Search className="w-4 h-4 text-taupe" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or SKU..."
          className="flex-1 text-xs focus:outline-none"
        />
      </div>

      {loading ? (
        <LoadingState />
      ) : (
        <div className="bg-white border border-beige overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-beige text-taupe uppercase tracking-wider bg-cream/50">
                <th className="p-4">Piece</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-cream/20">
                  <td className="p-4 flex items-center gap-3">
                    <img
                      src={getImageUrl(p.images?.[0]?.url)}
                      alt={p.name}
                      className="w-10 h-12 object-cover bg-cream"
                    />
                    <div>
                      <p className="font-medium text-obsidian">{p.name}</p>
                      <p className="text-taupe">{p.category?.name || 'Uncategorized'}</p>
                    </div>
                  </td>
                  <td className="p-4 text-taupe">{p.sku || '—'}</td>
                  <td className="p-4 font-medium">{formatLKR(p.sellingPrice)}</td>
                  <td className="p-4">{p.totalStock}</td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(p)}
                      className={`px-2.5 py-1 text-[10px] uppercase tracking-wider ${
                        p.isPublished ? 'bg-obsidian text-ivory' : 'bg-beige text-taupe'
                      }`}
                    >
                      {p.isPublished ? 'Published' : 'Draft'}
                    </button>
                  </td>
                  <td className="p-4 text-right space-x-3">
                    <Link
                      to={`/admin/products/${p._id}/edit`}
                      className="inline-flex items-center text-espresso hover:text-obsidian"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(p)}
                      className="inline-flex items-center text-red-700 hover:text-red-900"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

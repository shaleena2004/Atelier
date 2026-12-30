import { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingState from '../../components/common/LoadingState';

export default function AdminInventory() {
  const { addToast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/inventory');
      setProducts(res.data.data || []);
    } catch {
      addToast('Failed to load inventory.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const handleSaveStock = async (product) => {
    try {
      await api.put(`/admin/inventory/${product._id}`, {
        variants: product.variants,
        totalStock: product.totalStock,
      });
      addToast(`Stock updated for ${product.name}.`);
      loadInventory();
    } catch {
      addToast('Could not update stock.', 'error');
    }
  };

  if (loading) return <LoadingState />;

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-normal">Inventory Management</h1>

      <div className="space-y-4">
        {products.map((p, pIdx) => (
          <div key={p._id} className="bg-white border border-beige p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-xl">{p.name}</h2>
                <p className="text-xs text-taupe">
                  SKU: {p.sku || '—'} • Total Available: <strong>{p.totalStock}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleSaveStock(p)}
                className="btn-secondary py-2 px-5 text-[11px]"
              >
                Save Stock
              </button>
            </div>

            {p.variants?.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                {p.variants.map((v, vIdx) => (
                  <div key={v._id || vIdx} className="border border-beige p-3 text-xs">
                    <p className="font-medium mb-1">
                      {v.size} / {v.color}
                    </p>
                    <input
                      type="number"
                      min={0}
                      value={v.stock}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setProducts((prev) =>
                          prev.map((item, i) =>
                            i === pIdx
                              ? {
                                  ...item,
                                  variants: item.variants.map((vr, j) =>
                                    j === vIdx ? { ...vr, stock: val } : vr
                                  ),
                                }
                              : item
                          )
                        );
                      }}
                      className="w-full border border-sand px-2 py-1"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-3 text-xs">
                <span>Total Stock:</span>
                <input
                  type="number"
                  min={0}
                  value={p.totalStock}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setProducts((prev) =>
                      prev.map((item, i) => (i === pIdx ? { ...item, totalStock: val } : item))
                    );
                  }}
                  className="border border-sand px-3 py-1.5 w-28"
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

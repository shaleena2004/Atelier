import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Upload, X, Plus } from 'lucide-react';
import api, { getImageUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingState from '../../components/common/LoadingState';

export default function AdminProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    sku: '',
    description: '',
    fabricAndCare: 'Dry clean only. Handle with care.',
    sellingPrice: '',
    originalPrice: '',
    category: '',
    collectionRef: '',
    sizes: ['XS', 'S', 'M', 'L'],
    colors: [{ name: 'Ivory', hex: '#FAF7F2' }],
    images: [],
    variants: [],
    totalStock: 10,
    isNewArrival: false,
    isFeatured: false,
    isPublished: true,
  });

  const [newColor, setNewColor] = useState({ name: '', hex: '#161412' });
  const [imageUrlInput, setImageUrlInput] = useState('');

  useEffect(() => {
    Promise.all([api.get('/categories?all=true'), api.get('/collections?all=true')])
      .then(([catRes, colRes]) => {
        setCategories(catRes.data.data || []);
        setCollections(colRes.data.data || []);
      })
      .catch(() => {});

    if (isEdit) {
      api
        .get(`/admin/products/${id}`)
        .then((res) => {
          const p = res.data.data;
          setForm({
            name: p.name || '',
            sku: p.sku || '',
            description: p.description || '',
            fabricAndCare: p.fabricAndCare || '',
            sellingPrice: p.sellingPrice ?? '',
            originalPrice: p.originalPrice ?? '',
            category: p.category?._id || p.category || '',
            collectionRef: p.collectionRef?._id || p.collectionRef || '',
            sizes: p.sizes?.length ? p.sizes : ['XS', 'S', 'M', 'L'],
            colors: p.colors?.length ? p.colors : [{ name: 'Ivory', hex: '#FAF7F2' }],
            images: p.images || [],
            variants: p.variants || [],
            totalStock: p.totalStock ?? 0,
            isNewArrival: Boolean(p.isNewArrival),
            isFeatured: Boolean(p.isFeatured),
            isPublished: Boolean(p.isPublished),
          });
        })
        .catch(() => addToast('Could not load product.', 'error'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit, addToast]);

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const fd = new FormData();
    files.forEach((f) => fd.append('images', f));

    setUploading(true);
    try {
      const res = await api.post('/admin/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, ...(res.data.data || [])],
      }));
      addToast('Images uploaded.');
    } catch (err) {
      addToast(err.response?.data?.message || 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, { url: imageUrlInput.trim(), alt: prev.name }],
    }));
    setImageUrlInput('');
  };

  const generateVariantsMatrix = () => {
    const matrix = [];
    for (const sz of form.sizes) {
      for (const col of form.colors) {
        const existing = form.variants.find((v) => v.size === sz && v.color === col.name);
        matrix.push({
          size: sz,
          color: col.name,
          stock: existing ? existing.stock : 5,
          sku: existing?.sku || `${form.sku || 'ATL'}-${sz}-${col.name.slice(0, 3).toUpperCase()}`,
        });
      }
    }
    setForm((prev) => ({ ...prev, variants: matrix }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        sellingPrice: Number(form.sellingPrice),
        originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
        totalStock: Number(form.totalStock || 0),
        category: form.category || null,
        collectionRef: form.collectionRef || null,
      };

      if (isEdit) {
        await api.put(`/admin/products/${id}`, payload);
        addToast('Product updated.');
      } else {
        await api.post('/admin/products', payload);
        addToast('Product created.');
      }
      navigate('/admin/products');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not save product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState />;

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="font-serif text-3xl font-normal">
        {isEdit ? 'Edit Product' : 'Create New Product'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-8 bg-white border border-beige p-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="sm:col-span-2">
            <label className="atelier-label">Product Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="atelier-input"
            />
          </div>

          <div>
            <label className="atelier-label">SKU</label>
            <input
              type="text"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              placeholder="e.g. ATL-DR-001"
              className="atelier-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="atelier-label">Selling Price (LKR)</label>
              <input
                type="number"
                required
                min={0}
                value={form.sellingPrice}
                onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })}
                className="atelier-input"
              />
            </div>
            <div>
              <label className="atelier-label">Original Price (Optional)</label>
              <input
                type="number"
                min={0}
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                className="atelier-input"
              />
            </div>
          </div>

          <div>
            <label className="atelier-label">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="atelier-input"
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="atelier-label">Collection</label>
            <select
              value={form.collectionRef}
              onChange={(e) => setForm({ ...form, collectionRef: e.target.value })}
              className="atelier-input"
            >
              <option value="">Select Collection</option>
              {collections.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="atelier-label">Description</label>
            <textarea
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="atelier-input"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="atelier-label">Fabric & Care Instructions</label>
            <textarea
              rows={2}
              value={form.fabricAndCare}
              onChange={(e) => setForm({ ...form, fabricAndCare: e.target.value })}
              className="atelier-input"
            />
          </div>
        </div>

        {/* Images */}
        <div className="border-t border-beige pt-6 space-y-4">
          <label className="atelier-label">Product Photographs</label>
          <div className="flex flex-wrap items-center gap-3">
            <label className="btn-secondary cursor-pointer flex items-center gap-2 py-2.5 px-5">
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'Uploading...' : 'Upload Files'}
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <div className="flex flex-1 min-w-[240px] gap-2">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Or paste image URL (https://...)"
                className="atelier-input py-2 text-xs flex-1"
              />
              <button type="button" onClick={handleAddImageUrl} className="btn-secondary py-2 px-4">
                Add URL
              </button>
            </div>
          </div>

          {form.images.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 pt-2">
              {form.images.map((img, i) => (
                <div key={i} className="relative aspect-[3/4] bg-cream border border-beige group">
                  <img src={getImageUrl(img.url)} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        images: prev.images.filter((_, idx) => idx !== i),
                      }))
                    }
                    className="absolute top-1 right-1 bg-obsidian text-ivory p-1"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sizes & Colours */}
        <div className="border-t border-beige pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="atelier-label">Available Sizes</label>
            <div className="flex flex-wrap gap-2">
              {['XS', 'S', 'M', 'L', 'XL'].map((sz) => {
                const active = form.sizes.includes(sz);
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        sizes: active ? prev.sizes.filter((s) => s !== sz) : [...prev.sizes, sz],
                      }))
                    }
                    className={`px-3.5 py-2 text-xs border ${
                      active ? 'bg-obsidian text-ivory border-obsidian' : 'border-sand'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="atelier-label">Colours</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {form.colors.map((c, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-2 border border-sand px-2.5 py-1 text-xs"
                >
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: c.hex }} />
                  {c.name}
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        colors: prev.colors.filter((_, i) => i !== idx),
                      }))
                    }
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Colour name"
                value={newColor.name}
                onChange={(e) => setNewColor({ ...newColor, name: e.target.value })}
                className="atelier-input py-2 text-xs flex-1"
              />
              <input
                type="color"
                value={newColor.hex}
                onChange={(e) => setNewColor({ ...newColor, hex: e.target.value })}
                className="w-10 h-9 border border-sand p-0.5 cursor-pointer"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newColor.name.trim()) return;
                  setForm((prev) => ({ ...prev, colors: [...prev.colors, newColor] }));
                  setNewColor({ name: '', hex: '#161412' });
                }}
                className="btn-secondary py-2 px-3"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Variant Inventory Matrix */}
        <div className="border-t border-beige pt-6 space-y-4">
          <div className="flex items-center justify-between">
            <label className="atelier-label mb-0">Size & Colour Inventory</label>
            <button
              type="button"
              onClick={generateVariantsMatrix}
              className="btn-secondary py-2 px-4 text-[11px]"
            >
              Generate / Sync Variants
            </button>
          </div>

          {form.variants.length === 0 ? (
            <div>
              <label className="atelier-label">Default Total Stock (if no variants)</label>
              <input
                type="number"
                min={0}
                value={form.totalStock}
                onChange={(e) => setForm({ ...form, totalStock: e.target.value })}
                className="atelier-input max-w-xs"
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {form.variants.map((v, idx) => (
                <div key={`${v.size}-${v.color}`} className="border border-beige p-3 text-xs space-y-2">
                  <div className="flex justify-between font-medium">
                    <span>
                      {v.size} / {v.color}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-taupe">Stock:</span>
                    <input
                      type="number"
                      min={0}
                      value={v.stock}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setForm((prev) => ({
                          ...prev,
                          variants: prev.variants.map((item, i) =>
                            i === idx ? { ...item, stock: val } : item
                          ),
                        }));
                      }}
                      className="border border-sand px-2 py-1 w-20"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Flags */}
        <div className="border-t border-beige pt-6 flex flex-wrap gap-6 text-xs">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            Published on Storefront
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isNewArrival}
              onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
            />
            Mark as New Arrival
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
            />
            Mark as Featured
          </label>
        </div>

        <div className="flex gap-4 pt-4">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
          <button type="button" onClick={() => navigate('/admin/products')} className="btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

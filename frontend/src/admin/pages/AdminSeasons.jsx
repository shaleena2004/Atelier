import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Upload, Eye, CheckCircle2, Trash2, X } from 'lucide-react';
import api, { getImageUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingState from '../../components/common/LoadingState';

const emptyForm = {
  name: '',
  season: '',
  subtitle: '',
  description: '',
  coverImage: '',
  heroBannerImage: '',
  heroHeading: '',
  heroSubheading: '',
  heroCtaText: 'Shop Now',
  status: 'UPCOMING',
  isPublished: true,
};

export default function AdminSeasons() {
  const { addToast } = useToast();
  const [seasons, setSeasons] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [assignModalSeason, setAssignModalSeason] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [colRes, prodRes] = await Promise.all([
        api.get('/collections?all=true'),
        api.get('/admin/products?limit=100'),
      ]);
      setSeasons(colRes.data.data || []);
      setAllProducts(prodRes.data.data || []);
    } catch {
      addToast('Failed to load seasons.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleImageUpload = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('images', file);
    try {
      const res = await api.post('/admin/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const url = res.data.data?.[0]?.url;
      if (url) {
        setForm((prev) => ({ ...prev, [field]: url }));
        addToast('Image uploaded.');
      }
    } catch {
      addToast('Image upload failed.', 'error');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/admin/collections/${editingId}`, form);
        addToast('Season updated.');
      } else {
        await api.post('/admin/collections', form);
        addToast('Season created.');
      }
      setEditingId(null);
      setForm(emptyForm);
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not save season.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleActivate = async (season) => {
    if (
      !window.confirm(
        `Set "${season.name}" as the Active Season? The homepage banner and featured collection will switch immediately.`
      )
    ) {
      return;
    }
    try {
      const res = await api.patch(`/admin/collections/${season._id}/activate`);
      addToast(res.data.message);
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Activation failed.', 'error');
    }
  };

  const handleStatusChange = async (season, nextStatus) => {
    if (nextStatus === 'ACTIVE') return handleActivate(season);
    try {
      await api.put(`/admin/collections/${season._id}`, { status: nextStatus });
      addToast(`Season marked as ${nextStatus}.`);
      loadData();
    } catch {
      addToast('Could not update season status.', 'error');
    }
  };

  const handleDelete = async (season) => {
    if (
      !window.confirm(
        `Delete season "${season.name}"? Products in this season will NOT be deleted.`
      )
    ) {
      return;
    }
    await api.delete(`/admin/collections/${season._id}`);
    addToast('Season deleted.');
    loadData();
  };

  const handleToggleProductInSeason = async (seasonId, product) => {
    const isInSeason = (product.collectionRef?._id || product.collectionRef) === seasonId;
    try {
      if (isInSeason) {
        await api.delete(`/admin/collections/${seasonId}/products/${product._id}`);
        addToast(`Removed "${product.name}" from season.`);
      } else {
        await api.post(`/admin/collections/${seasonId}/products`, { productIds: [product._id] });
        addToast(`Added "${product.name}" to season.`);
      }
      loadData();
    } catch {
      addToast('Could not update season products.', 'error');
    }
  };

  if (loading) return <LoadingState />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-normal">Seasons & Collections</h1>
          <p className="text-xs text-taupe mt-1">
            Create seasonal collections, upload homepage banners, assign products, and switch the active season.
          </p>
        </div>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm(emptyForm);
            }}
            className="btn-secondary py-2"
          >
            + Create New Season
          </button>
        )}
      </div>

      {/* Create / Edit Season Form */}
      <form onSubmit={handleSave} className="bg-white border border-beige p-6 space-y-5">
        <h2 className="font-serif text-2xl">
          {editingId ? `Edit Season: ${form.name}` : 'Create New Season'}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="atelier-label">Season / Collection Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Spring / Summer 2027"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="atelier-input py-2.5 text-xs"
            />
          </div>
          <div>
            <label className="atelier-label">Season Code</label>
            <input
              type="text"
              placeholder="e.g. SS27"
              value={form.season}
              onChange={(e) => setForm({ ...form, season: e.target.value })}
              className="atelier-input py-2.5 text-xs"
            />
          </div>
          <div>
            <label className="atelier-label">Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="atelier-input py-2.5 text-xs"
            >
              <option value="ACTIVE">Active (Live on Homepage)</option>
              <option value="UPCOMING">Upcoming</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="atelier-label">Homepage Hero Heading</label>
            <input
              type="text"
              placeholder="Heading shown on homepage banner"
              value={form.heroHeading}
              onChange={(e) => setForm({ ...form, heroHeading: e.target.value })}
              className="atelier-input py-2.5 text-xs"
            />
          </div>
          <div>
            <label className="atelier-label">Homepage Hero Subheading</label>
            <input
              type="text"
              placeholder="Short seasonal tagline"
              value={form.heroSubheading}
              onChange={(e) => setForm({ ...form, heroSubheading: e.target.value })}
              className="atelier-input py-2.5 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="atelier-label">Collection Description</label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="atelier-input py-2 text-xs"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="atelier-label">Cover Image URL or Upload</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="https://..."
                value={form.coverImage}
                onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                className="atelier-input py-2 text-xs flex-1"
              />
              <label className="btn-secondary py-2 px-3 cursor-pointer flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e, 'coverImage')}
                />
              </label>
            </div>
          </div>

          <div>
            <label className="atelier-label">Homepage Hero Banner URL or Upload</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="https://..."
                value={form.heroBannerImage}
                onChange={(e) => setForm({ ...form, heroBannerImage: e.target.value })}
                className="atelier-input py-2 text-xs flex-1"
              />
              <label className="btn-secondary py-2 px-3 cursor-pointer flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleImageUpload(e, 'heroBannerImage')}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            />
            Published
          </label>
          <button type="submit" disabled={saving} className="btn-primary py-2.5 px-7">
            {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Season'}
          </button>
        </div>
      </form>

      {/* Seasons List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {seasons.map((s) => {
          const seasonProducts = allProducts.filter(
            (p) => (p.collectionRef?._id || p.collectionRef) === s._id
          );
          return (
            <div
              key={s._id}
              className={`bg-white border p-5 flex flex-col justify-between space-y-4 ${
                s.status === 'ACTIVE' ? 'border-obsidian ring-1 ring-obsidian' : 'border-beige'
              }`}
            >
              <div>
                <div className="aspect-[16/9] bg-cream mb-4 overflow-hidden relative">
                  <img
                    src={getImageUrl(s.heroBannerImage || s.coverImage)}
                    alt={s.name}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-2.5 left-2.5 px-2.5 py-1 text-[10px] uppercase tracking-wider ${
                      s.status === 'ACTIVE'
                        ? 'bg-obsidian text-ivory'
                        : s.status === 'UPCOMING'
                        ? 'bg-ivory text-obsidian'
                        : 'bg-beige text-espresso'
                    }`}
                  >
                    {s.status}
                  </span>
                </div>

                <p className="text-[10px] uppercase tracking-[0.2em] text-taupe">
                  {s.season || 'Collection'} • {seasonProducts.length} product(s)
                </p>
                <h3 className="font-serif text-2xl text-obsidian mt-1">{s.name}</h3>
                <p className="text-xs text-espresso mt-2 line-clamp-2">{s.description}</p>
              </div>

              <div className="pt-4 border-t border-beige space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  {s.status !== 'ACTIVE' && (
                    <button
                      type="button"
                      onClick={() => handleActivate(s)}
                      className="btn-primary py-2 px-3 text-[10px] flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3 h-3" /> Set Active
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setAssignModalSeason(s)}
                    className="btn-secondary py-2 px-3 text-[10px] flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Products ({seasonProducts.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(s._id);
                      setForm({
                        name: s.name || '',
                        season: s.season || '',
                        subtitle: s.subtitle || '',
                        description: s.description || '',
                        coverImage: s.coverImage || '',
                        heroBannerImage: s.heroBannerImage || '',
                        heroHeading: s.heroHeading || '',
                        heroSubheading: s.heroSubheading || '',
                        heroCtaText: s.heroCtaText || 'Shop Now',
                        status: s.status || 'UPCOMING',
                        isPublished: Boolean(s.isPublished),
                      });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="btn-secondary py-2 px-3 text-[10px]"
                  >
                    Edit
                  </button>
                  <Link
                    to={`/collections/${s.slug}?preview=true`}
                    target="_blank"
                    className="btn-secondary py-2 px-3 text-[10px] flex items-center gap-1"
                  >
                    <Eye className="w-3 h-3" /> Preview
                  </Link>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1">
                  <select
                    value={s.status}
                    onChange={(e) => handleStatusChange(s, e.target.value)}
                    className="border border-sand px-2 py-1 text-[11px]"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="UPCOMING">Upcoming</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDelete(s)}
                    className="text-red-700 hover:text-red-900 inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Assign Products Modal */}
      {assignModalSeason && (
        <div className="fixed inset-0 z-50 bg-obsidian/50 flex items-center justify-center p-4">
          <div className="bg-white max-w-2xl w-full p-6 border border-beige max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-beige">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-taupe">Season Products</p>
                <h3 className="font-serif text-2xl">{assignModalSeason.name}</h3>
              </div>
              <button type="button" onClick={() => setAssignModalSeason(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-beige my-4">
              {allProducts.map((p) => {
                const assigned =
                  (p.collectionRef?._id || p.collectionRef) === assignModalSeason._id;
                return (
                  <div key={p._id} className="py-3 flex items-center justify-between gap-4 text-xs">
                    <div className="flex items-center gap-3">
                      <img
                        src={getImageUrl(p.images?.[0]?.url)}
                        alt={p.name}
                        className="w-10 h-12 object-cover bg-cream"
                      />
                      <div>
                        <p className="font-medium text-obsidian">{p.name}</p>
                        <p className="text-taupe">{p.sku || 'No SKU'}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleProductInSeason(assignModalSeason._id, p)}
                      className={assigned ? 'btn-primary py-1.5 px-4' : 'btn-secondary py-1.5 px-4'}
                    >
                      {assigned ? 'In Season (Remove)' : 'Add to Season'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState, useCallback } from 'react';
import { Trash2, Upload } from 'lucide-react';
import api, { getImageUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AdminCategories() {
  const { addToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', description: '', image: '' });

  const loadCategories = useCallback(async () => {
    try {
      const res = await api.get('/categories?all=true');
      setCategories(res.data.data || []);
    } catch {
      addToast('Failed to load categories.', 'error');
    }
  }, [addToast]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('images', file);
    try {
      const res = await api.post('/admin/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.data?.[0]?.url) {
        setForm((prev) => ({ ...prev, image: res.data.data[0].url }));
        addToast('Category image uploaded.');
      }
    } catch {
      addToast('Upload failed.', 'error');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/categories', form);
      setForm({ name: '', description: '', image: '' });
      addToast('Category created.');
      loadCategories();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not create category.', 'error');
    }
  };

  const handleToggle = async (cat) => {
    await api.put(`/admin/categories/${cat._id}`, { isPublished: !cat.isPublished });
    loadCategories();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    await api.delete(`/admin/categories/${id}`);
    addToast('Category deleted.');
    loadCategories();
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <h1 className="font-serif text-3xl font-normal">Categories</h1>

      <form onSubmit={handleCreate} className="bg-white border border-beige p-6 space-y-4">
        <h2 className="font-serif text-xl">Add Category</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            required
            placeholder="Category Name (e.g. Dresses)"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="atelier-input py-2.5 text-xs"
          />
          <input
            type="text"
            placeholder="Short description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="atelier-input py-2.5 text-xs"
          />
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Category Image URL (https://...)"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="atelier-input py-2.5 text-xs flex-1"
          />
          <label className="btn-secondary py-2 px-4 cursor-pointer flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" /> Upload
            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </label>
        </div>
        <button type="submit" className="btn-primary py-2.5">
          Create Category
        </button>
      </form>

      <div className="bg-white border border-beige divide-y divide-beige">
        {categories.map((cat) => (
          <div key={cat._id} className="p-4 flex items-center justify-between text-xs gap-4">
            <div className="flex items-center gap-3">
              <img
                src={getImageUrl(cat.image)}
                alt={cat.name}
                className="w-10 h-12 object-cover bg-cream"
              />
              <div>
                <p className="font-medium text-obsidian">{cat.name}</p>
                <p className="text-taupe">{cat.slug}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleToggle(cat)}
                className={`px-2.5 py-0.5 text-[10px] uppercase ${
                  cat.isPublished ? 'bg-obsidian text-ivory' : 'bg-beige text-taupe'
                }`}
              >
                {cat.isPublished ? 'Published' : 'Hidden'}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(cat._id)}
                className="text-red-700 hover:text-red-900"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

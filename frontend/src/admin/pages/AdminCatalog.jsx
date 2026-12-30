import { useEffect, useState, useCallback } from 'react';
import { Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function AdminCatalog() {
  const { addToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);

  const [catForm, setCatForm] = useState({ name: '', description: '' });
  const [colForm, setColForm] = useState({
    name: '',
    subtitle: '',
    season: '',
    description: '',
    coverImage: '',
  });

  const loadData = useCallback(async () => {
    try {
      const [catRes, colRes] = await Promise.all([
        api.get('/categories?all=true'),
        api.get('/collections?all=true'),
      ]);
      setCategories(catRes.data.data || []);
      setCollections(colRes.data.data || []);
    } catch {
      addToast('Failed to load catalog.', 'error');
    }
  }, [addToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/categories', catForm);
      setCatForm({ name: '', description: '' });
      addToast('Category created.');
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not create category.', 'error');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    await api.delete(`/admin/categories/${id}`);
    addToast('Category deleted.');
    loadData();
  };

  const handleCreateCollection = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/collections', colForm);
      setColForm({ name: '', subtitle: '', season: '', description: '', coverImage: '' });
      addToast('Collection created.');
      loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not create collection.', 'error');
    }
  };

  const handleToggleCollection = async (col) => {
    await api.put(`/admin/collections/${col._id}`, { isPublished: !col.isPublished });
    addToast('Collection visibility updated.');
    loadData();
  };

  const handleDeleteCollection = async (id) => {
    if (!window.confirm('Delete this collection?')) return;
    await api.delete(`/admin/collections/${id}`);
    addToast('Collection deleted.');
    loadData();
  };

  return (
    <div className="space-y-10">
      <h1 className="font-serif text-3xl font-normal">Categories & Collections</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Categories */}
        <div className="bg-white border border-beige p-6 space-y-6">
          <h2 className="font-serif text-2xl">Categories</h2>
          <form onSubmit={handleCreateCategory} className="space-y-3 pb-6 border-b border-beige">
            <input
              type="text"
              required
              placeholder="Category Name (e.g. Tailoring)"
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className="atelier-input py-2.5 text-xs"
            />
            <input
              type="text"
              placeholder="Short description"
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              className="atelier-input py-2.5 text-xs"
            />
            <button type="submit" className="btn-primary py-2.5">
              Add Category
            </button>
          </form>

          <div className="divide-y divide-beige">
            {categories.map((cat) => (
              <div key={cat._id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <p className="font-medium text-obsidian">{cat.name}</p>
                  <p className="text-taupe">{cat.slug}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat._id)}
                  className="text-red-700 hover:text-red-900"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Collections */}
        <div className="bg-white border border-beige p-6 space-y-6">
          <h2 className="font-serif text-2xl">Collections</h2>
          <form onSubmit={handleCreateCollection} className="space-y-3 pb-6 border-b border-beige">
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Collection Name"
                value={colForm.name}
                onChange={(e) => setColForm({ ...colForm, name: e.target.value })}
                className="atelier-input py-2.5 text-xs"
              />
              <input
                type="text"
                placeholder="Season (e.g. AW26)"
                value={colForm.season}
                onChange={(e) => setColForm({ ...colForm, season: e.target.value })}
                className="atelier-input py-2.5 text-xs"
              />
            </div>
            <input
              type="text"
              placeholder="Subtitle"
              value={colForm.subtitle}
              onChange={(e) => setColForm({ ...colForm, subtitle: e.target.value })}
              className="atelier-input py-2.5 text-xs"
            />
            <input
              type="url"
              placeholder="Cover Image URL"
              value={colForm.coverImage}
              onChange={(e) => setColForm({ ...colForm, coverImage: e.target.value })}
              className="atelier-input py-2.5 text-xs"
            />
            <textarea
              rows={2}
              placeholder="Collection story / description"
              value={colForm.description}
              onChange={(e) => setColForm({ ...colForm, description: e.target.value })}
              className="atelier-input py-2 text-xs"
            />
            <button type="submit" className="btn-primary py-2.5">
              Add Collection
            </button>
          </form>

          <div className="divide-y divide-beige">
            {collections.map((col) => (
              <div key={col._id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <p className="font-medium text-obsidian">{col.name}</p>
                  <p className="text-taupe">{col.season || 'Capsule'}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleToggleCollection(col)}
                    className={`px-2 py-0.5 text-[10px] uppercase ${
                      col.isPublished ? 'bg-obsidian text-ivory' : 'bg-beige text-taupe'
                    }`}
                  >
                    {col.isPublished ? 'Published' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCollection(col._id)}
                    className="text-red-700 hover:text-red-900"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

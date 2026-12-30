import { useEffect, useState } from 'react';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';
import LoadingState from '../../components/common/LoadingState';

export default function AdminSettings() {
  const { addToast } = useToast();
  const [settings, setSettings] = useState(null);
  const [subscribers, setSubscribers] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/store/settings'), api.get('/admin/newsletter')])
      .then(([setRes, subRes]) => {
        setSettings(setRes.data.data);
        setSubscribers(subRes.data.data || []);
      })
      .catch(() => addToast('Failed to load settings.', 'error'));
  }, [addToast]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/admin/settings', {
        ...settings,
        defaultDeliveryFee: Number(settings.defaultDeliveryFee),
        freeDeliveryThreshold: Number(settings.freeDeliveryThreshold),
      });
      addToast('Store settings and homepage content updated.');
    } catch {
      addToast('Could not save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!settings) return <LoadingState />;

  return (
    <div className="space-y-10 max-w-5xl">
      <h1 className="font-serif text-3xl font-normal">Homepage Content & Store Settings</h1>

      <form onSubmit={handleSave} className="bg-white border border-beige p-8 space-y-8">
        <div>
          <h2 className="font-serif text-xl mb-4">Delivery & Contact</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="atelier-label">Default Delivery Fee (LKR)</label>
              <input
                type="number"
                value={settings.defaultDeliveryFee}
                onChange={(e) => setSettings({ ...settings, defaultDeliveryFee: e.target.value })}
                className="atelier-input"
              />
            </div>
            <div>
              <label className="atelier-label">Free Delivery Threshold (LKR)</label>
              <input
                type="number"
                value={settings.freeDeliveryThreshold}
                onChange={(e) => setSettings({ ...settings, freeDeliveryThreshold: e.target.value })}
                className="atelier-input"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="atelier-label">Announcement Bar Text</label>
              <input
                type="text"
                value={settings.announcementText}
                onChange={(e) => setSettings({ ...settings, announcementText: e.target.value })}
                className="atelier-input"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-beige pt-6">
          <h2 className="font-serif text-xl mb-4">Homepage Hero & Editorial</h2>
          <div className="grid grid-cols-1 gap-5">
            <div>
              <label className="atelier-label">Hero Headline</label>
              <input
                type="text"
                value={settings.heroTitle}
                onChange={(e) => setSettings({ ...settings, heroTitle: e.target.value })}
                className="atelier-input"
              />
            </div>
            <div>
              <label className="atelier-label">Hero Subtitle</label>
              <input
                type="text"
                value={settings.heroSubtitle}
                onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
                className="atelier-input"
              />
            </div>
            <div>
              <label className="atelier-label">Hero Image URL</label>
              <input
                type="url"
                value={settings.heroImage}
                onChange={(e) => setSettings({ ...settings, heroImage: e.target.value })}
                className="atelier-input"
              />
            </div>
            <div>
              <label className="atelier-label">Editorial Campaign Title</label>
              <input
                type="text"
                value={settings.editorialTitle}
                onChange={(e) => setSettings({ ...settings, editorialTitle: e.target.value })}
                className="atelier-input"
              />
            </div>
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>

      {/* Newsletter Subscribers */}
      <div className="bg-white border border-beige p-8">
        <h2 className="font-serif text-2xl mb-4">
          Newsletter Subscribers ({subscribers.length})
        </h2>
        {subscribers.length === 0 ? (
          <p className="text-xs text-taupe">No subscribers yet.</p>
        ) : (
          <div className="divide-y divide-beige text-xs max-h-64 overflow-y-auto">
            {subscribers.map((s) => (
              <div key={s._id} className="py-2.5 flex justify-between">
                <span>{s.email}</span>
                <span className="text-taupe">{formatDate(s.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

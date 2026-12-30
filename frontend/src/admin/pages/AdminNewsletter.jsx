import { useEffect, useState } from 'react';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import LoadingState from '../../components/common/LoadingState';

export default function AdminNewsletter() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/newsletter')
      .then((res) => setSubscribers(res.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState />;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-serif text-3xl font-normal">Newsletter Subscribers</h1>
        <p className="text-xs text-taupe mt-1">{subscribers.length} total subscribers</p>
      </div>

      <div className="bg-white border border-beige overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="border-b border-beige text-taupe uppercase tracking-wider bg-cream/50">
              <th className="p-4">Email Address</th>
              <th className="p-4">Status</th>
              <th className="p-4">Subscribed On</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige">
            {subscribers.length === 0 ? (
              <tr>
                <td colSpan={3} className="p-6 text-center text-taupe">
                  No newsletter subscribers yet.
                </td>
              </tr>
            ) : (
              subscribers.map((s) => (
                <tr key={s._id}>
                  <td className="p-4 font-medium">{s.email}</td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 text-[10px] uppercase bg-obsidian text-ivory">
                      {s.isActive ? 'Subscribed' : 'Unsubscribed'}
                    </span>
                  </td>
                  <td className="p-4 text-taupe">{formatDate(s.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

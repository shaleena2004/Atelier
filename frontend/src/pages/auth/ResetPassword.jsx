import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/auth/reset-password', { token, password });
      addToast(res.data.message);
      navigate('/login');
    } catch (err) {
      addToast(err.response?.data?.message || 'Reset failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="atelier-container py-20 max-w-md mx-auto">
      <div className="text-center mb-10">
        <h1 className="font-serif text-4xl font-normal mb-2">Reset Password</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 bg-cream p-8 border border-beige">
        <div>
          <label className="atelier-label">New Password (Min. 8 characters)</label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="atelier-input bg-ivory"
          />
        </div>
        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function AdminLogin() {
  const { adminLogin } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await adminLogin(email, password);
      addToast('Signed in to ATELIER Executive Suite.');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      addToast(err.response?.data?.message || 'Admin authentication failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian flex items-center justify-center px-6">
      <div className="w-full max-w-md bg-ivory p-10 border border-espresso/30">
        <div className="text-center mb-8">
          <span className="font-serif text-2xl tracking-[0.3em] text-obsidian block mb-2">
            ATELIER
          </span>
          <p className="text-[11px] uppercase tracking-[0.25em] text-taupe">
            Executive Administration Portal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="atelier-label">Administrator Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="atelier-input bg-white"
            />
          </div>
          <div>
            <label className="atelier-label">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="atelier-input bg-white"
            />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Authenticating...' : 'Enter Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}

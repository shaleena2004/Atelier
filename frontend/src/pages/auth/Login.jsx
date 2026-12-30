import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function Login() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from || '/account';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password);
      addToast(`Welcome back, ${user.name}.`);
      navigate(user.role === 'ADMIN' ? '/admin/dashboard' : from, { replace: true });
    } catch (err) {
      addToast(err.response?.data?.message || 'Sign in failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="atelier-container py-20 max-w-md mx-auto">
      <div className="text-center mb-10">
        <p className="text-[11px] uppercase tracking-[0.25em] text-taupe mb-2">Client Access</p>
        <h1 className="font-serif text-4xl font-normal">Sign In</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 bg-cream p-8 border border-beige">
        <div>
          <label className="atelier-label">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="atelier-input bg-ivory"
          />
        </div>
        <div>
          <label className="atelier-label">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="atelier-input bg-ivory"
          />
        </div>

        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-xs text-taupe hover:text-obsidian">
            Forgot Password?
          </Link>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? 'Signing In...' : 'Sign In'}
        </button>

        <p className="text-center text-xs text-espresso pt-2">
          New to ATELIER?{' '}
          <Link to="/register" className="underline underline-offset-4 text-obsidian">
            Create an Account
          </Link>
        </p>
      </form>
    </div>
  );
}

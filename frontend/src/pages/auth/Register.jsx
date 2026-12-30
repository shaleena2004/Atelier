import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function Register() {
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register(form);
      addToast('Welcome to ATELIER. Your account has been created.');
      navigate('/account', { replace: true });
    } catch (err) {
      addToast(err.response?.data?.message || 'Registration failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="atelier-container py-20 max-w-md mx-auto">
      <div className="text-center mb-10">
        <p className="text-[11px] uppercase tracking-[0.25em] text-taupe mb-2">Membership</p>
        <h1 className="font-serif text-4xl font-normal">Create Account</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 bg-cream p-8 border border-beige">
        <div>
          <label className="atelier-label">Full Name</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="atelier-input bg-ivory"
          />
        </div>
        <div>
          <label className="atelier-label">Email Address</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="atelier-input bg-ivory"
          />
        </div>
        <div>
          <label className="atelier-label">Phone Number (Optional)</label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="atelier-input bg-ivory"
          />
        </div>
        <div>
          <label className="atelier-label">Password (Min. 8 characters)</label>
          <input
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="atelier-input bg-ivory"
          />
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? 'Creating Account...' : 'Create Account'}
        </button>

        <p className="text-center text-xs text-espresso pt-2">
          Already have an account?{' '}
          <Link to="/login" className="underline underline-offset-4 text-obsidian">
            Sign In
          </Link>
        </p>
      </form>
    </div>
  );
}

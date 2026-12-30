import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function ForgotPassword() {
  const { addToast } = useToast();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      addToast(res.data.message);
      setSent(true);
    } catch (err) {
      addToast(err.response?.data?.message || 'Request failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="atelier-container py-20 max-w-md mx-auto">
      <div className="text-center mb-10">
        <h1 className="font-serif text-4xl font-normal mb-2">Forgot Password</h1>
        <p className="text-xs text-taupe">
          Enter your email to receive a password reset link.
        </p>
      </div>

      {sent ? (
        <div className="bg-cream p-8 border border-beige text-center space-y-4">
          <p className="text-sm text-espresso">
            If an account exists for <strong>{email}</strong>, a reset link has been sent.
          </p>
          <Link to="/login" className="btn-secondary">
            Return to Sign In
          </Link>
        </div>
      ) : (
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
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
      )}
    </div>
  );
}

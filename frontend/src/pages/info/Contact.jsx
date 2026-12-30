import { useState } from 'react';
import { useToast } from '../../context/ToastContext';

export default function Contact() {
  const { addToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    addToast('Thank you for your note. Our Colombo concierge will respond shortly.');
    setForm({ name: '', email: '', message: '' });
  };

  return (
    <div className="atelier-container py-16 sm:py-24 max-w-4xl">
      <div className="text-center mb-14">
        <p className="text-[11px] uppercase tracking-[0.25em] text-taupe mb-2">Client Concierge</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-normal">Contact ATELIER</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-5 space-y-6 text-xs leading-relaxed">
          <div>
            <h2 className="uppercase tracking-[0.2em] text-obsidian font-medium mb-2">
              Flagship Salon
            </h2>
            <p className="text-espresso">42 Ward Place, Colombo 07, Sri Lanka</p>
            <p className="text-taupe mt-1">Monday – Saturday, 10:00 AM – 7:00 PM</p>
          </div>
          <div>
            <h2 className="uppercase tracking-[0.2em] text-obsidian font-medium mb-2">
              Direct Concierge
            </h2>
            <p className="text-espresso">concierge@atelier.lk</p>
            <p className="text-espresso">+94 11 269 4800</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="md:col-span-7 bg-cream p-8 border border-beige space-y-5">
          <div>
            <label className="atelier-label">Your Name</label>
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
            <label className="atelier-label">Message</label>
            <textarea
              rows={4}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="atelier-input bg-ivory"
            />
          </div>
          <button type="submit" className="btn-primary">
            Send Correspondence
          </button>
        </form>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Package, Heart, MapPin, User as UserIcon, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

export default function Account() {
  const { user, setUser, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    addressLine: '',
    city: '',
    postalCode: '',
    isDefault: true,
  });

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/account/profile', profile);
      setUser(res.data.data.user);
      addToast('Profile updated.');
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed.', 'error');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await api.put('/account/password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      addToast('Password updated.');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not update password.', 'error');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/account/addresses', newAddress);
      setUser({ ...user, addresses: res.data.data.addresses });
      setNewAddress({ ...newAddress, addressLine: '', city: '', postalCode: '' });
      addToast('Delivery address saved.');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not save address.', 'error');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      const res = await api.delete(`/account/addresses/${id}`);
      setUser({ ...user, addresses: res.data.data.addresses });
      addToast('Address removed.');
    } catch {
      addToast('Could not remove address.', 'error');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="atelier-container py-14 sm:py-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-8 mb-12 border-b border-beige gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-taupe mb-2">Client Account</p>
          <h1 className="font-serif text-4xl font-normal">Welcome, {user?.name}</h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-espresso hover:text-obsidian"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      {/* Quick Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-14">
        <Link
          to="/account/orders"
          className="bg-cream border border-beige p-6 hover:border-obsidian transition-colors flex items-center gap-4"
        >
          <Package className="w-5 h-5 text-espresso" strokeWidth={1.5} />
          <div>
            <h2 className="font-serif text-xl">My Orders</h2>
            <p className="text-xs text-taupe">View & track your orders</p>
          </div>
        </Link>
        <Link
          to="/wishlist"
          className="bg-cream border border-beige p-6 hover:border-obsidian transition-colors flex items-center gap-4"
        >
          <Heart className="w-5 h-5 text-espresso" strokeWidth={1.5} />
          <div>
            <h2 className="font-serif text-xl">Wishlist</h2>
            <p className="text-xs text-taupe">Your saved silhouettes</p>
          </div>
        </Link>
        <div className="bg-cream border border-beige p-6 flex items-center gap-4">
          <UserIcon className="w-5 h-5 text-espresso" strokeWidth={1.5} />
          <div>
            <h2 className="font-serif text-xl">Member Email</h2>
            <p className="text-xs text-taupe">{user?.email}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Profile & Password */}
        <div className="lg:col-span-5 space-y-10">
          <form onSubmit={handleProfileSave} className="bg-cream p-8 border border-beige space-y-5">
            <h2 className="font-serif text-2xl">Personal Information</h2>
            <div>
              <label className="atelier-label">Full Name</label>
              <input
                type="text"
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="atelier-input bg-ivory"
              />
            </div>
            <div>
              <label className="atelier-label">Phone Number</label>
              <input
                type="text"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="atelier-input bg-ivory"
              />
            </div>
            <button type="submit" className="btn-primary">
              Save Profile
            </button>
          </form>

          <form onSubmit={handlePasswordChange} className="bg-cream p-8 border border-beige space-y-5">
            <h2 className="font-serif text-2xl">Change Password</h2>
            <div>
              <label className="atelier-label">Current Password</label>
              <input
                type="password"
                required
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                className="atelier-input bg-ivory"
              />
            </div>
            <div>
              <label className="atelier-label">New Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                className="atelier-input bg-ivory"
              />
            </div>
            <button type="submit" className="btn-secondary">
              Update Password
            </button>
          </form>
        </div>

        {/* Addresses */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-cream p-8 border border-beige">
            <h2 className="font-serif text-2xl mb-6 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-espresso" strokeWidth={1.5} /> Saved Delivery Addresses
            </h2>

            {user?.addresses?.length === 0 ? (
              <p className="text-xs text-taupe mb-6">No saved addresses yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                {user?.addresses?.map((addr) => (
                  <div key={addr._id} className="bg-ivory p-4 border border-sand relative text-xs">
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr._id)}
                      className="absolute top-3 right-3 text-taupe hover:text-obsidian"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <p className="uppercase tracking-wider text-[10px] text-espresso mb-1">
                      {addr.label} {addr.isDefault && '• Default'}
                    </p>
                    <p className="font-medium text-obsidian">{addr.fullName}</p>
                    <p className="text-espresso mt-1">{addr.addressLine}</p>
                    <p className="text-espresso">
                      {addr.city}, {addr.postalCode}
                    </p>
                    <p className="text-taupe mt-1">{addr.phone}</p>
                  </div>
                ))}
              </div>
            )}

            <h3 className="text-xs uppercase tracking-[0.2em] text-obsidian mb-4 pt-4 border-t border-sand">
              Add New Address
            </h3>
            <form onSubmit={handleAddAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                placeholder="Label (e.g. Home, Office)"
                value={newAddress.label}
                onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                className="atelier-input bg-ivory"
              />
              <input
                type="text"
                required
                placeholder="Recipient Full Name"
                value={newAddress.fullName}
                onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                className="atelier-input bg-ivory"
              />
              <input
                type="text"
                required
                placeholder="Phone Number"
                value={newAddress.phone}
                onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                className="atelier-input bg-ivory"
              />
              <input
                type="text"
                required
                placeholder="City"
                value={newAddress.city}
                onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                className="atelier-input bg-ivory"
              />
              <input
                type="text"
                required
                placeholder="Street Address"
                value={newAddress.addressLine}
                onChange={(e) => setNewAddress({ ...newAddress, addressLine: e.target.value })}
                className="atelier-input bg-ivory sm:col-span-2"
              />
              <input
                type="text"
                required
                placeholder="Postal Code"
                value={newAddress.postalCode}
                onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                className="atelier-input bg-ivory"
              />
              <button type="submit" className="btn-primary">
                Save Address
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

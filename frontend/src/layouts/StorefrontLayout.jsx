import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import CartDrawer from '../components/cart/CartDrawer';
import QuickViewModal from '../components/product/QuickViewModal';
import api from '../services/api';

export default function StorefrontLayout() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    api
      .get('/store/settings')
      .then((res) => setSettings(res.data.data))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-obsidian overflow-x-clip">
      <Header announcement={settings?.announcementText} />
      <main className="flex-1">
        <Outlet context={{ settings }} />
      </main>
      <Footer />
      <CartDrawer />
      <QuickViewModal />
    </div>
  );
}

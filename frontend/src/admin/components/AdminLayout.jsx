import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Tag,
  CalendarRange,
  ClipboardList,
  Users,
  Boxes,
  Ticket,
  Mail,
  Settings,
  BarChart3,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/products', label: 'Products', icon: ShoppingBag },
  { to: '/admin/categories', label: 'Categories', icon: Tag },
  { to: '/admin/seasons', label: 'Seasons / Collections', icon: CalendarRange },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { to: '/admin/coupons', label: 'Coupons', icon: Ticket },
  { to: '/admin/newsletter', label: 'Newsletter', icon: Mail },
  { to: '/admin/settings', label: 'Website Settings', icon: Settings },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-obsidian text-ivory w-64">
      <div className="h-16 px-6 flex items-center justify-between border-b border-espresso/40">
        <div>
          <span className="font-serif text-xl tracking-[0.28em]">ATELIER</span>
          <span className="block text-[9px] uppercase tracking-[0.2em] text-taupe">
            Admin Portal
          </span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-sand"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 text-xs transition-colors ${
                  isActive
                    ? 'bg-espresso text-ivory font-medium'
                    : 'text-sand/85 hover:text-ivory hover:bg-espresso/40'
                }`
              }
            >
              <Icon className="w-4 h-4" strokeWidth={1.6} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-espresso/40 space-y-1.5">
        <Link
          to="/"
          target="_blank"
          className="flex items-center gap-2.5 px-3 py-2 text-xs text-sand hover:text-ivory"
        >
          <ExternalLink className="w-3.5 h-3.5" /> View Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-sand hover:text-ivory"
        >
          <LogOut className="w-3.5 h-3.5" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F5F2] text-obsidian">
      <aside className="hidden lg:block flex-shrink-0">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-obsidian/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10">
            <SidebarContent />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-beige px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-obsidian"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs uppercase tracking-[0.18em] text-taupe">
              ATELIER Store Management
            </span>
          </div>
          <div className="text-xs text-espresso">
            Signed in as <strong className="text-obsidian">{user?.name}</strong>
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

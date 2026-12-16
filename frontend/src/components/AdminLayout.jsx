import { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingBag, Menu, X, ArrowLeft } from 'lucide-react';

const SIDEBAR_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
];

export default function AdminLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
      isActive
        ? 'bg-slate-900 text-white shadow-xs'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="mx-auto flex min-h-[calc(100vh-65px)] max-w-7xl flex-col md:flex-row">
      {/* Mobile Top Bar */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
        <span className="text-sm font-bold tracking-wide text-slate-900 uppercase">
          Admin Panel
        </span>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100"
          aria-label="Toggle admin menu"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          mobileMenuOpen ? 'block' : 'hidden'
        } w-full border-b border-slate-200 bg-white p-4 md:flex md:w-64 md:shrink-0 md:flex-col md:justify-between md:border-r md:border-b-0`}
      >
        <div>
          <div className="mb-6 hidden px-3.5 pt-2 text-xs font-bold tracking-wider text-slate-400 uppercase md:block">
            Store Management
          </div>
          <nav className="space-y-1.5">
            {SIDEBAR_LINKS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass}
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-4">
          <Link
            to="/"
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft size={14} /> Back to Storefront
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8">
        <Outlet />
      </main>
    </div>
  );
}

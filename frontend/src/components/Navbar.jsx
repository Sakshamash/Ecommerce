import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingCart, Menu, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { logoutUser } from '../features/authSlice';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user, isCheckingAuth } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartCount = items.reduce((sum, item) => sum + (item.quantity || 1), 0);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    setMobileOpen(false);
    toast.success('Logged out');
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        {/* Brand + Primary Links */}
        <div className="flex items-center gap-8">
          <Link to="/" className="text-xl font-extrabold tracking-tight text-slate-900">
            Chopra Book Store
          </Link>
          <div className="hidden items-center gap-6 md:flex">
            <NavLink to="/" end className={linkClass}>
              Home
            </NavLink>
            <NavLink to="/products" className={linkClass}>
              Products
            </NavLink>
          </div>
        </div>

        {/* Desktop Right Actions */}
        <div className="hidden items-center gap-5 md:flex">
          {isCheckingAuth ? (
            <div className="h-8 w-32 animate-pulse rounded-md bg-slate-200" />
          ) : isAuthenticated ? (
            <>
              <NavLink to="/my-orders" className={linkClass}>
                My Orders
              </NavLink>

              {user?.role === 'admin' && (
                <NavLink
                  to="/admin"
                  className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-200"
                >
                  Admin
                </NavLink>
              )}

              <Link
                to="/cart"
                className="relative flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-slate-900"
              >
                <ShoppingCart size={18} />
                <span>Cart</span>
                {cartCount > 0 && (
                  <span className="rounded-full bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </Link>

              <span className="text-sm text-slate-500">
                Hi, <strong className="font-medium text-slate-800">{user?.name?.split(' ')[0]}</strong>
              </span>

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-slate-800"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Cart + Hamburger */}
        <div className="flex items-center gap-3 md:hidden">
          {isAuthenticated && (
            <Link to="/cart" className="relative p-1.5 text-slate-700">
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-md p-1.5 text-slate-700 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div className="space-y-3 border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="block py-1.5 text-sm font-medium text-slate-700"
          >
            Home
          </Link>
          <Link
            to="/products"
            onClick={() => setMobileOpen(false)}
            className="block py-1.5 text-sm font-medium text-slate-700"
          >
            Products
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to="/my-orders"
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 text-sm font-medium text-slate-700"
              >
                My Orders
              </Link>
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="block py-1.5 text-sm font-semibold text-amber-700"
                >
                  Admin Panel
                </Link>
              )}
              <div className="border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-lg bg-slate-900 py-2 text-sm font-medium text-white"
                >
                  Logout ({user?.name || user?.email})
                </button>
              </div>
            </>
          ) : (
            <div className="flex gap-3 border-t border-slate-100 pt-3">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg border border-slate-300 py-2 text-center text-sm font-medium text-slate-700"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg bg-slate-900 py-2 text-center text-sm font-medium text-white"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

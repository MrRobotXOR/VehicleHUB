import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Car, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/utils/cn';

const ADMIN_LINKS = [
  { label: 'Overview',     to: '/dashboard/admin',              icon: LayoutDashboard },
  { label: 'All Listings', to: '/dashboard/admin/listings/all', icon: Car             },
];

const AdminSidebar = ({ onLinkClick }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/');
    if (onLinkClick) onLinkClick();
  };

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <NavLink
        to="/"
        onClick={onLinkClick}
        className="flex items-center gap-2 px-5 py-5 border-b border-neutral-100"
      >
        <span className="flex items-center justify-center h-7 w-7 rounded-lg bg-indigo-600 flex-shrink-0">
          <Car className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
        </span>
        <span className="font-bold text-neutral-900 text-sm">
          Vehicle<span className="text-indigo-600">Hub</span>
        </span>
        <span className="text-xs text-neutral-400 font-medium ml-auto">Admin</span>
      </NavLink>

      {/* Nav items */}
      <nav className="flex-1 py-4 px-3 overflow-y-auto">
        <p className="px-3 text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
          Admin Panel
        </p>
        <ul className="space-y-0.5">
          {ADMIN_LINKS.map(({ label, to, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/dashboard/admin'}
                onClick={onLinkClick}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                  )
                }
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Sign out */}
      <div className="px-3 py-4 border-t border-neutral-100">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-md text-sm font-medium
                     text-neutral-600 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );
};

export default AdminSidebar;

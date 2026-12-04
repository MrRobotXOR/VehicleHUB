import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Search, Car, Users, Clock, 
  Settings, LogOut, Menu, X, Shield
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/utils/cn';

const ADMIN_LINKS = [
  { 
    label: 'Dashboard', 
    to: '/dashboard/admin', 
    icon: LayoutDashboard 
  },
  { 
    label: 'Pending Approvals', 
    to: '/dashboard/admin/listings/pending', 
    icon: Clock 
  },
  { 
    label: 'All Listings', 
    to: '/dashboard/admin/listings/all', 
    icon: Car 
  },
  { 
    label: 'Sale Listings', 
    to: '/dashboard/admin/listings/approved', 
    icon: Car 
  },
  { 
    label: 'Users', 
    to: '/dashboard/admin/users', 
    icon: Users 
  },
  { 
    label: 'Activity Logs', 
    to: '/dashboard/admin/activity-logs', 
    icon: Clock 
  },
  { 
    label: 'Settings', 
    to: '/dashboard/admin/settings', 
    icon: Settings 
  },
];

const AdminSidebar = ({ isOpen, toggleSidebar, isMobile = false }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/');
    if (isMobile && toggleSidebar) toggleSidebar();
  };

  return (
    <>
      {/* Mobile overlay */}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-gray-600 bg-opacity-75 z-40 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full bg-white border-r border-gray-200 transition-transform duration-300 ease-in-out',
          isMobile 
            ? `w-64 transform ${isOpen ? 'translate-x-0' : '-translate-x-full'}` 
            : 'w-64'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center h-16 px-6 border-b border-gray-200">
            <Link to="/" className="flex items-center gap-2 text-gray-900 font-bold">
              <span className="flex items-center justify-center h-8 w-8 rounded-lg bg-indigo-600">
                <Car className="h-4 w-4 text-white" strokeWidth={2.5} />
              </span>
              <span>Vehicle<span className="text-indigo-600">Hub</span></span>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
            <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Admin Panel</p>
            
            {ADMIN_LINKS.map((link) => {
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={cn(
                    'flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors',
                    isActive 
                      ? 'bg-indigo-50 text-indigo-700' 
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  )}
                >
                  <link.icon className="h-5 w-5" />
                  {link.label}
                </Link>
              );
            })}

            {/* Logout */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg w-full transition-colors"
              >
                <LogOut className="h-5 w-5" />
                Sign out
              </button>
            </div>
          </nav>
        </div>
      </aside>

      {/* Mobile toggle button */}
      {isMobile && (
        <button
          onClick={toggleSidebar}
          className="fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md md:hidden"
        >
          {isOpen ? (
            <X className="h-6 w-6 text-gray-700" />
          ) : (
            <Menu className="h-6 w-6 text-gray-700" />
          )}
        </button>
      )}
    </>
  );
};

export default AdminSidebar;

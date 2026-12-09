import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, List, PlusCircle, MessageSquare,
  User, LogOut, Menu, Car, CalendarDays, Package,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/utils/cn';
import AdminSidebar from '@/components/admin/AdminSidebar';

const NAV = [
  { label: 'Overview',          href: '/dashboard',                     icon: LayoutDashboard },
  { label: 'My Listings',       href: '/dashboard/my-listings',         icon: List            },
  { label: 'Add Vehicle',       href: '/dashboard/add-listing',         icon: PlusCircle      },
  { label: 'My Enquiries',      href: '/dashboard/my-enquiries',        icon: MessageSquare   },
  { label: 'Owner Enquiries',   href: '/dashboard/owner-enquiries',     icon: MessageSquare   },
  { label: 'Rental Requests',   href: '/dashboard/rental-requests',     icon: CalendarDays    },
  { label: 'My Rentals',        href: '/dashboard/my-rental-requests',  icon: Package         },
  { label: 'Profile',           href: '/account',                       icon: User            },
];

const SidebarContent = ({ onLinkClick, logout, navigate }) => {
  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <NavLink
        to="/"
        onClick={onLinkClick}
        className="flex items-center gap-2 px-5 py-5 border-b border-neutral-100"
      >
        <span className="flex items-center justify-center h-7 w-7 rounded-lg bg-brand-600 flex-shrink-0">
          <Car className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
        </span>
        <span className="font-bold text-neutral-900 text-sm">
          Vehicle<span className="text-brand-600">Hub</span>
        </span>
        <span className="text-2xs text-neutral-400 font-medium ml-auto">Dashboard</span>
      </NavLink>

      {/* Nav items */}
      <nav className="flex-1 py-4 px-3 overflow-y-auto">
        <ul className="space-y-0.5">
          {NAV.map(({ label, href, icon: Icon }) => (
            <li key={href}>
              <NavLink
                to={href}
                end={href === '/dashboard'}
                onClick={onLinkClick}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-brand-50 text-brand-700'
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
                     text-neutral-600 hover:bg-red-50 hover:text-danger transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );
};

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-dvh bg-neutral-50">
      {/* ── Desktop sidebar (fixed) ───────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-64 flex-shrink-0 bg-white border-r border-neutral-200 fixed inset-y-0 left-0 z-30">
        {isAdmin
          ? <AdminSidebar />
          : <SidebarContent logout={logout} navigate={navigate} />
        }
      </aside>

      {/* ── Mobile sidebar overlay ────────────────────────────── */}
      {sidebarOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 z-40 bg-neutral-950/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="lg:hidden fixed inset-y-0 left-0 w-64 z-50 bg-white border-r border-neutral-200 flex flex-col shadow-xl">
            {isAdmin
              ? <AdminSidebar onLinkClick={() => setSidebarOpen(false)} />
              : <SidebarContent
                  onLinkClick={() => setSidebarOpen(false)}
                  logout={logout}
                  navigate={navigate}
                />
            }
          </aside>
        </>
      )}

      {/* ── Main content ──────────────────────────────────────── */}
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <div className="lg:hidden flex items-center justify-between px-4 h-14 bg-white border-b border-neutral-200 sticky top-0 z-20">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-md text-neutral-600 hover:bg-neutral-100"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-bold text-sm text-neutral-900">
            Vehicle<span className="text-brand-600">Hub</span>
          </span>
          <div className="w-9" />
        </div>

        <main className="flex-1 p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

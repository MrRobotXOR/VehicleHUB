import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Car, User, LogOut, Settings, ChevronDown, Bell } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { APP_NAME, NAV_LINKS } from '@/utils/constants';
import { cn } from '@/utils/cn';
import NotificationBell from '@/components/notifications/NotificationBell';

/* ── Account dropdown ────────────────────────────────────────────────────── */
const AccountDropdown = ({ user, logout }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium
                   text-neutral-700 hover:bg-neutral-100 transition-colors"
        aria-haspopup="true"
        aria-expanded={open}
      >
        <span className="flex items-center justify-center h-6 w-6 rounded-full bg-brand-100 text-brand-700 text-xs font-bold flex-shrink-0">
          {user.name?.[0]?.toUpperCase() || 'U'}
        </span>
        <span className="max-w-[100px] truncate">{user.name?.split(' ')[0]}</span>
        <ChevronDown className={cn('h-3.5 w-3.5 text-neutral-400 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg border border-neutral-200
                        shadow-card-hover z-50 py-1 overflow-hidden">
          <div className="px-3 py-2.5 border-b border-neutral-100">
            <p className="text-xs font-semibold text-neutral-900 truncate">{user.name}</p>
            <p className="text-2xs text-neutral-400 truncate">{user.email}</p>
            {user.role === 'admin' && (
              <span className="mt-1 inline-block badge-warning text-2xs px-1.5 py-0.5">Admin</span>
            )}
          </div>

          <Link
            to="/account"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 w-full px-3 py-2 text-sm text-neutral-700
                       hover:bg-neutral-50 transition-colors"
          >
            <User className="h-4 w-4 text-neutral-400" />
            My Account
          </Link>

          <Link
            to="/dashboard"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 w-full px-3 py-2 text-sm text-neutral-700
                       hover:bg-neutral-50 transition-colors"
          >
            <Settings className="h-4 w-4 text-neutral-400" />
            My Dashboard
          </Link>

          <div className="border-t border-neutral-100 mt-1 pt-1">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2.5 w-full px-3 py-2 text-sm text-danger
                         hover:bg-red-50 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Main header ─────────────────────────────────────────────────────────── */
const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled,   setScrolled]   = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();
  const navigate  = useNavigate();

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleMobileLogout = async () => {
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header className={cn('sticky top-0 z-50 bg-white transition-shadow duration-200',
      scrolled ? 'shadow-md' : 'shadow-nav')}>
      <div className="page-container">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-neutral-900 font-bold text-lg tracking-tight flex-shrink-0">
            <span className="flex items-center justify-center h-8 w-8 rounded-lg bg-brand-600">
              <Car className="h-4 w-4 text-white" strokeWidth={2.5} />
            </span>
            <span>Vehicle<span className="text-brand-600">Hub</span></span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-0.5" aria-label="Main navigation">
            {NAV_LINKS.map(({ label, href }) => (
              <NavLink
                key={href}
                to={href}
                end={href === '/'}
                className={({ isActive }) => cn(
                  'px-3.5 py-2 text-sm font-medium rounded-md transition-colors duration-150',
                  isActive ? 'text-brand-700 bg-brand-50' : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'
                )}
              >
                {label}
              </NavLink>
            ))}
            
            {isAuthenticated && user.role === 'admin' && (
              <NavLink
                to="/dashboard/admin"
                end={false}
                className={({ isActive }) => cn(
                  'px-3.5 py-2 text-sm font-medium rounded-md transition-colors duration-150',
                  isActive ? 'text-brand-700 bg-brand-50' : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'
                )}
              >
                Admin
              </NavLink>
            )}
          </nav>

          {/* Desktop auth */}
          <div className="hidden md:flex items-center gap-2 flex-shrink-0">
            <NotificationBell />
            {isAuthenticated ? (
              <AccountDropdown user={user} logout={logout} />
            ) : (
              <>
                <Link to="/login"    className="btn-ghost btn-sm">Sign in</Link>
                <Link to="/register" className="btn-primary btn-sm">Register free</Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden p-2 -mr-1 text-neutral-600 hover:text-neutral-900 rounded-md hover:bg-neutral-100"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <div className="md:hidden border-t border-neutral-100 bg-white">
          <nav className="page-container py-3 flex flex-col" aria-label="Mobile navigation">
            {NAV_LINKS.map(({ label, href }) => (
              <NavLink
                key={href}
                to={href}
                end={href === '/'}
                className={({ isActive }) => cn(
                  'px-3 py-3 text-sm font-medium rounded-md',
                  isActive ? 'text-brand-700 bg-brand-50' : 'text-neutral-700 hover:bg-neutral-50'
                )}
              >
                {label}
              </NavLink>
            ))}

            <div className="mt-3 pt-3 border-t border-neutral-100">
              {isAuthenticated ? (
                <div className="space-y-1">
                  <div className="px-3 py-2">
                    <p className="text-xs font-semibold text-neutral-900">{user?.name}</p>
                    <p className="text-2xs text-neutral-400">{user?.email}</p>
                  </div>
                  <Link to="/account" className="flex items-center gap-2 px-3 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 rounded-md">
                    <User className="h-4 w-4 text-neutral-400" />
                    My Account
                  </Link>
                  <Link to="/dashboard" className="flex items-center gap-2 px-3 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 rounded-md">
                    <Settings className="h-4 w-4 text-neutral-400" />
                    Dashboard
                  </Link>
                  {user.role === 'admin' && (
                    <Link to="/dashboard/admin" className="flex items-center gap-2 px-3 py-2.5 text-sm text-neutral-700 hover:bg-neutral-50 rounded-md">
                      <Car className="h-4 w-4 text-neutral-400" />
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    onClick={handleMobileLogout}
                    className="flex items-center gap-2 w-full px-3 py-2.5 text-sm text-danger hover:bg-red-50 rounded-md"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Link to="/login"    className="btn-secondary btn-sm flex-1 justify-center">Sign in</Link>
                  <Link to="/register" className="btn-primary  btn-sm flex-1 justify-center">Register free</Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;

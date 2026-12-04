import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard, PlusCircle, List, ArrowRight,
  CheckCircle2, Clock, XCircle, Package, AlertCircle,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { fetchDashboardStats, fetchMyListings } from '@/services/listingService';
import Spinner from '@/components/ui/Spinner';
import StatusBadge from '@/components/ui/StatusBadge';

const StatCard = ({ label, value, icon: Icon, colorClass, to }) => (
  <Link
    to={to || '#'}
    className="card p-5 flex items-start gap-4 hover:shadow-card-hover transition-shadow"
  >
    <div className={`flex items-center justify-center h-10 w-10 rounded-lg flex-shrink-0 ${colorClass}`}>
      <Icon className="h-5 w-5" strokeWidth={1.75} />
    </div>
    <div>
      <p className="text-xs text-neutral-500 font-medium mb-0.5">{label}</p>
      <p className="text-2xl font-bold text-neutral-900">{value ?? '—'}</p>
    </div>
  </Link>
);

const formatPrice = (listing) => {
  if (!listing) return '—';
  const v = listing.listingType === 'rent' ? listing.rentalPrice : listing.sellingPrice;
  if (!v) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0,
  }).format(v);
};

const OverviewPage = () => {
  const { user } = useAuth();
  const [stats,    setStats]    = useState(null);
  const [recent,   setRecent]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const [sRes, lRes] = await Promise.all([
          fetchDashboardStats(),
          fetchMyListings({ page: 1, limit: 5 }),
        ]);
        setStats(sRes.data.data.stats);
        setRecent(lRes.data.data.listings || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[40vh]">
      <Spinner size="lg" />
    </div>
  );

  return (
    <div>
      {/* Page heading */}
      <div className="mb-7">
        <div className="flex items-center gap-2 mb-1">
          <LayoutDashboard className="h-5 w-5 text-brand-600" />
          <span className="section-label mb-0">Dashboard</span>
        </div>
        <h1 className="text-2xl font-bold text-neutral-900">
          Welcome back, {user?.name?.split(' ')[0]}
        </h1>
        <p className="text-sm text-neutral-500 mt-1">
          Here's a summary of your listings on VehicleHub.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3 mb-6 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="h-4 w-4 text-danger mt-0.5 flex-shrink-0" />
          <p className="text-sm text-danger">{error}</p>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Listings"
          value={stats?.total}
          icon={Package}
          colorClass="bg-brand-50 text-brand-600"
          to="/dashboard/my-listings"
        />
        <StatCard
          label="Approved"
          value={stats?.approved}
          icon={CheckCircle2}
          colorClass="bg-green-50 text-green-600"
          to="/dashboard/my-listings?status=approved"
        />
        <StatCard
          label="Pending Review"
          value={stats?.pending}
          icon={Clock}
          colorClass="bg-amber-50 text-amber-600"
          to="/dashboard/my-listings?status=pending"
        />
        <StatCard
          label="Rejected"
          value={stats?.rejected}
          icon={XCircle}
          colorClass="bg-red-50 text-red-600"
          to="/dashboard/my-listings?status=rejected"
        />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <Link
          to="/dashboard/add-listing"
          className="card p-5 flex items-center gap-4 hover:shadow-card-hover transition-shadow border-dashed border-brand-200 hover:border-brand-400 group"
        >
          <span className="flex items-center justify-center h-10 w-10 rounded-lg bg-brand-50 text-brand-600 group-hover:bg-brand-100 transition-colors">
            <PlusCircle className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-neutral-900">Add a New Vehicle</p>
            <p className="text-xs text-neutral-500">List for sale or rent</p>
          </div>
          <ArrowRight className="h-4 w-4 text-neutral-400 ml-auto" />
        </Link>

        <Link
          to="/dashboard/my-listings"
          className="card p-5 flex items-center gap-4 hover:shadow-card-hover transition-shadow group"
        >
          <span className="flex items-center justify-center h-10 w-10 rounded-lg bg-neutral-100 text-neutral-600 group-hover:bg-brand-50 group-hover:text-brand-600 transition-colors">
            <List className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-neutral-900">My Listings</p>
            <p className="text-xs text-neutral-500">View and manage all listings</p>
          </div>
          <ArrowRight className="h-4 w-4 text-neutral-400 ml-auto" />
        </Link>
      </div>

      {/* Recent listings */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100">
          <h2 className="text-sm font-semibold text-neutral-900">Recent Listings</h2>
          <Link to="/dashboard/my-listings" className="text-xs text-brand-600 hover:text-brand-700 font-medium">
            View all
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <Package className="h-10 w-10 text-neutral-200 mx-auto mb-3" strokeWidth={1} />
            <p className="text-sm font-medium text-neutral-600 mb-1">No listings yet</p>
            <p className="text-xs text-neutral-400 mb-4">
              Your submitted vehicles will appear here.
            </p>
            <Link to="/dashboard/add-listing" className="btn-primary btn-sm">
              <PlusCircle className="h-3.5 w-3.5" />
              Add Your First Vehicle
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-neutral-50">
            {recent.map((listing) => (
              <div key={listing._id} className="flex items-center gap-4 px-5 py-3.5">
                {/* Thumbnail */}
                <div className="h-12 w-16 rounded overflow-hidden bg-neutral-100 flex-shrink-0">
                  {listing.images?.[0]?.url ? (
                    <img
                      src={listing.images[0].url}
                      alt=""
                      className="h-full w-full object-cover"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  ) : (
                    <div className="h-full w-full bg-neutral-100 flex items-center justify-center">
                      <Package className="h-4 w-4 text-neutral-300" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-neutral-900 truncate">
                    {listing.manufacturingYear} {listing.brand} {listing.model}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {listing.listingType === 'rent' ? 'For Rent' : 'For Sale'} · {formatPrice(listing)}
                  </p>
                </div>

                {/* Status */}
                <StatusBadge status={listing.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OverviewPage;

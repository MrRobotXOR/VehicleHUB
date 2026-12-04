import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search, PlusCircle, Pencil, Trash2, Eye, Package,
  AlertCircle, ChevronLeft, ChevronRight, Loader2,
} from 'lucide-react';
import { fetchMyListings, deleteListing } from '@/services/listingService';
import StatusBadge from '@/components/ui/StatusBadge';
import Spinner from '@/components/ui/Spinner';
import { cn } from '@/utils/cn';

const formatPrice = (listing) => {
  const v = listing.listingType === 'rent' ? listing.rentalPrice : listing.sellingPrice;
  if (!v) return '—';
  const unit = listing.listingType === 'rent'
    ? `/${listing.rentalPriceUnit || 'day'}`
    : '';
  return new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', maximumFractionDigits: 0,
  }).format(v) + unit;
};

const DeleteConfirm = ({ listing, onConfirm, onCancel, isDeleting }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
    <div className="absolute inset-0 bg-neutral-950/60" onClick={onCancel} aria-hidden="true" />
    <div className="relative bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
      <h2 className="text-base font-semibold text-neutral-900 mb-2">Delete Listing</h2>
      <p className="text-sm text-neutral-500 mb-5">
        Are you sure you want to delete the listing for{' '}
        <strong className="text-neutral-800">
          {listing.manufacturingYear} {listing.brand} {listing.model}
        </strong>
        ? This cannot be undone.
      </p>
      <div className="flex gap-3">
        <button onClick={onConfirm} disabled={isDeleting} className="btn-danger flex-1">
          {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
          {isDeleting ? 'Deleting…' : 'Delete'}
        </button>
        <button onClick={onCancel} disabled={isDeleting} className="btn-secondary flex-1">
          Cancel
        </button>
      </div>
    </div>
  </div>
);

const MyListingsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [listings,     setListings]     = useState([]);
  const [pagination,   setPagination]   = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting,   setIsDeleting]   = useState(false);

  const [q,           setQ]           = useState(searchParams.get('q')           || '');
  const [status,      setStatus]      = useState(searchParams.get('status')      || 'all');
  const [listingType, setListingType] = useState(searchParams.get('listingType') || 'all');
  const [page,        setPage]        = useState(parseInt(searchParams.get('page') || '1', 10));

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (q)                           params.q           = q;
      if (status      !== 'all')       params.status      = status;
      if (listingType !== 'all')       params.listingType = listingType;

      const res = await fetchMyListings(params);
      setListings(res.data.data.listings);
      setPagination(res.data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load listings.');
    } finally {
      setLoading(false);
    }
  }, [page, q, status, listingType]);

  useEffect(() => { load(); }, [load]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteListing(deleteTarget._id);
      setDeleteTarget(null);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete listing.');
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <span className="section-label">Listings</span>
          <h1 className="text-2xl font-bold text-neutral-900">My Listings</h1>
        </div>
        <Link to="/dashboard/add-listing" className="btn-primary self-start">
          <PlusCircle className="h-4 w-4" />
          Add Vehicle
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-5">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by brand, model or location…"
              className="input pl-9"
              aria-label="Search listings"
            />
          </div>
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="input sm:w-40"
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="sold">Sold</option>
            <option value="unavailable">Unavailable</option>
          </select>
          <select
            value={listingType}
            onChange={(e) => { setListingType(e.target.value); setPage(1); }}
            className="input sm:w-36"
            aria-label="Filter by type"
          >
            <option value="all">All Types</option>
            <option value="sale">For Sale</option>
            <option value="rent">For Rent</option>
          </select>
          <button type="submit" className="btn-primary sm:w-auto">
            Search
          </button>
        </form>
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3 mb-4 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="h-4 w-4 text-danger mt-0.5 flex-shrink-0" />
          <p className="text-sm text-danger">{error}</p>
        </div>
      )}

      {/* Table / list */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Spinner size="lg" />
        </div>
      ) : listings.length === 0 ? (
        <div className="card p-16 text-center">
          <Package className="h-10 w-10 text-neutral-200 mx-auto mb-3" strokeWidth={1} />
          <p className="text-sm font-medium text-neutral-600 mb-1">No listings found</p>
          <p className="text-xs text-neutral-400 mb-4">
            {q || status !== 'all' || listingType !== 'all'
              ? 'Try adjusting your filters.'
              : 'You have not submitted any listings yet.'}
          </p>
          <Link to="/dashboard/add-listing" className="btn-primary btn-sm">
            <PlusCircle className="h-3.5 w-3.5" />
            Add a Vehicle
          </Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50 text-left">
                  <th className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Vehicle</th>
                  <th className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Type</th>
                  <th className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Price</th>
                  <th className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Location</th>
                  <th className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Submitted</th>
                  <th className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Status</th>
                  <th className="px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {listings.map((listing) => (
                  <tr key={listing._id} className="hover:bg-neutral-50/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-14 rounded bg-neutral-100 overflow-hidden flex-shrink-0">
                          {listing.images?.[0]?.url ? (
                            <img
                              src={listing.images[0].url}
                              alt=""
                              className="h-full w-full object-cover"
                              onError={(e) => { e.currentTarget.style.display = 'none'; }}
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center">
                              <Package className="h-4 w-4 text-neutral-300" />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-neutral-900">
                            {listing.manufacturingYear} {listing.brand} {listing.model}
                          </p>
                          {listing.variant && (
                            <p className="text-xs text-neutral-400">{listing.variant}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn('badge text-2xs font-semibold uppercase tracking-wide',
                        listing.listingType === 'rent' ? 'badge-info' : 'badge-neutral'
                      )}>
                        {listing.listingType === 'rent' ? 'Rent' : 'Sale'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-neutral-900 text-xs">
                      {formatPrice(listing)}
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-500">
                      {listing.location?.display || listing.location?.city || '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-500">
                      {new Date(listing.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric', month: 'short', day: 'numeric',
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={listing.status} />
                      {listing.status === 'rejected' && listing.rejectionReason && (
                        <p className="text-2xs text-danger mt-0.5 max-w-[160px] truncate" title={listing.rejectionReason}>
                          {listing.rejectionReason}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <Link
                          to={`/vehicle/${listing._id}`}
                          className="p-1.5 rounded hover:bg-neutral-100 text-neutral-500 hover:text-neutral-700"
                          title="View public listing"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          to={`/dashboard/edit-listing/${listing._id}`}
                          className="p-1.5 rounded hover:bg-brand-50 text-neutral-500 hover:text-brand-600"
                          title="Edit listing"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          onClick={() => setDeleteTarget(listing)}
                          className="p-1.5 rounded hover:bg-red-50 text-neutral-500 hover:text-danger"
                          title="Delete listing"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden divide-y divide-neutral-100">
            {listings.map((listing) => (
              <div key={listing._id} className="p-4 flex gap-3">
                <div className="h-14 w-20 rounded bg-neutral-100 overflow-hidden flex-shrink-0">
                  {listing.images?.[0]?.url ? (
                    <img src={listing.images[0].url} alt="" className="h-full w-full object-cover"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center">
                      <Package className="h-5 w-5 text-neutral-300" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-neutral-900 truncate">
                    {listing.manufacturingYear} {listing.brand} {listing.model}
                  </p>
                  <p className="text-xs text-neutral-500">{formatPrice(listing)}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <StatusBadge status={listing.status} />
                    <div className="flex gap-1 ml-auto">
                      <Link to={`/dashboard/edit-listing/${listing._id}`}
                        className="p-1.5 rounded hover:bg-brand-50 text-neutral-500 hover:text-brand-600">
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                      <button onClick={() => setDeleteTarget(listing)}
                        className="p-1.5 rounded hover:bg-red-50 text-neutral-500 hover:text-danger">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn-secondary btn-sm px-2.5"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={cn(
                'w-8 h-8 text-sm rounded font-medium transition-colors',
                p === page ? 'bg-brand-600 text-white' : 'text-neutral-600 hover:bg-neutral-100'
              )}
            >
              {p}
            </button>
          ))}
          <button
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            disabled={page === pagination.totalPages}
            className="btn-secondary btn-sm px-2.5"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Delete confirm modal */}
      {deleteTarget && (
        <DeleteConfirm
          listing={deleteTarget}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          isDeleting={isDeleting}
        />
      )}
    </div>
  );
};

export default MyListingsPage;

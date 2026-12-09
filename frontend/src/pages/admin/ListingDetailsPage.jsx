import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '@/services/api';

const ListingDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletionReason, setDeletionReason] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchListing();
  }, [id]);

  const fetchListing = async () => {
    try {
      const response = await api.get(`/admin/listings/${id}`);
      const data = response.data;
      if (data.success) {
        setListing(data.data.listing);
      }
    } catch (error) {
      console.error('Failed to fetch listing:', error);
      setError(error.response?.data?.message || 'Failed to load listing');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkSold = async () => {
    try {
      const response = await api.patch(`/admin/listings/${id}/mark-sold`);
      const data = response.data;
      if (data.success) {
        alert('Listing marked as sold');
        navigate('/dashboard/admin/listings/all');
      } else {
        setError(data.message || 'Failed to mark listing as sold');
      }
    } catch (error) {
      console.error('Failed to mark listing as sold:', error);
      setError(error.response?.data?.message || 'Failed to mark listing as sold');
    }
  };

  const handleMarkUnavailable = async () => {
    try {
      const response = await api.patch(`/admin/listings/${id}/mark-unavailable`);
      const data = response.data;
      if (data.success) {
        alert('Listing marked as unavailable');
        navigate('/dashboard/admin/listings/all');
      } else {
        setError(data.message || 'Failed to mark listing as unavailable');
      }
    } catch (error) {
      console.error('Failed to mark listing as unavailable:', error);
      setError(error.response?.data?.message || 'Failed to mark listing as unavailable');
    }
  };

  const handleDelete = async () => {
    if (!deletionReason.trim()) {
      setDeleteError('Please enter a reason for deleting this listing.');
      return;
    }
    try {
      const response = await api.delete(`/admin/listings/${id}`, {
        data: { deletionReason: deletionReason.trim() },
      });
      const data = response.data;
      if (data.success) {
        alert('Listing deleted successfully');
        navigate('/dashboard/admin/listings/all');
      } else {
        setDeleteError(data.message || 'Failed to delete listing');
      }
    } catch (error) {
      console.error('Failed to delete listing:', error);
      setDeleteError(error.response?.data?.message || 'Failed to delete listing');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg mb-4">{error}</p>
          <button
            onClick={() => navigate('/dashboard/admin/listings/all')}
            className="btn-primary"
          >
            Back to Listings
          </button>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 text-lg">Listing not found</p>
      </div>
    );
  }

  const formatPrice = () => {
    if (listing.listingType === 'sale') {
      return listing.sellingPrice
        ? `₹${listing.sellingPrice.toLocaleString()}`
        : 'Price not set';
    }
    return listing.rentalPrice
      ? `₹${listing.rentalPrice.toLocaleString()}/${listing.rentalPriceUnit || 'day'}`
      : 'Price not set';
  };

  const getStatusBadge = (status) => {
    const styles = {
      approved:    'bg-green-100 text-green-800',
      sold:        'bg-gray-100 text-gray-800',
      unavailable: 'bg-orange-100 text-orange-800',
    };
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-800'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <button
              onClick={() => navigate('/dashboard/admin/listings/all')}
              className="text-sm text-indigo-600 hover:text-indigo-500 mb-2 flex items-center"
            >
              ← Back to Listings
            </button>
            <h1 className="text-2xl font-bold text-gray-900">
              {listing.manufacturingYear} {listing.brand} {listing.model}
              {listing.variant && ` ${listing.variant}`}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              {getStatusBadge(listing.status)}
              <span className="text-sm text-gray-500">
                {listing.listingType === 'sale' ? 'For Sale' : 'For Rent'} · {listing.category}
              </span>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">{formatPrice()}</div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">

            {/* Images */}
            {listing.images && listing.images.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Images</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {listing.images.map((img, idx) => (
                    <img
                      key={idx}
                      src={img.url}
                      alt={`${listing.brand} ${listing.model}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Vehicle Details */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Vehicle Details</h2>
              <dl className="grid grid-cols-2 gap-4">
                {[
                  ['Brand', listing.brand],
                  ['Model', listing.model],
                  ['Variant', listing.variant || 'N/A'],
                  ['Year', listing.manufacturingYear],
                  ['Category', listing.category],
                  ['Fuel Type', listing.fuelType || 'N/A'],
                  ['Transmission', listing.transmission || 'N/A'],
                  ['Kilometres Driven', listing.kilometresDriven ? `${listing.kilometresDriven.toLocaleString()} km` : 'N/A'],
                  ['Drive Type', listing.driveType || 'N/A'],
                  ['Colour', listing.colour || 'N/A'],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm font-medium text-gray-500">{label}</dt>
                    <dd className="text-sm text-gray-900">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Description */}
            {listing.description && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Description</h2>
                <p className="text-gray-700 whitespace-pre-line">{listing.description}</p>
              </div>
            )}

            {/* Features */}
            {listing.features && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Features</h2>
                <p className="text-gray-700 whitespace-pre-line">{listing.features}</p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">

            {/* Owner Info */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Owner Information</h2>
              <div className="space-y-3">
                {[
                  ['Name', listing.owner?.name],
                  ['Email', listing.owner?.email],
                  ['Mobile', listing.owner?.mobile],
                  ['Joined', listing.owner?.createdAt ? new Date(listing.owner.createdAt).toLocaleDateString() : null],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-sm font-medium text-gray-500">{label}</p>
                    <p className="text-sm text-gray-900">{value || 'N/A'}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Location */}
            {listing.location?.display && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Location</h2>
                <p className="text-sm text-gray-700">{listing.location.display}</p>
                {listing.location.city && <p className="text-sm text-gray-500">{listing.location.city}</p>}
                {listing.location.state && <p className="text-sm text-gray-500">{listing.location.state}</p>}
              </div>
            )}

            {/* Rental Details */}
            {listing.listingType === 'rent' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Rental Details</h2>
                <div className="space-y-3">
                  {[
                    ['Rental Price', listing.rentalPrice ? `₹${listing.rentalPrice.toLocaleString()}/${listing.rentalPriceUnit || 'day'}` : null],
                    ['Minimum Duration', `${listing.minimumRentalDuration || 1} day(s)`],
                    ['Security Deposit', listing.securityDeposit ? `₹${listing.securityDeposit.toLocaleString()}` : null],
                    ['Drive Type', listing.driveType],
                    ['Availability', listing.rentalAvailability],
                    ['Available From', listing.availableFrom ? new Date(listing.availableFrom).toLocaleDateString() : null],
                    ['Available Until', listing.availableUntil ? new Date(listing.availableUntil).toLocaleDateString() : null],
                  ].map(([label, value]) => value ? (
                    <div key={label}>
                      <p className="text-sm font-medium text-gray-500">{label}</p>
                      <p className="text-sm text-gray-900">{value}</p>
                    </div>
                  ) : null)}
                  {listing.rentalTerms && (
                    <div className="pt-3">
                      <p className="text-sm font-medium text-gray-500">Rental Terms</p>
                      <p className="text-sm text-gray-700 whitespace-pre-line">{listing.rentalTerms}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Actions</h2>
              <div className="space-y-3">
                {listing.status === 'approved' && (
                  <>
                    {listing.listingType === 'sale' && (
                      <button
                        onClick={handleMarkSold}
                        className="w-full btn-primary py-3"
                      >
                        Mark as Sold
                      </button>
                    )}
                    {listing.listingType === 'rent' && (
                      <button
                        onClick={handleMarkUnavailable}
                        className="w-full btn-primary py-3"
                      >
                        Mark as Unavailable
                      </button>
                    )}
                  </>
                )}
                <button
                  onClick={() => { setShowDeleteModal(true); setDeleteError(''); setDeletionReason(''); }}
                  className="w-full btn-danger py-2"
                >
                  Delete Listing
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="delete-modal-title" role="dialog" aria-modal="true">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div
                className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
                aria-hidden="true"
                onClick={() => setShowDeleteModal(false)}
              ></div>
              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
              <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4" id="delete-modal-title">
                    Delete Listing
                  </h3>
                  <p className="text-sm text-gray-700 mb-3">
                    You are about to permanently delete{' '}
                    <strong>{listing.manufacturingYear} {listing.brand} {listing.model}</strong>.
                    Please provide a reason — this is logged for accountability.
                  </p>
                  <textarea
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm"
                    rows="4"
                    value={deletionReason}
                    onChange={(e) => { setDeletionReason(e.target.value); setDeleteError(''); }}
                    placeholder="Enter reason for deletion..."
                  ></textarea>
                  {deleteError && (
                    <p className="mt-2 text-sm text-red-600">{deleteError}</p>
                  )}
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="button"
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={handleDelete}
                  >
                    Delete Listing
                  </button>
                  <button
                    type="button"
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={() => setShowDeleteModal(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ListingDetailsPage;

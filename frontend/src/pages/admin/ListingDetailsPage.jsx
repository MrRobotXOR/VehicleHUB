import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '@/services/api';

const ListingDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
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

  const handleApprove = async () => {
    try {
      const response = await api.patch(`/admin/listings/${id}/approve`);
      const data = response.data;
      
      if (data.success) {
        alert('Listing approved successfully');
        navigate('/dashboard/admin/listings/pending');
      } else {
        setError(data.message || 'Failed to approve listing');
      }
    } catch (error) {
      console.error('Failed to approve listing:', error);
      setError(error.response?.data?.message || 'Failed to approve listing');
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      alert('Please enter a rejection reason');
      return;
    }

    try {
      const response = await api.patch(`/admin/listings/${id}/reject`, {
        rejectionReason: rejectionReason.trim(),
      });
      const data = response.data;
      
      if (data.success) {
        alert('Listing rejected');
        setShowRejectModal(false);
        setRejectionReason('');
        navigate('/dashboard/admin/listings/pending');
      } else {
        setError(data.message || 'Failed to reject listing');
      }
    } catch (error) {
      console.error('Failed to reject listing:', error);
      setError(error.response?.data?.message || 'Failed to reject listing');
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
    if (!confirm('Are you sure you want to delete this listing?')) return;

    try {
      const response = await api.delete(`/admin/listings/${id}`);
      const data = response.data;
      
      if (data.success) {
        alert('Listing deleted successfully');
        navigate('/dashboard/admin/listings/all');
      } else {
        setError(data.message || 'Failed to delete listing');
      }
    } catch (error) {
      console.error('Failed to delete listing:', error);
      setError(error.response?.data?.message || 'Failed to delete listing');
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
        : 'N/A';
    } else {
      return listing.rentalPrice 
        ? `₹${listing.rentalPrice.toLocaleString()}/${listing.rentalPriceUnit || 'day'}` 
        : 'N/A';
    }
  };

  const getConditionColor = (condition) => {
    const colors = {
      'New': 'bg-green-100 text-green-800',
      'Like New': 'bg-green-100 text-green-800',
      'Good': 'bg-blue-100 text-blue-800',
      'Fair': 'bg-yellow-100 text-yellow-800',
      'Needs Work': 'bg-red-100 text-red-800',
    };
    return colors[condition] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex justify-between items-center">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <svg className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            listing.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
            listing.status === 'approved' ? 'bg-green-100 text-green-800' :
            listing.status === 'rejected' ? 'bg-red-100 text-red-800' :
            listing.status === 'sold' ? 'bg-gray-100 text-gray-800' : 'bg-gray-100 text-gray-800'
          }`}>
            {listing.status.charAt(0).toUpperCase() + listing.status.slice(1)}
          </span>
        </div>

        {/* Vehicle Images */}
        {listing.images && listing.images.length > 0 && (
          <div className="bg-white rounded-lg shadow p-4 mb-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {listing.images.map((img, idx) => (
                <div key={idx} className="aspect-video rounded-lg overflow-hidden">
                  <img 
                    src={img.url} 
                    alt={`Vehicle image ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Vehicle Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {listing.brand} {listing.model} {listing.variant || ''}
              </h1>
              <p className="text-gray-500">{listing.manufacturingYear} • {listing.category} • {listing.listingType === 'sale' ? 'For Sale' : 'For Rent'}</p>
              
              <div className="mt-6 flex items-baseline">
                <span className="text-4xl font-bold text-indigo-600">{formatPrice()}</span>
              </div>
            </div>

            {/* Vehicle Specs */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Vehicle Specifications</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Fuel Type</p>
                  <p className="text-sm text-gray-900">{listing.fuelType}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Transmission</p>
                  <p className="text-sm text-gray-900">{listing.transmission || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Kilometres Driven</p>
                  <p className="text-sm text-gray-900">{listing.kilometresDriven ? `${listing.kilometresDriven.toLocaleString()} km` : 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Condition</p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getConditionColor(listing.condition)}`}>
                    {listing.condition}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Registration Number</p>
                  <p className="text-sm text-gray-900">{listing.registrationNumber || 'N/A'}</p>
                </div>
              </div>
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
                <div>
                  <p className="text-sm font-medium text-gray-500">Name</p>
                  <p className="text-sm text-gray-900">{listing.owner?.name || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Email</p>
                  <p className="text-sm text-gray-900">{listing.owner?.email || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Mobile</p>
                  <p className="text-sm text-gray-900">{listing.owner?.mobile || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Joined</p>
                  <p className="text-sm text-gray-900">{listing.owner?.createdAt ? new Date(listing.owner.createdAt).toLocaleDateString() : 'N/A'}</p>
                </div>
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
                  <div>
                    <p className="text-sm font-medium text-gray-500">Rental Price</p>
                    <p className="text-sm text-gray-900">
                      {listing.rentalPrice ? `₹${listing.rentalPrice.toLocaleString()}/${listing.rentalPriceUnit || 'day'}` : 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Minimum Duration</p>
                    <p className="text-sm text-gray-900">{listing.minimumRentalDuration || 1} {listing.minimumRentalDuration === 1 ? 'day' : 'days'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Security Deposit</p>
                    <p className="text-sm text-gray-900">{listing.securityDeposit ? `₹${listing.securityDeposit.toLocaleString()}` : 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Drive Type</p>
                    <p className="text-sm text-gray-900">{listing.driveType || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Availability</p>
                    <p className="text-sm text-gray-900">{listing.rentalAvailability || 'N/A'}</p>
                  </div>
                  {listing.availableFrom && (
                    <div>
                      <p className="text-sm font-medium text-gray-500">Available From</p>
                      <p className="text-sm text-gray-900">{new Date(listing.availableFrom).toLocaleDateString()}</p>
                    </div>
                  )}
                  {listing.availableUntil && (
                    <div>
                      <p className="text-sm font-medium text-gray-500">Available Until</p>
                      <p className="text-sm text-gray-900">{new Date(listing.availableUntil).toLocaleDateString()}</p>
                    </div>
                  )}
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
                {listing.status === 'pending' && (
                  <>
                    <button
                      onClick={handleApprove}
                      className="w-full btn-primary py-3"
                    >
                      Approve Listing
                    </button>
                    <button
                      onClick={() => setShowRejectModal(true)}
                      className="w-full btn-danger py-3"
                    >
                      Reject Listing
                    </button>
                  </>
                )}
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
                  onClick={handleDelete}
                  className="w-full btn-danger py-2"
                >
                  Delete Listing
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Reject Modal */}
        {showRejectModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={() => setShowRejectModal(false)}></div>
              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
              <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4" id="modal-title">
                    Reject Listing
                  </h3>
                  <div className="space-y-3">
                    <p className="text-sm text-gray-700">
                      Please provide a reason for rejecting this listing:
                    </p>
                    <textarea
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                      rows="4"
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Enter rejection reason..."
                    ></textarea>
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="button"
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={handleReject}
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={() => setShowRejectModal(false)}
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

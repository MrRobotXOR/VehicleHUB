import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

// Status labels for display
const STATUS_LABELS = {
  pending: 'Pending',
  under_review: 'Under Review',
  waiting_for_owner: 'Waiting for Owner',
  waiting_for_customer: 'Waiting for Customer',
  changes_requested: 'Changes Requested',
  accepted_by_owner: 'Accepted by Owner',
  rejected_by_owner: 'Rejected by Owner',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
  completed: 'Completed',
};

// Status styles
const STATUS_STYLES = {
  pending: 'bg-yellow-100 text-yellow-800',
  under_review: 'bg-blue-100 text-blue-800',
  waiting_for_owner: 'bg-purple-100 text-purple-800',
  waiting_for_customer: 'bg-pink-100 text-pink-800',
  changes_requested: 'bg-orange-100 text-orange-800',
  accepted_by_owner: 'bg-cyan-100 text-cyan-800',
  rejected_by_owner: 'bg-red-100 text-red-800',
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-100 text-gray-800',
  completed: 'bg-emerald-100 text-emerald-800',
};

const RentalRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [showChangesModal, setShowChangesModal] = useState(null);

  useEffect(() => {
    fetchRentalRequests();
  }, [filter, pagination.page]);

  const fetchRentalRequests = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('vh_token');
      
      let url = `/api/v1/rental-requests/owner?page=${pagination.page}&limit=${pagination.limit}`;
      if (filter !== 'all') {
        url += `&status=${filter}`;
      }

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to fetch rental requests');
      }

      const data = await response.json();
      setRequests(data.data.rentalRequests || []);
      setPagination(data.data.pagination || {});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (requestId, note = '') => {
    try {
      const token = localStorage.getItem('vh_token');
      const response = await fetch(`/api/v1/rental-requests/${requestId}/accept`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ note }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to accept request');
      }

      setRequests(prev =>
        prev.map(r =>
          r.id === requestId
            ? { ...r, status: 'accepted_by_owner', acceptedAt: new Date().toISOString() }
            : r
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReject = async (requestId, rejectionReason = '') => {
    try {
      const token = localStorage.getItem('vh_token');
      const response = await fetch(`/api/v1/rental-requests/${requestId}/reject`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rejectionReason }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to reject request');
      }

      setRequests(prev =>
        prev.map(r =>
          r.id === requestId
            ? { ...r, status: 'rejected_by_owner', rejectedAt: new Date().toISOString() }
            : r
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRequestChanges = async (requestId, changesRequest) => {
    try {
      const token = localStorage.getItem('vh_token');
      const response = await fetch(`/api/v1/rental-requests/${requestId}/request-changes`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ changesRequest }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to request changes');
      }

      setRequests(prev =>
        prev.map(r =>
          r.id === requestId
            ? { ...r, status: 'waiting_for_customer' }
            : r
        )
      );
      setShowChangesModal(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const getStatusBadge = status => {
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_STYLES[status]}`}>
        {STATUS_LABELS[status] || status.replace(/_/g, ' ')}
      </span>
    );
  };

  const formatDate = dateStr => {
    return dateStr ? format(new Date(dateStr), 'MMM dd, yyyy') : 'N/A';
  };

  const formatDateTime = dateStr => {
    return dateStr ? format(new Date(dateStr), 'MMM dd, yyyy h:mm a') : 'N/A';
  };

  if (loading && requests.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Rental Requests</h1>
        <p className="text-gray-600 mt-1">Manage rental requests for your vehicles</p>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="font-medium text-red-800 hover:text-red-600">
            ✕
          </button>
        </div>
      )}

      <div className="mb-6 flex gap-2 flex-wrap">
        {['all', 'pending', 'under_review', 'waiting_for_owner', 'waiting_for_customer', 'changes_requested', 'accepted_by_owner', 'rejected_by_owner', 'confirmed', 'completed'].map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              filter === status
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {STATUS_LABELS[status] || status.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {requests.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">No rental requests found</div>
          {filter === 'pending' && (
            <p className="text-gray-500">New rental requests will appear here</p>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map(request => (
            <div
              key={request.id}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {request.listing?.brand} {request.listing?.model}
                    </h3>
                    {getStatusBadge(request.status)}
                  </div>

                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex gap-4 flex-wrap">
                      <span><strong>Customer:</strong> {request.customerName}</span>
                      <span><strong>Email:</strong> {request.customerEmail}</span>
                      <span><strong>Phone:</strong> {request.customerPhone}</span>
                    </div>
                    <div className="flex gap-8 flex-wrap">
                      <span><strong>Start:</strong> {formatDate(request.startDate)}</span>
                      <span><strong>End:</strong> {formatDate(request.endDate)}</span>
                      <span><strong>Duration:</strong> {request.rentalDuration} days</span>
                    </div>
                    <div className="flex gap-8 flex-wrap">
                      <span><strong>Daily Rate:</strong> ₹{request.dailyRate}</span>
                      <span><strong>Total:</strong> ₹{request.totalAmount}</span>
                      <span><strong>Deposit:</strong> ₹{request.securityDeposit}</span>
                    </div>
                  </div>

                  {request.message && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700">
                        <strong className="block text-xs text-gray-500 mb-1">Message:</strong>
                        {request.message}
                      </p>
                      {request.specialRequests && (
                        <p className="text-sm text-gray-700 mt-2">
                          <strong className="block text-xs text-gray-500 mb-1">Special Requests:</strong>
                          {request.specialRequests}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="mt-4 text-xs text-gray-500">
                    <span>Submitted: {formatDateTime(request.createdAt)}</span>
                    {request.acceptedAt && <span className="ml-4">Accepted: {formatDateTime(request.acceptedAt)}</span>}
                    {request.rejectedAt && <span className="ml-4">Rejected: {formatDateTime(request.rejectedAt)}</span>}
                    {request.completedAt && <span className="ml-4">Completed: {formatDateTime(request.completedAt)}</span>}
                  </div>

                  {/* Owner Actions */}
                  {['pending', 'under_review', 'waiting_for_owner', 'waiting_for_customer', 'changes_requested'].includes(request.status) && (
                    <div className="mt-4 flex gap-3 flex-wrap">
                      <button
                        onClick={() => handleAccept(request.id)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Accept Request
                      </button>
                      <button
                        onClick={() => handleReject(request.id)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => setShowChangesModal(request.id)}
                        className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                      >
                        Request Changes
                      </button>
                    </div>
                  )}

                  {request.status === 'accepted_by_owner' && (
                    <div className="mt-4 p-3 bg-yellow-50 rounded-lg text-sm">
                      <span className="text-yellow-800 font-medium">✓ Owner Accepted</span>
                      <span className="text-gray-600 ml-2">Waiting for VehicleHub admin confirmation...</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="mt-8 flex justify-center items-center gap-4">
          <button
            onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
            disabled={pagination.page === 1}
            className="px-4 py-2 bg-gray-100 rounded-lg disabled:opacity-50 hover:bg-gray-200"
          >
            Previous
          </button>
          <span className="text-gray-600">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            onClick={() => setPagination(prev => ({ ...prev, page: Math.min(pagination.totalPages, prev.page + 1) }))}
            disabled={pagination.page === pagination.totalPages}
            className="px-4 py-2 bg-gray-100 rounded-lg disabled:opacity-50 hover:bg-gray-200"
          >
            Next
          </button>
        </div>
      )}

      {/* Request Changes Modal */}
      {showChangesModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Request Date Changes</h3>
              <p className="text-sm text-gray-600 mt-1">Ask the customer to provide different dates</p>
            </div>
            <div className="p-6">
              <textarea
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                placeholder="Ex: I'm unavailable on those dates. Can we reschedule?"
                id="changesRequest"
              ></textarea>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setShowChangesModal(null)}
                className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const changesRequest = document.getElementById('changesRequest').value;
                  if (changesRequest.trim()) {
                    handleRequestChanges(showChangesModal, changesRequest);
                  }
                }}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
              >
                Send Request
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RentalRequestsPage;

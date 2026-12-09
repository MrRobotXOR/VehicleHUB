import { useState, useEffect } from 'react';
import { MessageSquare, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '@/services/api';

// Status labels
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

const MyRentalRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 1,
    total: 0,
  });
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(null);
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    fetchRequests();
  }, [pagination.page]);

  const fetchRequests = async () => {
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
      });
      const response = await api.get(`/rental-requests/customer?${params}`);
      const data = response.data;
      
      if (data.success) {
        setRequests(data.data.rentalRequests);
        setPagination(data.data.pagination);
      }    } catch (error) {
      console.error('Failed to fetch rental requests:', error);
      setError(error.response?.data?.message || 'Failed to load rental requests');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRequest = async () => {
    try {
      const response = await api.delete(`/rental-requests/${showCancelModal._id}/cancel`, {
        data: { reason: cancelReason },
      });
      
      if (response.data.success) {
        setRequests(prev =>
          prev.map(r =>
            r._id === showCancelModal._id
              ? { ...r, status: 'cancelled' }
              : r
          )
        );
        setShowCancelModal(null);
        setCancelReason('');
        setSelectedRequest(null);
        setError('');
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to cancel request');
    }
  };

  const getStatusStyle = (status) => {
    return STATUS_STYLES[status] || STATUS_STYLES.pending;
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    });
  };

  const formatDateTime = (dateStr) => {
    return new Date(dateStr).toLocaleString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: 'numeric', minute: 'numeric',
    });
  };

  if (loading && requests.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-7">
        <span className="section-label">Rental Requests</span>
        <h1 className="text-2xl font-bold text-neutral-900">My Rental Requests</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Track your rental requests and view booking status.
        </p>
      </div>

      {error && !selectedRequest && (
        <div className="flex items-start gap-2 p-3 mb-4 bg-red-50 border border-red-200 rounded-lg">
          <MessageSquare className="h-4 w-4 text-danger mt-0.5 flex-shrink-0" />
          <p className="text-sm text-danger">{error}</p>
        </div>
      )}

      {selectedRequest ? (
        <div className="card">
          <button
            onClick={() => setSelectedRequest(null)}
            className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-800 mb-4"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to My Rental Requests
          </button>
          
          <h2 className="text-xl font-semibold text-neutral-900 mb-4">
            {selectedRequest.listing?.brand} {selectedRequest.listing?.model}
          </h2>
          
          {/* Status Badge */}
          <div className="mb-4">
            <p className="text-xs font-medium text-neutral-500 mb-1">Status</p>
            <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusStyle(selectedRequest.status)}`}>
              {STATUS_LABELS[selectedRequest.status] || selectedRequest.status.replace(/_/g, ' ')}
            </span>
          </div>

          {/* Rental Details */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-neutral-50 p-3 rounded-lg">
              <p className="text-[10px] text-neutral-500 uppercase font-medium mb-1">Start Date</p>
              <p className="text-sm text-neutral-900 font-medium">{formatDate(selectedRequest.startDate)}</p>
            </div>
            <div className="bg-neutral-50 p-3 rounded-lg">
              <p className="text-[10px] text-neutral-500 uppercase font-medium mb-1">End Date</p>
              <p className="text-sm text-neutral-900 font-medium">{formatDate(selectedRequest.endDate)}</p>
            </div>
            <div className="bg-neutral-50 p-3 rounded-lg">
              <p className="text-[10px] text-neutral-500 uppercase font-medium mb-1">Duration</p>
              <p className="text-sm text-neutral-900 font-medium">{selectedRequest.rentalDuration} days</p>
            </div>
            <div className="bg-neutral-50 p-3 rounded-lg">
              <p className="text-[10px] text-neutral-500 uppercase font-medium mb-1">Total Amount</p>
              <p className="text-sm text-neutral-900 font-medium">
                ₹{selectedRequest.totalAmount.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="bg-neutral-50 p-3 rounded-lg">
              <p className="text-[10px] text-neutral-500 uppercase font-medium mb-1">Daily Rate</p>
              <p className="text-sm text-neutral-900 font-medium">
                ₹{selectedRequest.dailyRate.toLocaleString('en-IN')}/day
              </p>
            </div>
            <div className="bg-neutral-50 p-3 rounded-lg">
              <p className="text-[10px] text-neutral-500 uppercase font-medium mb-1">Security Deposit</p>
              <p className="text-sm text-neutral-900 font-medium">
                ₹{selectedRequest.securityDeposit.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {/* Message */}
          {selectedRequest.message && (
            <div className="mb-4">
              <p className="text-xs font-medium text-neutral-500 mb-1">Customer Message</p>
              <p className="text-sm text-neutral-700 bg-neutral-50 p-3 rounded-lg">
                {selectedRequest.message}
              </p>
            </div>
          )}

          {/* Special Requests */}
          {selectedRequest.specialRequests && (
            <div className="mb-4">
              <p className="text-xs font-medium text-neutral-500 mb-1">Special Requests</p>
              <p className="text-sm text-neutral-700 bg-neutral-50 p-3 rounded-lg">
                {selectedRequest.specialRequests}
              </p>
            </div>
          )}

          {/* Status History */}
          <div className="mb-4">
            <p className="text-xs font-medium text-neutral-500 mb-2">Request Timeline</p>
            <div className="space-y-3">
              {selectedRequest.statusHistory && selectedRequest.statusHistory.length > 0 ? (
                selectedRequest.statusHistory.map((history, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className={`h-2.5 w-2.5 rounded-full mt-1.5 flex-shrink-0 ${
                      STATUS_STYLES[history.status]?.replace('text-', 'bg-')?.replace('100', '600') || 'bg-gray-400'
                    }`}></div>
                    <div>
                      <p className="text-sm font-medium text-neutral-900">
                        {STATUS_LABELS[history.status] || history.status.replace(/_/g, ' ')}
                      </p>
                      <p className="text-xs text-neutral-500">{history.note}</p>
                      <p className="text-[10px] text-neutral-400 mt-0.5">
                        {formatDateTime(history.updatedAt)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-neutral-400 italic">
                  No timeline available.
                </p>
              )}
            </div>
          </div>

          {/* Actions */}
          {['pending', 'under_review', 'waiting_for_owner', 'waiting_for_customer', 'changes_requested', 'accepted_by_owner'].includes(selectedRequest.status) && (
            <div className="pt-4 border-t border-neutral-200">
              <button
              onClick={() => setShowCancelModal({ _id: selectedRequest._id })}                className="text-sm text-red-600 hover:text-red-800 font-medium"
              >
                Cancel Request
              </button>
            </div>
          )}
        </div>
      ) : requests.length === 0 ? (
        <div className="card p-16 text-center">
          <MessageSquare className="h-10 w-10 text-neutral-200 mx-auto mb-3" strokeWidth={1} />
          <p className="text-sm font-medium text-neutral-600 mb-1">No rental requests yet</p>
          <p className="text-xs text-neutral-400">
            When you submit a rental request, it will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => (
            <div key={request._id} className="card">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="h-20 w-28 rounded bg-neutral-100 overflow-hidden">
                    {request.listing?.images?.[0]?.url ? (
                      <img
                        src={request.listing.images[0].url}
                        alt=""
                        className="h-full w-full object-cover"
                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center">
                        <MessageSquare className="h-5 w-5 text-neutral-300" />
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-start gap-2 mb-2">
                    <h3 className="text-sm font-semibold text-neutral-900">
                      {request.listing?.brand} {request.listing?.model}
                    </h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusStyle(request.status)}`}>
                      {STATUS_LABELS[request.status] || request.status.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <p className="text-xs text-neutral-500 mb-3">
                    {formatDate(request.startDate)} → {formatDate(request.endDate)}
                  </p>

                  <div className="mb-3">
                    <p className="text-sm font-medium text-neutral-700">Original Message</p>
                    <p className="text-xs text-neutral-600 line-clamp-2 mt-1">
                      {request.message}
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedRequest(request)}
                    className="text-sm text-brand-600 hover:text-brand-700 font-medium"
                  >
                    View Details →
                  </button>
                </div>
              </div>
            </div>
          ))}

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => setPagination(p => ({ ...p, page: Math.max(1, p.page - 1) }))}
                disabled={pagination.page === 1}
                className="btn-secondary btn-sm px-2.5"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  onClick={() => setPagination(p => ({ ...p, page: pageNum }))}
                  className={`w-8 h-8 text-sm rounded font-medium transition-colors ${
                    pageNum === pagination.page 
                      ? 'bg-brand-600 text-white' 
                      : 'text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
              <button
                onClick={() => setPagination(p => ({ ...p, page: Math.min(pagination.totalPages, p.page + 1) }))}
                disabled={pagination.page === pagination.totalPages}
                className="btn-secondary btn-sm px-2.5"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Cancel Request Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Cancel Rental Request</h3>
              <p className="text-sm text-gray-600 mt-1">
                Are you sure you want to cancel this request?
              </p>
            </div>
            <div className="p-6">
              <textarea
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 min-h-[80px]"
                placeholder="Optional: Enter reason for cancellation..."
                value={cancelReason}
                onChange={e => setCancelReason(e.target.value)}
              ></textarea>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowCancelModal(null);
                  setCancelReason('');
                }}
                className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleCancelRequest}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyRentalRequestsPage;

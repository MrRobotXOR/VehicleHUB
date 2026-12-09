import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import api from '@/services/api';

const STATUS_LABELS = {
  pending:              'Pending',
  under_review:         'Under Review',
  waiting_for_owner:    'Waiting for Owner',
  waiting_for_customer: 'Waiting for Customer',
  changes_requested:    'Changes Requested',
  accepted_by_owner:    'Accepted by Owner',
  rejected_by_owner:    'Rejected by Owner',
  confirmed:            'Confirmed',
  cancelled:            'Cancelled',
  completed:            'Completed',
};

const STATUS_STYLES = {
  pending:              'bg-yellow-100 text-yellow-800',
  under_review:         'bg-blue-100 text-blue-800',
  waiting_for_owner:    'bg-purple-100 text-purple-800',
  waiting_for_customer: 'bg-pink-100 text-pink-800',
  changes_requested:    'bg-orange-100 text-orange-800',
  accepted_by_owner:    'bg-cyan-100 text-cyan-800',
  rejected_by_owner:    'bg-red-100 text-red-800',
  confirmed:            'bg-green-100 text-green-800',
  cancelled:            'bg-gray-100 text-gray-800',
  completed:            'bg-emerald-100 text-emerald-800',
};

const RentalRequestsPage = () => {
  const [requests, setRequests]       = useState([]);
  const [loading, setLoading]         = useState(true);
  const [filter, setFilter]           = useState('all');
  const [error, setError]             = useState(null);
  const [pagination, setPagination]   = useState({ page: 1, limit: 10, totalPages: 1 });
  const [showChangesModal, setShowChangesModal] = useState(null);
  const [changesText, setChangesText] = useState('');

  useEffect(() => {
    fetchRentalRequests();
  }, [filter, pagination.page]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchRentalRequests = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page:  pagination.page,
        limit: pagination.limit,
        ...(filter !== 'all' && { status: filter }),
      });
      const response = await api.get(`/rental-requests/owner?${params}`);
      const data = response.data;
      setRequests(data.data.rentalRequests || []);
      setPagination(data.data.pagination   || {});
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch rental requests');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (requestId) => {
    try {
      await api.patch(`/rental-requests/${requestId}/accept`);
      setRequests(prev =>
        prev.map(r => r._id === requestId ? { ...r, status: 'accepted_by_owner' } : r)
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to accept request');
    }
  };

  const handleReject = async (requestId) => {
    const reason = prompt('Enter reason for rejection (optional):') ?? '';
    try {
      await api.patch(`/rental-requests/${requestId}/reject`, { rejectionReason: reason });
      setRequests(prev =>
        prev.map(r => r._id === requestId ? { ...r, status: 'rejected_by_owner' } : r)
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject request');
    }
  };

  const handleRequestChanges = async (requestId) => {
    if (!changesText.trim()) return;
    try {
      await api.patch(`/rental-requests/${requestId}/request-changes`, {
        changesRequest: changesText.trim(),
      });
      setRequests(prev =>
        prev.map(r => r._id === requestId ? { ...r, status: 'waiting_for_customer' } : r)
      );
      setShowChangesModal(null);
      setChangesText('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to request changes');
    }
  };

  const getStatusBadge = (status) => (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_STYLES[status] || 'bg-gray-100 text-gray-800'}`}>
      {STATUS_LABELS[status] || status.replace(/_/g, ' ')}
    </span>
  );

  const fmt = (d) => d ? format(new Date(d), 'MMM dd, yyyy') : 'N/A';
  const fmtDt = (d) => d ? format(new Date(d), 'MMM dd, yyyy h:mm a') : 'N/A';

  if (loading && requests.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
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
          <button onClick={() => setError(null)} className="font-medium hover:text-red-900">✕</button>
        </div>
      )}

      {/* Filter tabs */}
      <div className="mb-6 flex gap-2 flex-wrap">
        {Object.keys(STATUS_LABELS).concat(['all']).map(status => (
          <button
            key={status}
            onClick={() => { setFilter(status); setPagination(p => ({ ...p, page: 1 })); }}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              filter === status ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {STATUS_LABELS[status] || 'All'}
          </button>
        ))}
      </div>

      {requests.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No rental requests found.</div>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => (
            <div key={request._id} className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900">
                  {request.listing?.brand} {request.listing?.model}
                </h3>
                {getStatusBadge(request.status)}
              </div>

              <div className="space-y-1 text-sm text-gray-600">
                <div className="flex gap-4 flex-wrap">
                  <span><strong>Customer:</strong> {request.customerName}</span>
                  <span><strong>Email:</strong> {request.customerEmail}</span>
                  {request.customerPhone && <span><strong>Phone:</strong> {request.customerPhone}</span>}
                </div>
                <div className="flex gap-8 flex-wrap">
                  <span><strong>Start:</strong> {fmt(request.startDate)}</span>
                  <span><strong>End:</strong> {fmt(request.endDate)}</span>
                  <span><strong>Duration:</strong> {request.rentalDuration} days</span>
                </div>
                <div className="flex gap-8 flex-wrap">
                  <span><strong>Daily Rate:</strong> ₹{request.dailyRate}</span>
                  <span><strong>Total:</strong> ₹{request.totalAmount}</span>
                  {request.securityDeposit > 0 && <span><strong>Deposit:</strong> ₹{request.securityDeposit}</span>}
                </div>
              </div>

              {request.message && (
                <div className="mt-3 p-3 bg-gray-50 rounded-lg text-sm text-gray-700">
                  <strong className="block text-xs text-gray-500 mb-1">Message:</strong>
                  {request.message}
                </div>
              )}

              <div className="mt-3 text-xs text-gray-400">
                Submitted: {fmtDt(request.createdAt)}
                {request.acceptedAt && <span className="ml-4">Accepted: {fmtDt(request.acceptedAt)}</span>}
                {request.rejectedAt && <span className="ml-4">Rejected: {fmtDt(request.rejectedAt)}</span>}
              </div>

              {['pending', 'under_review', 'waiting_for_owner', 'waiting_for_customer', 'changes_requested'].includes(request.status) && (
                <div className="mt-4 flex gap-3 flex-wrap">
                  <button onClick={() => handleAccept(request._id)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm">
                    Accept
                  </button>
                  <button onClick={() => handleReject(request._id)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm">
                    Reject
                  </button>
                  <button onClick={() => { setShowChangesModal(request._id); setChangesText(''); }}
                    className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 text-sm">
                    Request Changes
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="mt-8 flex justify-center items-center gap-4">
          <button
            onClick={() => setPagination(p => ({ ...p, page: Math.max(1, p.page - 1) }))}
            disabled={pagination.page === 1}
            className="px-4 py-2 bg-gray-100 rounded-lg disabled:opacity-50 hover:bg-gray-200"
          >Previous</button>
          <span className="text-sm text-gray-600">Page {pagination.page} of {pagination.totalPages}</span>
          <button
            onClick={() => setPagination(p => ({ ...p, page: Math.min(p.totalPages, p.page + 1) }))}
            disabled={pagination.page === pagination.totalPages}
            className="px-4 py-2 bg-gray-100 rounded-lg disabled:opacity-50 hover:bg-gray-200"
          >Next</button>
        </div>
      )}

      {/* Request Changes Modal */}
      {showChangesModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Request Date Changes</h3>
              <p className="text-sm text-gray-600 mt-1">Ask the customer to provide different dates.</p>
            </div>
            <div className="p-6">
              <textarea
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
                placeholder="e.g. I'm unavailable on those dates. Can we reschedule?"
                value={changesText}
                onChange={(e) => setChangesText(e.target.value)}
              />
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button onClick={() => setShowChangesModal(null)}
                className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
              <button onClick={() => handleRequestChanges(showChangesModal)}
                disabled={!changesText.trim()}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50">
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

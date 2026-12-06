import { useState, useEffect } from 'react';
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

const AdminRentalRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    totalPages: 1,
  });
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [error, setError] = useState(null);
  const [messageToOwner, setMessageToOwner] = useState('');

  useEffect(() => {
    fetchRentalRequests();
  }, [filter, pagination.page, search]);

  const fetchRentalRequests = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('vh_token');
      
      let url = `/api/v1/admin/rental-requests?page=${pagination.page}&limit=${pagination.limit}`;
      if (filter !== 'all') url += `&status=${filter}`;
      if (search) url += `&q=${encodeURIComponent(search)}`;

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

  const handleSendMessageToOwner = async (requestId) => {
    try {
      const token = localStorage.getItem('vh_token');
      if (!messageToOwner.trim()) {
        setError('Please enter a message');
        return;
      }
      const response = await fetch(`/api/v1/admin/rental-requests/${requestId}/message-to-owner`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: messageToOwner }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to send message');
      }

      alert('Message sent to owner successfully');
      setMessageToOwner('');
      fetchRentalRequests();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAdminConfirm = async (requestId) => {
    try {
      const token = localStorage.getItem('vh_token');
      const response = await fetch(`/api/v1/admin/rental-requests/${requestId}/confirm`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to confirm request');
      }

      setRequests(prev =>
        prev.map(r =>
          r.id === requestId ? { ...r, status: 'confirmed' } : r
        )
      );
      setSelectedRequest(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAdminReject = async (requestId) => {
    try {
      const token = localStorage.getItem('vh_token');
      const rejectionReason = prompt('Enter rejection reason:');
      if (!rejectionReason) return;

      const response = await fetch(`/api/v1/admin/rental-requests/${requestId}/reject`, {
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
          r.id === requestId ? { ...r, status: 'rejected_by_owner' } : r
        )
      );
      setSelectedRequest(null);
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
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Rental Request Management</h1>
        <p className="text-gray-600 mt-1">Admin coordination center for rental requests</p>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="font-medium text-red-800 hover:text-red-600">
            ✕
          </button>
        </div>
      )}

      <div className="mb-6 flex gap-4 flex-wrap">
        <input
          type="text"
          placeholder="Search by customer, email, phone, or vehicle..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="under_review">Under Review</option>
          <option value="waiting_for_owner">Waiting for Owner</option>
          <option value="waiting_for_customer">Waiting for Customer</option>
          <option value="changes_requested">Changes Requested</option>
          <option value="accepted_by_owner">Accepted by Owner</option>
          <option value="rejected_by_owner">Rejected</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {requests.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">No rental requests found</div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full bg-white border border-gray-200 rounded-lg">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Request ID</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Customer</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Vehicle</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Dates</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Amount</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {requests.map(request => (
                <tr key={request.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900">#{request.id}</td>
                  <td className="px-4 py-3 text-sm">
                    <div className="font-medium text-gray-900">{request.customerName}</div>
                    <div className="text-gray-500 text-xs">{request.customerEmail}</div>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="font-medium text-gray-900">
                      {request.listing?.brand} {request.listing?.model}
                    </div>
                    <div className="text-gray-500 text-xs">
                      Owner: {request.vehicleOwner?.name || 'Unknown'}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div>{formatDate(request.startDate)} → {formatDate(request.endDate)}</div>
                    <div className="text-gray-500 text-xs">{request.rentalDuration} days</div>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="font-medium text-gray-900">₹{request.totalAmount}</div>
                    <div className="text-gray-500 text-xs">₹{request.dailyRate}/day</div>
                  </td>
                  <td className="px-4 py-3">{getStatusBadge(request.status)}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2 flex-wrap">
                      <button
                        onClick={() => setSelectedRequest(request)}
                        className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                      >
                        View
                      </button>
                      {['pending', 'under_review', 'waiting_for_owner', 'waiting_for_customer'].includes(request.status) && (
                        <button
                          onClick={() => setMessageToOwner(`Requesting review for request #${request.id}`)}
                          className="text-gray-600 hover:text-gray-800 font-medium text-sm"
                        >
                          Message
                        </button>
                      )}
                      {request.status === 'accepted_by_owner' && (
                        <button
                          onClick={() => handleAdminConfirm(request.id)}
                          className="text-green-600 hover:text-green-800 font-medium text-sm"
                        >
                          Confirm
                        </button>
                      )}
                      {['pending', 'under_review', 'waiting_for_owner', 'waiting_for_customer', 'changes_requested', 'accepted_by_owner'].includes(request.status) && (
                        <button
                          onClick={() => handleAdminReject(request.id)}
                          className="text-red-600 hover:text-red-800 font-medium text-sm"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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

      {selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">Rental Request Details</h2>
              <button onClick={() => setSelectedRequest(null)} className="text-gray-400 hover:text-gray-600">
                ✕
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Customer Information</h3>
                <div className="space-y-1 text-sm">
                  <p>Name: {selectedRequest.customerName}</p>
                  <p>Email: {selectedRequest.customerEmail}</p>
                  <p>Phone: {selectedRequest.customerPhone}</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Vehicle Information</h3>
                <div className="space-y-1 text-sm">
                  <p>
                    {selectedRequest.listing?.brand} {selectedRequest.listing?.model}
                    {selectedRequest.listing?.variant && ` (${selectedRequest.listing?.variant})`}
                  </p>
                  <p>
                    Year: {selectedRequest.listing?.manufacturingYear}
                    <span className="mx-2">•</span>
                    Category: {selectedRequest.listing?.category}
                  </p>
                  <p>Owner: {selectedRequest.vehicleOwner?.name}</p>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Rental Details</h3>
                <div className="space-y-1 text-sm">
                  <p>
                    Start: {formatDate(selectedRequest.startDate)} | End: {formatDate(selectedRequest.endDate)}
                  </p>
                  <p>Duration: {selectedRequest.rentalDuration} days</p>
                  <p>Daily Rate: ₹{selectedRequest.dailyRate}</p>
                  <p>Total Amount: ₹{selectedRequest.totalAmount}</p>
                  <p>Security Deposit: ₹{selectedRequest.securityDeposit}</p>
                </div>
              </div>

              {selectedRequest.message && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Customer Message</h3>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedRequest.message}</p>
                </div>
              )}

              {selectedRequest.specialRequests && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Special Requests</h3>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedRequest.specialRequests}</p>
                </div>
              )}

              {selectedRequest.listing?.rentalTerms && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Rental Terms</h3>
                  <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded-lg">{selectedRequest.listing.rentalTerms}</p>
                </div>
              )}

              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Status History</h3>
                <div className="space-y-2 text-sm">
                  {selectedRequest.statusHistory?.map((history, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <span className="text-gray-400">•</span>
                      <div>
                        <span className="font-medium">{STATUS_LABELS[history.status] || history.status.replace(/_/g, ' ')}</span>
                        <span className="text-gray-500 ml-2">({formatDateTime(history.updatedAt)})</span>
                        {history.note && <span className="block text-gray-600">{history.note}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Admin Actions */}
              {['pending', 'under_review', 'waiting_for_owner', 'waiting_for_customer', 'changes_requested', 'accepted_by_owner'].includes(selectedRequest.status) && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">Admin Actions</h4>
                  
                  {selectedRequest.status === 'pending' && (
                    <p className="text-sm text-gray-600 mb-2">
                      Request is pending review. Send a message to owner or start review.
                    </p>
                  )}

                  <div className="space-y-3">
                    <div className="flex gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Message to owner..."
                        value={messageToOwner}
                        onChange={e => setMessageToOwner(e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
                      />
                      <button
                        onClick={() => handleSendMessageToOwner(selectedRequest.id)}
                        className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                      >
                        Send
                      </button>
                    </div>

                    <div className="flex gap-2 flex-wrap">
                      <button
                        onClick={() => handleAdminConfirm(selectedRequest.id)}
                        className="px-3 py-1 bg-green-100 text-green-800 rounded hover:bg-green-200 text-sm"
                      >
                        Confirm Booking
                      </button>
                      <button
                        onClick={() => handleAdminReject(selectedRequest.id)}
                        className="px-3 py-1 bg-red-100 text-red-800 rounded hover:bg-red-200 text-sm"
                      >
                        Reject Request
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {selectedRequest.status === 'accepted_by_owner' && (
                <div className="bg-yellow-50 p-4 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    <strong>Note:</strong> Owner has accepted this request. Please confirm availability and finalize the booking.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRentalRequestsPage;

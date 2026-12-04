import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '@/services/api';

const AdminEnquiryDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [enquiry, setEnquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showTimeline, setShowTimeline] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [newNote, setNewNote] = useState('');
  const [messageRecipient, setMessageRecipient] = useState('customer');

  useEffect(() => {
    fetchEnquiry();
  }, [id]);

  const fetchEnquiry = async () => {
    try {
      const response = await api.get(`/admin/enquiries/${id}`);
      const data = response.data;
      
      if (data.success) {
        setEnquiry(data.data.enquiry);
      }
    } catch (error) {
      console.error('Failed to fetch enquiry:', error);
      setError(error.response?.data?.message || 'Failed to load enquiry');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) {
      alert('Please enter a message');
      return;
    }

    try {
      const response = await api.post(`/admin/enquiries/${id}/messages`, {
        content: newMessage.trim(),
        recipientType: messageRecipient,
        channel: 'email',
      });
      const data = response.data;
      
      if (data.success) {
        setEnquiry(data.data.enquiry);
        setNewMessage('');
      } else {
        setError(data.message || 'Failed to send message');
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      setError(error.response?.data?.message || 'Failed to send message');
    }
  };

  const handleAddNote = async () => {
    if (!newNote.trim()) {
      alert('Please enter a note');
      return;
    }

    try {
      const response = await api.post(`/admin/enquiries/${id}/internal-notes`, {
        note: newNote.trim(),
      });
      const data = response.data;
      
      if (data.success) {
        setEnquiry(data.data.enquiry);
        setNewNote('');
      } else {
        setError(data.message || 'Failed to add note');
      }
    } catch (error) {
      console.error('Failed to add note:', error);
      setError(error.response?.data?.message || 'Failed to add note');
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      const response = await api.patch(`/admin/enquiries/${id}/status`, {
        status: newStatus,
      });
      const data = response.data;
      
      if (data.success) {
        setEnquiry(data.data.enquiry);
      } else {
        setError(data.message || 'Failed to update status');
      }
    } catch (error) {
      console.error('Failed to update status:', error);
      setError(error.response?.data?.message || 'Failed to update status');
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
            onClick={() => navigate('/dashboard/admin/enquiries/inbox')}
            className="btn-primary"
          >
            Back to Inbox
          </button>
        </div>
      </div>
    );
  }

  if (!enquiry) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 text-lg">Enquiry not found</p>
      </div>
    );
  }

  const getStatusOptions = (currentStatus) => {
    const options = {
      new: ['in_progress', 'waiting_for_owner', 'waiting_for_customer', 'rejected', 'cancelled'],
      in_progress: ['waiting_for_owner', 'waiting_for_customer', 'interested', 'negotiation', 'completed', 'rejected', 'cancelled'],
      waiting_for_owner: ['waiting_for_customer', 'in_progress', 'interested', 'negotiation', 'completed', 'rejected', 'cancelled'],
      waiting_for_customer: ['in_progress', 'waiting_for_owner', 'interested', 'negotiation', 'completed', 'rejected', 'cancelled'],
      interested: ['negotiation', 'completed', 'rejected', 'cancelled'],
      negotiation: ['completed', 'rejected', 'cancelled'],
      completed: [],
      rejected: [],
      cancelled: [],
    };
    return options[currentStatus] || [];
  };

  const formatPrice = (amount, currency = 'USD') =>
    new Intl.NumberFormat('en-US', {
      style: 'currency', currency, maximumFractionDigits: 0,
    }).format(amount);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex justify-between items-center">
          <button
            onClick={() => navigate('/dashboard/admin/enquiries/inbox')}
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <svg className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Inbox
          </button>
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            enquiry.status === 'new' ? 'bg-blue-100 text-blue-800' :
            enquiry.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
            enquiry.status === 'waiting_for_owner' ? 'bg-purple-100 text-purple-800' :
            enquiry.status === 'waiting_for_customer' ? 'bg-orange-100 text-orange-800' :
            enquiry.status === 'completed' ? 'bg-green-100 text-green-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {enquiry.status.replace('_', ' ')}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Customer & Vehicle Info */}
          <div className="space-y-6">
            {/* Customer Info */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Customer Information</h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-500">Name</p>
                  <p className="text-sm text-gray-900">{enquiry.customerName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Email</p>
                  <p className="text-sm text-gray-900">{enquiry.customerEmail}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Phone</p>
                  <p className="text-sm text-gray-900">{enquiry.customerPhone || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Preferred Contact</p>
                  <p className="text-sm text-gray-900">{enquiry.preferredContactMethod}</p>
                </div>
                {enquiry.customer && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Registered User</p>
                    <p className="text-sm text-gray-900">Yes - {enquiry.customer.name}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Vehicle Info */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Vehicle Information</h2>
              {enquiry.vehicle && (
                <>
                  <div className="flex gap-4 mb-4">
                    <div className="h-20 w-20 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={enquiry.vehicle.images?.[0]?.url}
                        alt={enquiry.vehicle.brand}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">
                        {enquiry.vehicle.brand} {enquiry.vehicle.model}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {enquiry.vehicle.year} • {enquiry.vehicle.category}
                      </p>
                      <p className="text-sm text-gray-500">
                        Status: {enquiry.vehicle.status}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-500">
                      {enquiry.enquiryType === 'buy' 
                        ? `Selling Price: ${formatPrice(enquiry.vehicle.sellingPrice)}`
                        : `Rental Price: ${formatPrice(enquiry.vehicle.rentalPrice)}/${enquiry.vehicle.rentalPriceUnit || 'day'}`
                      }
                    </p>
                    <p className="text-sm text-gray-500">
                      {enquiry.vehicle.location?.display || enquiry.vehicle.location?.city || 'N/A'}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Right Column - Enquiry & Owner Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Enquiry Details */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Enquiry Details</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Type</p>
                    <p className="text-sm text-gray-900 uppercase">{enquiry.enquiryType}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Priority</p>
                    <p className="text-sm text-gray-900 uppercase">{enquiry.priority}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Assigned Admin</p>
                    <p className="text-sm text-gray-900">
                      {enquiry.assignedAdmin ? 'Yes' : 'Unassigned'}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-500">Original Message</p>
                  <div className="mt-2 p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700 whitespace-pre-line">{enquiry.message}</p>
                  </div>
                </div>

                {enquiry.preferredStartDate && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Preferred Start Date</p>
                    <p className="text-sm text-gray-900">
                      {new Date(enquiry.preferredStartDate).toLocaleDateString()}
                    </p>
                  </div>
                )}
                {enquiry.preferredEndDate && (
                  <div>
                    <p className="text-sm font-medium text-gray-500">Preferred End Date</p>
                    <p className="text-sm text-gray-900">
                      {new Date(enquiry.preferredEndDate).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Owner Info */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Vehicle Owner</h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-500">Name</p>
                  <p className="text-sm text-gray-900">{enquiry.vehicleOwner?.name || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Email</p>
                  <p className="text-sm text-gray-900">{enquiry.vehicleOwner?.email || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Status Actions */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Status Management</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Update Status</label>
                  <div className="flex flex-wrap gap-2">
                    {getStatusOptions(enquiry.status).map((status) => (
                      <button
                        key={status}
                        onClick={() => handleStatusChange(status)}
                        className="px-3 py-1.5 rounded-md text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50"
                      >
                        {status.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status History</label>
                  <div className="space-y-2">
                    {enquiry.statusHistory.map((history, idx) => (
                      <div key={idx} className="text-sm text-gray-600">
                        <span className="font-medium text-gray-900">{history.status.replace('_', ' ')}</span>
                        <span className="text-gray-400 mx-2">•</span>
                        <span className="text-gray-500">{new Date(history.updatedAt).toLocaleString()}</span>
                        {history.note && (
                          <>
                            <span className="text-gray-400 mx-2">•</span>
                            <span className="text-gray-600 italic">"{history.note}"</span>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Communication Workspace */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Communication</h2>
              <div className="space-y-4">
                {/* Send Message */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Send Message</label>
                  <div className="flex gap-2 mb-2">
                    <select
                      value={messageRecipient}
                      onChange={(e) => setMessageRecipient(e.target.value)}
                      className="block w-40 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    >
                      <option value="customer">To Customer</option>
                      <option value="owner">To Owner</option>
                    </select>
                  </div>
                  <textarea
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    rows={3}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="Enter your message..."
                  ></textarea>
                  <button
                    onClick={handleSendMessage}
                    className="mt-2 btn-primary"
                  >
                    Send Message
                  </button>
                </div>

                {/* Add Note */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Add Internal Note</label>
                  <textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    rows={3}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="Add internal note (visible to admins only)..."
                  ></textarea>
                  <button
                    onClick={handleAddNote}
                    className="mt-2 btn-secondary"
                  >
                    Add Note
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminEnquiryDetailPage;

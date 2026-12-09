import { useState, useEffect } from 'react';
import { MessageSquare, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '@/services/api';
import StatusBadge from '@/components/ui/StatusBadge';
import Spinner from '@/components/ui/Spinner';

const MyEnquiriesPage = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 1,
    total: 0,
  });
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);

  useEffect(() => {
    fetchEnquiries();
  }, [pagination.page]);

  const fetchEnquiries = async () => {
    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
      });
      const response = await api.get(`/enquiries/my-enquiries?${params}`);
      const data = response.data;
      
      if (data.success) {
        setEnquiries(data.data.enquiries);
        setPagination(data.data.pagination);
      }
    } catch (error) {
      console.error('Failed to fetch enquiries:', error);
      setError(error.response?.data?.message || 'Failed to load enquiries');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      new: 'text-blue-600 bg-blue-50',
      in_progress: 'text-yellow-600 bg-yellow-50',
      waiting_for_owner: 'text-purple-600 bg-purple-50',
      waiting_for_customer: 'text-orange-600 bg-orange-50',
      interested: 'text-green-600 bg-green-50',
      negotiation: 'text-indigo-600 bg-indigo-50',
      completed: 'text-green-600 bg-green-50',
      rejected: 'text-red-600 bg-red-50',
      cancelled: 'text-gray-600 bg-gray-50',
    };
    return colors[status] || 'text-gray-600 bg-gray-50';
  };

  const handleViewEnquiry = async (enquiryId) => {
    try {
      const response = await api.get(`/enquiries/${enquiryId}`);
      const data = response.data;
      
      if (data.success) {
        setSelectedEnquiry(data.data.enquiry);
      }
    } catch (error) {
      console.error('Failed to fetch enquiry:', error);
      setError(error.response?.data?.message || 'Failed to load enquiry details');
    }
  };

  if (loading && enquiries.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-7">
        <span className="section-label">Enquiries</span>
        <h1 className="text-2xl font-bold text-neutral-900">My Enquiries</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Track your vehicle enquiries and respond to updates.
        </p>
      </div>

      {error && !selectedEnquiry && (
        <div className="flex items-start gap-2 p-3 mb-4 bg-red-50 border border-red-200 rounded-lg">
          <MessageSquare className="h-4 w-4 text-danger mt-0.5 flex-shrink-0" />
          <p className="text-sm text-danger">{error}</p>
        </div>
      )}

      {selectedEnquiry ? (
        <div className="card">
          <button
            onClick={() => setSelectedEnquiry(null)}
            className="flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-800 mb-4"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to My Enquiries
          </button>
          
          <h2 className="text-xl font-semibold text-neutral-900 mb-4">
            {selectedEnquiry.vehicle?.brand} {selectedEnquiry.vehicle?.model}
          </h2>
          
          <div className="mb-4">
            <p className="text-xs font-medium text-neutral-500">Status</p>
            <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedEnquiry.status)}`}>
              {selectedEnquiry.status.replace('_', ' ')}
            </span>
          </div>

          <div className="mb-4">
            <p className="text-xs font-medium text-neutral-500 mb-1">Original Message</p>
            <p className="text-sm text-neutral-700">{selectedEnquiry.message}</p>
          </div>

          <div className="mb-4">
            <p className="text-xs font-medium text-neutral-500 mb-2">Communication Timeline</p>
            <div className="space-y-4">
              {selectedEnquiry.messages && selectedEnquiry.messages.length > 0 ? (
                selectedEnquiry.messages.map((msg, idx) => (
                  <div key={idx} className={`p-3 rounded-lg ${
                    msg.recipientType === 'owner' 
                      ? 'bg-neutral-50 border border-neutral-200' 
                      : 'bg-white border border-neutral-200'
                  }`}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-medium text-neutral-600">
                        {msg.recipientType === 'owner' ? 'VehicleHub' : 
                         msg.recipientType === 'internal' ? 'Admin (Internal)' : 
                         msg.recipientType === 'customer' ? 'You' : 'System'}
                      </span>
                      <span className="text-[10px] text-neutral-400">
                        {new Date(msg.sentAt).toLocaleDateString()} {new Date(msg.sentAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-sm text-neutral-800">{msg.content}</p>
                    {msg.channel !== 'in_app' && (
                      <p className="text-[10px] text-neutral-400 mt-2">
                        Channel: {msg.channel}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-sm text-neutral-400 italic">
                  No communication yet. You will be notified when the admin responds.
                </p>
              )}
            </div>
          </div>
        </div>
      ) : enquiries.length === 0 ? (
        <div className="card p-16 text-center">
          <MessageSquare className="h-10 w-10 text-neutral-200 mx-auto mb-3" strokeWidth={1} />
          <p className="text-sm font-medium text-neutral-600 mb-1">No enquiries yet</p>
          <p className="text-xs text-neutral-400">
            When you enquire about a vehicle, it will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((enquiry) => (
            <div key={enquiry._id} className="card">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="h-20 w-28 rounded bg-neutral-100 overflow-hidden">
                    {enquiry.vehicle?.images?.[0]?.url ? (
                      <img
                        src={enquiry.vehicle.images[0].url}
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
                      {enquiry.vehicle?.brand} {enquiry.vehicle?.model}
                    </h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(enquiry.status)}`}>
                      {enquiry.status.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-neutral-500 uppercase">{enquiry.enquiryType}</span>
                  </div>

                  <p className="text-xs text-neutral-500 mb-3">
                    Submitted on {new Date(enquiry.createdAt).toLocaleDateString()}
                  </p>

                  <div className="mb-3">
                    <p className="text-sm font-medium text-neutral-700">Original Message</p>
                    <p className="text-xs text-neutral-600 line-clamp-2 mt-1">
                      {enquiry.message}
                    </p>
                  </div>

                  <button
                    onClick={() => handleViewEnquiry(enquiry._id)}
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
    </div>
  );
};

export default MyEnquiriesPage;

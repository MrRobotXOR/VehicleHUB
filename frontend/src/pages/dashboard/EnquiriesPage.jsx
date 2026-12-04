import { MessageSquare, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

const EnquiriesPage = () => (
  <div>
    <div className="mb-7">
      <span className="section-label">Enquiries</span>
      <h1 className="text-2xl font-bold text-neutral-900">My Enquiries</h1>
      <p className="text-sm text-neutral-500 mt-1">
        Enquiries about your listings will appear here.
      </p>
    </div>

    <div className="card p-16 text-center max-w-md">
      <MessageSquare className="h-10 w-10 text-neutral-200 mx-auto mb-3" strokeWidth={1} />
      <p className="text-sm font-medium text-neutral-600 mb-1">Enquiries coming soon</p>
      <p className="text-xs text-neutral-400 mb-6">
        The enquiry management system will be available in a future phase.
        When a buyer enquires about your listing, it will appear here.
      </p>
      <Link to="/dashboard/admin/enquiries/inbox" className="btn-primary btn-sm">
        <Shield className="h-3.5 w-3.5" />
        Go to Admin Enquiry Inbox
      </Link>
    </div>
  </div>
);

export default EnquiriesPage;

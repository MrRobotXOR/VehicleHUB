import { Navigate } from 'react-router-dom';

// /dashboard/enquiries redirects to the actual enquiries page
const EnquiriesPage = () => <Navigate to="/dashboard/my-enquiries" replace />;

export default EnquiriesPage;

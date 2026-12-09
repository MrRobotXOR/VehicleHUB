import { useNavigate } from 'react-router-dom';

/**
 * This page is no longer active. Vehicle listings are now published immediately
 * without requiring admin approval. Use the All Listings page to view and manage listings.
 */
const PendingListingsPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full text-center bg-white rounded-lg shadow p-8">
        <div className="text-5xl mb-4">📋</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">No Pending Listings</h1>
        <p className="text-gray-500 text-sm mb-6">
          Vehicle listings are now published immediately when a user submits them —
          no admin approval step is required. You can view, manage, and delete
          any listing from the All Listings page.
        </p>
        <button
          onClick={() => navigate('/dashboard/admin/listings/all')}
          className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Go to All Listings
        </button>
      </div>
    </div>
  );
};

export default PendingListingsPage;

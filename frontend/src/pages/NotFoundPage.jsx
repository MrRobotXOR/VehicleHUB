import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const NotFoundPage = () => (
  <div className="min-h-[calc(100dvh-4rem)] flex items-center justify-center">
    <div className="text-center px-4">
      <p className="text-6xl font-bold text-neutral-200 mb-4 leading-none">404</p>
      <h1 className="text-xl font-semibold text-neutral-900 mb-2">Page not found</h1>
      <p className="text-neutral-500 text-sm mb-7 max-w-xs mx-auto">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="btn-primary">
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  </div>
);

export default NotFoundPage;

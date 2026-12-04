import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, CheckCircle2, ArrowRight } from 'lucide-react';
import { createListing } from '@/services/listingService';
import ListingForm from '@/components/dashboard/ListingForm';

const AddListingPage = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError,  setServerError]  = useState('');
  const [submitted,    setSubmitted]    = useState(false);
  const [newId,        setNewId]        = useState(null);

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    setServerError('');
    try {
      const res = await createListing(formData);
      setNewId(res.data.data.listing._id);
      setSubmitted(true);
    } catch (err) {
      if (err.response?.data?.errors?.length) {
        setServerError(
          err.response.data.errors.map((e) => e.message).join('. ')
        );
      } else {
        setServerError(
          err.response?.data?.message ||
          err.message ||
          'Failed to submit listing. Please try again.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto text-center py-16">
        <CheckCircle2 className="h-14 w-14 text-success mx-auto mb-4" strokeWidth={1.5} />
        <h1 className="text-2xl font-bold text-neutral-900 mb-2">Listing Submitted!</h1>
        <p className="text-neutral-500 text-sm leading-relaxed mb-6">
          Your vehicle listing has been submitted successfully and is now pending review.
          It will appear on the marketplace once approved by our admin team.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => { setSubmitted(false); setNewId(null); }}
            className="btn-secondary"
          >
            Add Another Vehicle
          </button>
          <button
            onClick={() => navigate('/dashboard/my-listings')}
            className="btn-primary"
          >
            View My Listings
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      {/* Page heading */}
      <div className="mb-7">
        <div className="flex items-center gap-2 mb-1">
          <PlusCircle className="h-5 w-5 text-brand-600" />
          <span className="section-label mb-0">Add Vehicle</span>
        </div>
        <h1 className="text-2xl font-bold text-neutral-900">List Your Vehicle</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Fill in the details below. Your listing will be reviewed by the VehicleHub team before going live.
        </p>
      </div>

      <ListingForm
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        serverError={serverError}
        submitLabel="Submit for Review"
      />
    </div>
  );
};

export default AddListingPage;

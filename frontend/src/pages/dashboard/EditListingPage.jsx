import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Pencil, CheckCircle2, ArrowRight, AlertCircle } from 'lucide-react';
import { fetchMyListingById, updateListing } from '@/services/listingService';
import ListingForm from '@/components/dashboard/ListingForm';
import Spinner from '@/components/ui/Spinner';

/** Map a DB listing document back to ListingForm's flat field names */
const listingToFormValues = (l) => ({
  listingType:           l.listingType           || 'sale',
  category:              l.category              || '',
  brand:                 l.brand                 || '',
  model:                 l.model                 || '',
  variant:               l.variant               || '',
  manufacturingYear:     l.manufacturingYear      ? String(l.manufacturingYear) : '',
  fuelType:              l.fuelType              || '',
  transmission:          l.transmission          || '',
  kilometresDriven:      l.kilometresDriven      != null ? String(l.kilometresDriven) : '',
  condition:             l.condition             || 'Good',
  registrationNumber:    l.registrationNumber    || '',
  sellingPrice:          l.sellingPrice          != null ? String(l.sellingPrice) : '',
  isPriceNegotiable:     !!l.isPriceNegotiable,
  rentalPrice:           l.rentalPrice           != null ? String(l.rentalPrice) : '',
  rentalPriceUnit:       l.rentalPriceUnit       || 'day',
  minimumRentalDuration: l.minimumRentalDuration  ? String(l.minimumRentalDuration) : '1',
  securityDeposit:       l.securityDeposit       != null ? String(l.securityDeposit) : '',
  additionalCharges:     l.additionalCharges     || '',
  'location.state':      l.location?.state       || '',
  'location.city':       l.location?.city        || '',
  'location.pinCode':    l.location?.pinCode     || '',
  'location.display':    l.location?.display     || '',
  description:           l.description           || '',
  features:              l.features              || '',
  rentalAvailability:    l.rentalAvailability    || '',
  availableFrom:         l.availableFrom         ? l.availableFrom.split('T')[0] : '',
  availableUntil:        l.availableUntil        ? l.availableUntil.split('T')[0] : '',
  driveType:             l.driveType             || '',
  rentalTerms:           l.rentalTerms           || '',
});

const EditListingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [listing,      setListing]      = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [loadError,    setLoadError]    = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError,  setServerError]  = useState('');
  const [saved,        setSaved]        = useState(false);
  const [saveMessage,  setSaveMessage]  = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const res = await fetchMyListingById(id);
        setListing(res.data.data.listing);
      } catch (err) {
        setLoadError(
          err.response?.data?.message ||
          'Failed to load listing. It may not exist or you may not have access.'
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    setServerError('');
    setSaved(false);
    try {
      const res = await updateListing(id, formData);
      setSaveMessage(res.data.message || 'Listing updated.');
      setSaved(true);
      // Reload the listing so existingImages reflects the saved state
      const updated = await fetchMyListingById(id);
      setListing(updated.data.data.listing);
    } catch (err) {
      if (err.response?.data?.errors?.length) {
        setServerError(err.response.data.errors.map((e) => e.message).join('. '));
      } else {
        setServerError(
          err.response?.data?.message ||
          err.message ||
          'Failed to update listing.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[40vh]">
      <Spinner size="lg" />
    </div>
  );

  if (loadError) return (
    <div className="max-w-lg">
      <div className="flex items-start gap-2 p-4 bg-red-50 border border-red-200 rounded-lg">
        <AlertCircle className="h-4 w-4 text-danger mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-sm font-medium text-danger mb-1">Could not load listing</p>
          <p className="text-xs text-danger">{loadError}</p>
        </div>
      </div>
      <button onClick={() => navigate('/dashboard/my-listings')} className="btn-secondary mt-4">
        Back to My Listings
      </button>
    </div>
  );

  return (
    <div className="max-w-3xl">
      {/* Page heading */}
      <div className="mb-7">
        <div className="flex items-center gap-2 mb-1">
          <Pencil className="h-5 w-5 text-brand-600" />
          <span className="section-label mb-0">Edit Listing</span>
        </div>
        <h1 className="text-2xl font-bold text-neutral-900">
          {listing.manufacturingYear} {listing.brand} {listing.model}
        </h1>
        <p className="text-sm text-neutral-500 mt-1">
          Editing material fields (price, type, description) on an approved listing will return it to pending review.
        </p>
      </div>

      {/* Success banner */}
      {saved && (
        <div className="flex items-start gap-2 p-3 mb-5 bg-green-50 border border-green-200 rounded-lg">
          <CheckCircle2 className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm text-green-700">{saveMessage}</p>
          </div>
          <button onClick={() => navigate('/dashboard/my-listings')} className="btn-primary btn-sm ml-auto">
            My Listings <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <ListingForm
        initialValues={listingToFormValues(listing)}
        existingImages={listing.images || []}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        serverError={serverError}
        submitLabel="Save Changes"
      />
    </div>
  );
};

export default EditListingPage;

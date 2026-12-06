import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft, MapPin, Calendar, Tag,
  Fuel, Settings2, Gauge, MessageSquare,
  Share2, Info, Lock,
} from 'lucide-react';

import { getListingById, ALL_LISTINGS } from '@/data/listings';
import { getListingById as getPublicListingById } from '@/services/publicListingService';
import ImageGallery    from '@/components/vehicle/ImageGallery';
import SpecTable       from '@/components/vehicle/SpecTable';
import RentalTermsCard from '@/components/vehicle/RentalTermsCard';
import EnquiryModal    from '@/components/vehicle/EnquiryModal';
import RentalRequestModal from '@/components/vehicle/RentalRequestModal';
import VehicleCard     from '@/components/ui/VehicleCard';
import Spinner         from '@/components/ui/Spinner';

const formatPrice = (amount, currency = 'USD') =>
  new Intl.NumberFormat('en-US', {
    style: 'currency', currency, maximumFractionDigits: 0,
  }).format(amount);

const MetaChip = ({ icon: Icon, label, value }) => (
  <div className="flex flex-col items-center gap-1 p-3 bg-neutral-50 border border-neutral-200 rounded-lg text-center min-w-[80px]">
    <Icon className="h-4 w-4 text-brand-600" strokeWidth={1.75} />
    <span className="text-2xs text-neutral-500 font-medium uppercase tracking-wide">{label}</span>
    <span className="text-xs font-semibold text-neutral-900 leading-tight">{value}</span>
  </div>
);

const VehicleDetailPage = () => {
  const { id } = useParams();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [rentalRequestOpen, setRentalRequestOpen] = useState(false);

  // Try to fetch real listing from API, fall back to mock data
  useEffect(() => {
    const fetchListing = async () => {
      try {
        const response = await getPublicListingById(id);
        if (response.success) {
          setVehicle(response.data);
        } else {
          // Fallback to mock data if API fails
          setVehicle(getListingById(id));
        }
      } catch (error) {
        console.error('Failed to fetch listing from API, using mock data:', error);
        setVehicle(getListingById(id));
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchListing();
    }
  }, [id]);

  /* ── Not found ── */
  if (!vehicle) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center px-4">
          <div className="text-6xl font-bold text-neutral-200 mb-4">404</div>
          <h1 className="text-lg font-semibold text-neutral-900 mb-2">Listing not found</h1>
          <p className="text-sm text-neutral-500 mb-6 max-w-xs mx-auto">
            This listing may have been removed or the link is incorrect.
          </p>
          <div className="flex gap-3 justify-center">
            <Link to="/buy" className="btn-secondary btn-sm">Browse for Sale</Link>
            <Link to="/rent" className="btn-secondary btn-sm">Browse Rentals</Link>
          </div>
        </div>
      </div>
    );
  }

  /* ── Loading state ── */
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  const isRent = vehicle.listingType === 'rent';
  const backHref = isRent ? '/rent' : '/buy';
  const backLabel = isRent ? 'Rentals' : 'Vehicles for Sale';

  /* Related listings: same category, different id, same type */
  const related = ALL_LISTINGS
    .filter(
      (v) =>
        v.id !== vehicle.id &&
        v.listingType === vehicle.listingType &&
        v.category === vehicle.category
    )
    .slice(0, 3);

  return (
    <>
      <div className="bg-neutral-50 min-h-screen">
        {/* Breadcrumb */}
        <div className="bg-white border-b border-neutral-200">
          <div className="page-container py-3.5">
            <nav className="flex items-center gap-2 text-sm" aria-label="Breadcrumb">
              <Link to="/" className="text-neutral-500 hover:text-neutral-700 transition-colors">
                Home
              </Link>
              <span className="text-neutral-300">/</span>
              <Link to={backHref} className="text-neutral-500 hover:text-neutral-700 transition-colors">
                {backLabel}
              </Link>
              <span className="text-neutral-300">/</span>
              <span className="text-neutral-900 font-medium truncate max-w-[200px]">
                {vehicle.year} {vehicle.brand} {vehicle.model}
              </span>
            </nav>
          </div>
        </div>

        <div className="page-container py-8">
          {/* Back link */}
          <Link
            to={backHref}
            className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-800
                       transition-colors mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {backLabel}
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* ── LEFT: gallery + description + specs ── */}
            <div className="lg:col-span-2 flex flex-col gap-7">
              {/* Gallery */}
              <ImageGallery
                images={vehicle.images}
                title={`${vehicle.year} ${vehicle.brand} ${vehicle.model}`}
              />

              {/* Title row (mobile shows this after gallery, desktop shows in right column) */}
              <div className="lg:hidden">
                <TitleBlock vehicle={vehicle} isRent={isRent} />
              </div>

              {/* Quick meta chips */}
              <div className="flex flex-wrap gap-2">
                <MetaChip icon={Calendar}  label="Year"         value={vehicle.year} />
                <MetaChip icon={Fuel}      label="Fuel"         value={vehicle.fuel} />
                {vehicle.transmission && (
                  <MetaChip icon={Settings2} label="Gearbox" value={vehicle.transmission} />
                )}
                {vehicle.mileage && (
                  <MetaChip icon={Gauge}  label="Mileage"       value={vehicle.mileage} />
                )}
                <MetaChip icon={MapPin}   label="Location"      value={vehicle.location} />
                <MetaChip icon={Tag}      label="Category"      value={vehicle.category} />
              </div>

              {/* Description */}
              <div>
                <h2 className="text-base font-semibold text-neutral-900 mb-2">About This Vehicle</h2>
                <p className="text-sm text-neutral-600 leading-relaxed">{vehicle.description}</p>
              </div>

              {/* Specs table */}
              <SpecTable vehicle={vehicle} />

              {/* Rental terms (inside main column on mobile) */}
              {isRent && (
                <div className="lg:hidden">
                  <RentalTermsCard vehicle={vehicle} />
                </div>
              )}

              {/* Demo notice */}
              <div className="flex items-start gap-2.5 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <Info className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-amber-800 leading-relaxed">
                  <strong>Demonstration listing.</strong> This vehicle data is for UI showcase
                  purposes only and does not represent a real available vehicle.
                  Real listings will be published by owners in a future phase.
                </p>
              </div>
            </div>

            {/* ── RIGHT: price panel + enquiry ── */}
            <div className="lg:col-span-1">
              <div className="sticky top-20 flex flex-col gap-5">
                {/* Title (desktop) */}
                <div className="hidden lg:block">
                  <TitleBlock vehicle={vehicle} isRent={isRent} />
                </div>

                {/* Price card */}
                {!isRent && (
                  <div className="card p-5">
                    <p className="text-xs text-neutral-500 mb-1">Owner's asking price</p>
                    <p className="text-3xl font-bold text-neutral-900 mb-1">
                      {formatPrice(vehicle.price, vehicle.currency)}
                    </p>
                    <p className="text-xs text-neutral-400 mb-5">
                      Price set independently by the vehicle owner.
                    </p>
                    <button
                      onClick={() => setEnquiryOpen(true)}
                      className="btn-primary w-full btn-lg gap-2"
                    >
                      <MessageSquare className="h-4 w-4" />
                      I'm Interested — Contact VehicleHub
                    </button>
                  </div>
                )}

                {/* Rental terms card (desktop) */}
                {isRent && (
                  <div className="hidden lg:block">
                    <RentalTermsCard vehicle={vehicle} />
                  </div>
                )}

                {/* Rental request CTA */}
                {isRent && (
                  <button
                    onClick={() => setRentalRequestOpen(true)}
                    className="btn-primary w-full btn-lg gap-2"
                  >
                    <Calendar className="h-4 w-4" />
                    Request Rental
                  </button>
                )}

                {/* How it works reminder */}
                <div className="card p-4 bg-neutral-50">
                  <p className="text-xs font-semibold text-neutral-700 mb-2">How enquiries work</p>
                  <ol className="space-y-1.5">
                    {[
                      'Submit your enquiry via the button above.',
                      'VehicleHub admin reviews and forwards it.',
                      'The vehicle owner responds through VehicleHub.',
                    ].map((step, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="flex-shrink-0 h-4 w-4 rounded-full bg-brand-100 text-brand-700
                                         text-2xs font-bold flex items-center justify-center mt-0.5">
                          {i + 1}
                        </span>
                        <span className="text-xs text-neutral-500">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Share */}
                <button
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({ title: `${vehicle.year} ${vehicle.brand} ${vehicle.model}`, url: window.location.href });
                    } else {
                      navigator.clipboard?.writeText(window.location.href);
                    }
                  }}
                  className="btn-secondary w-full gap-2"
                >
                  <Share2 className="h-4 w-4" />
                  Share this listing
                </button>
              </div>
            </div>
          </div>

          {/* Related listings */}
          {related.length > 0 && (
            <div className="mt-14">
              <h2 className="text-lg font-semibold text-neutral-900 mb-5">
                More {vehicle.category} {isRent ? 'for Rent' : 'for Sale'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {related.map((v) => (
                  <VehicleCard key={v.id} vehicle={v} variant={v.listingType} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Enquiry modal */}
      <EnquiryModal
        vehicle={vehicle}
        isOpen={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
      />
      
      {/* Rental request modal */}
      <RentalRequestModal
        vehicle={vehicle}
        isOpen={rentalRequestOpen}
        onClose={() => setRentalRequestOpen(false)}
      />
    </>
  );
};

/** Title block — shared between mobile and desktop columns */
const TitleBlock = ({ vehicle, isRent }) => (
  <div>
    {/* Listing type badge */}
    <span
      className={`badge text-2xs font-semibold uppercase tracking-wide mb-3 inline-block ${
        isRent ? 'badge-info' : 'badge-neutral'
      }`}
    >
      {isRent ? 'For Rent' : 'For Sale'}
    </span>

    <h1 className="text-2xl font-bold text-neutral-900 leading-snug">
      {vehicle.year} {vehicle.brand} {vehicle.model}
    </h1>
    <p className="text-sm text-neutral-500 mt-1">{vehicle.variant}</p>

    <div className="flex items-center gap-2 mt-3">
      <MapPin className="h-4 w-4 text-neutral-400 flex-shrink-0" />
      <span className="text-sm text-neutral-600">{vehicle.location}</span>
    </div>

    <p className="text-xs text-neutral-400 mt-2">
      Listed {new Date(vehicle.postedAt).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric',
      })}
    </p>
  </div>
);

export default VehicleDetailPage;

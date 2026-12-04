import { Link } from 'react-router-dom';
import { MapPin, Gauge, Fuel, ArrowRight, Calendar } from 'lucide-react';
import { cn } from '@/utils/cn';

const formatPrice = (amount, currency = 'USD') =>
  new Intl.NumberFormat('en-US', {
    style: 'currency', currency, maximumFractionDigits: 0,
  }).format(amount);

/**
 * Shared card for both "for sale" and "for rent" listings.
 * Always links to /vehicle/:id regardless of listing type.
 */
const VehicleCard = ({ vehicle, variant = 'sale' }) => {
  const isRental = variant === 'rent';

  const {
    id,
    brand, model, variant: trim,
    year, category, location,
    price, pricePerDay, currency = 'USD',
    mileage, fuel, images = [],
    ownerNote, minDays, listingType,
  } = vehicle;

  // Resolve the cover image
  const coverImage = images[0] ||
    'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&q=70&auto=format&fit=crop';

  const isRentCard = isRental || listingType === 'rent';
  const displayPrice = isRentCard ? pricePerDay : price;

  return (
    <article className="vehicle-card group">
      {/* Image */}
      <div className="relative overflow-hidden bg-neutral-100">
        <img
          src={coverImage}
          alt={`${year} ${brand} ${model}`}
          className="vehicle-card-img group-hover:scale-[1.03] transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src =
              'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&q=70&auto=format&fit=crop';
          }}
        />
        {/* Category badge */}
        <span className="absolute top-2.5 left-2.5 badge-neutral text-2xs font-semibold uppercase tracking-wide px-2 py-1">
          {category}
        </span>
        {/* Listing type tag */}
        <span
          className={cn(
            'absolute top-2.5 right-2.5 badge text-2xs font-semibold uppercase tracking-wide px-2 py-1',
            isRentCard
              ? 'bg-brand-600 text-white'
              : 'bg-neutral-900 text-white'
          )}
        >
          {isRentCard ? 'For Rent' : 'For Sale'}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-4">
        {/* Title */}
        <div className="mb-1">
          <h3 className="text-sm font-semibold text-neutral-900 leading-snug">
            {year} {brand} {model}
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">{trim}</p>
        </div>

        {/* Meta chips */}
        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 mb-3">
          {mileage && (
            <span className="flex items-center gap-1 text-xs text-neutral-500">
              <Gauge className="h-3 w-3" />
              {mileage}
            </span>
          )}
          {fuel && (
            <span className="flex items-center gap-1 text-xs text-neutral-500">
              <Fuel className="h-3 w-3" />
              {fuel}
            </span>
          )}
          {location && (
            <span className="flex items-center gap-1 text-xs text-neutral-500">
              <MapPin className="h-3 w-3" />
              {location}
            </span>
          )}
        </div>

        {/* Owner note (rental only) */}
        {isRentCard && (ownerNote || vehicle.availability) && (
          <p className="text-xs text-neutral-400 italic mb-3 leading-relaxed border-l-2 border-brand-200 pl-2">
            {ownerNote || vehicle.availability}
          </p>
        )}

        <div className="flex-1" />

        {/* Price + CTA */}
        <div className="flex items-center justify-between pt-3 border-t border-neutral-100 mt-auto">
          <div>
            {isRentCard ? (
              <>
                <p className="text-base font-bold text-neutral-900">
                  {formatPrice(pricePerDay, currency)}
                  <span className="text-xs font-normal text-neutral-500"> / day</span>
                </p>
                {minDays > 1 && (
                  <p className="text-2xs text-neutral-400">Min. {minDays} days</p>
                )}
              </>
            ) : (
              <p className="text-base font-bold text-neutral-900">
                {formatPrice(price, currency)}
              </p>
            )}
          </div>

          <Link
            to={`/vehicle/${id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600
                       hover:text-brand-700 transition-colors"
            aria-label={`View details for ${year} ${brand} ${model}`}
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default VehicleCard;

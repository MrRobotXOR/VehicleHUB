import { Calendar, Clock, Info, CheckCircle2, Lock, Tag } from 'lucide-react';

const RentalTermsCard = ({ vehicle }) => {
  const { 
    rentalPrice, 
    rentalPriceUnit = 'day',
    minimumRentalDuration,
    securityDeposit,
    availability,
    rentalTerms,
    rentalAvailability,
  } = vehicle;

  const fmt = (n) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency', currency: 'INR', maximumFractionDigits: 0,
    }).format(n);

  const formatPriceUnit = (unit) => {
    const units = {
      hour: 'Hour',
      day: 'Day',
      week: 'Week',
      month: 'Month',
      '': 'Day'
    };
    return units[unit] || units.day;
  };

  return (
    <div className="card p-5 border-brand-200 bg-brand-50/40">
      <h2 className="text-sm font-semibold text-neutral-900 mb-4 flex items-center gap-2">
        <Calendar className="h-4 w-4 text-brand-600" />
        Rental Terms
        <span className="text-xs font-normal text-neutral-400">(set by owner)</span>
      </h2>

      {/* Pricing */}
      <div className="flex flex-wrap gap-4 mb-4 pb-4 border-b border-neutral-200">
        <div>
          <p className="text-2xs text-neutral-500 mb-0.5 flex items-center gap-1">
            <Tag className="h-3 w-3" /> Daily Rate
          </p>
          <p className="text-xl font-bold text-neutral-900">{fmt(rentalPrice || 0)}</p>
          <p className="text-[10px] text-neutral-500">per {formatPriceUnit(rentalPriceUnit)}</p>
        </div>
        
        {minimumRentalDuration && (
          <div>
            <p className="text-2xs text-neutral-500 mb-0.5">Minimum Rental</p>
            <p className="text-sm font-semibold text-neutral-700">{minimumRentalDuration} day{minimumRentalDuration > 1 ? 's' : ''}</p>
          </div>
        )}
        
        {securityDeposit > 0 && (
          <div>
            <p className="text-2xs text-neutral-500 mb-0.5 flex items-center gap-1">
              <Lock className="h-3 w-3" /> Security Deposit
            </p>
            <p className="text-lg font-semibold text-neutral-900">{fmt(securityDeposit)}</p>
          </div>
        )}
      </div>

      {/* Availability */}
      {(availability || rentalAvailability) && (
        <div className="flex items-start gap-2 mb-4">
          <Clock className="h-4 w-4 text-neutral-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs font-medium text-neutral-700">Availability</p>
            <p className="text-xs text-neutral-500">{availability || rentalAvailability}</p>
          </div>
        </div>
      )}

      {/* Rental Terms */}
      {rentalTerms && (
        <div>
          <p className="text-xs font-medium text-neutral-700 mb-2">Rental Conditions</p>
          <p className="text-xs text-neutral-600 bg-white border border-neutral-200 rounded-lg p-3">
            {rentalTerms}
          </p>
        </div>
      )}

      {/* Disclaimer */}
      <div className="mt-4 flex items-start gap-2 bg-white border border-neutral-200 rounded-lg p-3">
        <Info className="h-3.5 w-3.5 text-neutral-400 mt-0.5 flex-shrink-0" />
        <p className="text-2xs text-neutral-500 leading-relaxed">
          Rental prices, availability and all conditions are defined by the vehicle owner.
          VehicleHub coordinates rental requests and does not process payments.
          <strong className="block mt-2 text-brand-700">Your booking is not confirmed until the owner accepts and VehicleHub verifies availability.</strong>
        </p>
      </div>
    </div>
  );
};

export default RentalTermsCard;

import { Calendar, Clock, Info, CheckCircle2 } from 'lucide-react';

const RentalTermsCard = ({ vehicle }) => {
  const { pricePerDay, pricePerWeek, currency = 'USD',
          minDays, availability, rentalConditions = [] } = vehicle;

  const fmt = (n) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency', currency, maximumFractionDigits: 0,
    }).format(n);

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
          <p className="text-2xs text-neutral-500 mb-0.5">Per day</p>
          <p className="text-xl font-bold text-neutral-900">{fmt(pricePerDay)}</p>
        </div>
        {pricePerWeek && (
          <div>
            <p className="text-2xs text-neutral-500 mb-0.5">Per week</p>
            <p className="text-xl font-bold text-neutral-900">{fmt(pricePerWeek)}</p>
          </div>
        )}
        {minDays && (
          <div>
            <p className="text-2xs text-neutral-500 mb-0.5">Minimum</p>
            <p className="text-sm font-semibold text-neutral-700">{minDays} day{minDays > 1 ? 's' : ''}</p>
          </div>
        )}
      </div>

      {/* Availability */}
      {availability && (
        <div className="flex items-start gap-2 mb-4">
          <Clock className="h-4 w-4 text-neutral-400 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs font-medium text-neutral-700">Availability</p>
            <p className="text-xs text-neutral-500">{availability}</p>
          </div>
        </div>
      )}

      {/* Conditions */}
      {rentalConditions.length > 0 && (
        <div>
          <p className="text-xs font-medium text-neutral-700 mb-2">Owner's Conditions</p>
          <ul className="space-y-1.5">
            {rentalConditions.map((cond) => (
              <li key={cond} className="flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-brand-500 mt-0.5 flex-shrink-0" />
                <span className="text-xs text-neutral-600">{cond}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Disclaimer */}
      <div className="mt-4 flex items-start gap-2 bg-white border border-neutral-200 rounded-lg p-3">
        <Info className="h-3.5 w-3.5 text-neutral-400 mt-0.5 flex-shrink-0" />
        <p className="text-2xs text-neutral-500 leading-relaxed">
          Rental prices, availability and all conditions are defined by the vehicle owner.
          VehicleHub coordinates enquiries and does not process payments.
        </p>
      </div>
    </div>
  );
};

export default RentalTermsCard;

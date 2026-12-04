import { Link } from 'react-router-dom';
import {
  Car, Bike, Truck, Zap, ShoppingBag, Bus,
} from 'lucide-react';
import { VEHICLE_CATEGORIES } from '@/data/vehicles';
import { cn } from '@/utils/cn';

/** Map category slug → Lucide icon */
const ICON_MAP = {
  cars:        Car,
  suvs:        Car,
  motorcycles: Bike,
  trucks:      Truck,
  electric:    Zap,
  scooters:    Bike,
  commercial:  Bus,
  bicycles:    Bike,
};

const COLOR_MAP = {
  cars:        'bg-blue-50   text-blue-600',
  suvs:        'bg-indigo-50 text-indigo-600',
  motorcycles: 'bg-orange-50 text-orange-600',
  trucks:      'bg-stone-100 text-stone-700',
  electric:    'bg-green-50  text-green-600',
  scooters:    'bg-pink-50   text-pink-600',
  commercial:  'bg-amber-50  text-amber-700',
  bicycles:    'bg-teal-50   text-teal-600',
};

const VehicleCategories = () => (
  <section className="section bg-neutral-50 border-y border-neutral-200" aria-labelledby="categories-heading">
    <div className="page-container">
      <div className="mb-8">
        <span className="section-label">Browse by Type</span>
        <h2 id="categories-heading" className="section-title">
          Vehicle Categories
        </h2>
        <p className="section-subtitle">
          Find exactly what you need across a range of vehicle types, available for sale and rent.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {VEHICLE_CATEGORIES.map(({ label, slug, count }) => {
          const Icon  = ICON_MAP[slug]  || Car;
          const color = COLOR_MAP[slug] || 'bg-neutral-100 text-neutral-600';

          return (
            <Link
              key={slug}
              to={`/buy?category=${encodeURIComponent(label)}`}
              className="category-chip group"
              aria-label={`Browse ${label} — ${count} listings`}
            >
              <span
                className={cn(
                  'flex items-center justify-center h-11 w-11 rounded-xl transition-transform duration-150 group-hover:scale-110',
                  color
                )}
              >
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <span className="text-xs font-semibold text-neutral-800 leading-tight text-center">
                {label}
              </span>
              <span className="text-2xs text-neutral-400">{count}</span>
            </Link>
          );
        })}
      </div>
    </div>
  </section>
);

export default VehicleCategories;

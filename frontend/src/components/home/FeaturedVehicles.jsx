import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import VehicleCard from '@/components/ui/VehicleCard';
import { SALE_LISTINGS, RENT_LISTINGS } from '@/data/listings';

// Show up to 6 featured items on homepage
const FEATURED_FOR_SALE = SALE_LISTINGS.slice(0, 6);
const FEATURED_FOR_RENT = RENT_LISTINGS.slice(0, 3);

const TABS = [
  { key: 'sale', label: 'For Sale' },
  { key: 'rent', label: 'For Rent' },
];

const FeaturedVehicles = () => {
  const [tab, setTab] = useState('sale');
  const listings = tab === 'sale' ? FEATURED_FOR_SALE : FEATURED_FOR_RENT;

  return (
    <section className="section" aria-labelledby="featured-heading">
      <div className="page-container">
        {/* Header row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="section-label">Listings</span>
            <h2 id="featured-heading" className="section-title">
              Featured Vehicles
            </h2>
            <p className="text-neutral-500 text-sm mt-2">
              Sample listings — real data will appear once owners start posting.
            </p>
          </div>

          {/* Tabs */}
          <div className="flex border border-neutral-200 rounded-lg overflow-hidden self-start sm:self-auto">
            {TABS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`px-5 py-2 text-sm font-medium transition-colors ${
                  tab === key
                    ? 'bg-brand-600 text-white'
                    : 'bg-white text-neutral-600 hover:bg-neutral-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {listings.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              variant={vehicle.listingType}
            />
          ))}
        </div>

        {/* View all CTA */}
        <div className="mt-8 text-center">
          <Link
            to={tab === 'sale' ? '/buy' : '/rent'}
            className="btn-secondary btn-lg"
          >
            View All {tab === 'sale' ? 'Vehicles for Sale' : 'Rental Listings'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedVehicles;

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import VehicleCard from '@/components/ui/VehicleCard';
import api from '@/services/api';

const TABS = [
  { key: 'sale', label: 'For Sale' },
  { key: 'rent', label: 'For Rent' },
];

const transformListing = (l) => ({
  id:           l._id,
  listingType:  l.listingType,
  brand:        l.brand,
  model:        l.model,
  variant:      l.variant || '',
  year:         l.manufacturingYear,
  category:     l.category,
  fuel:         l.fuelType || '',
  transmission: l.transmission || '',
  mileage:      l.kilometresDriven ? `${l.kilometresDriven.toLocaleString()} km` : '',
  location:     l.location?.display || l.location?.city || '',
  price:        l.sellingPrice || 0,
  pricePerDay:  l.rentalPrice || 0,
  currency:     'INR',
  images:       l.images || [],
  postedAt:     l.createdAt,
});

const FeaturedVehicles = () => {
  const [tab, setTab] = useState('sale');
  const [saleListings, setSaleListings] = useState([]);
  const [rentListings, setRentListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const [saleRes, rentRes] = await Promise.all([
          api.get('/search/buy?page=1&limit=6'),
          api.get('/search/rent?page=1&limit=6'),
        ]);
        if (saleRes.data.success) {
          setSaleListings(saleRes.data.data.listings.map(transformListing));
        }
        if (rentRes.data.success) {
          setRentListings(rentRes.data.data.listings.map(transformListing));
        }
      } catch (err) {
        console.error('Failed to fetch featured listings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const listings = tab === 'sale' ? saleListings : rentListings;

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
              Latest listings from vehicle owners on VehicleHub.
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
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-xl bg-neutral-100 animate-pulse h-64" />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-16 text-neutral-400 text-sm">
            No listings yet. Be the first to{' '}
            <Link to="/sell" className="text-brand-600 hover:underline">list your vehicle</Link>.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {listings.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                variant={vehicle.listingType}
              />
            ))}
          </div>
        )}

        {/* View all CTA */}
        {!loading && listings.length > 0 && (
          <div className="mt-8 text-center">
            <Link
              to={tab === 'sale' ? '/buy' : '/rent'}
              className="btn-secondary btn-lg"
            >
              View All {tab === 'sale' ? 'Vehicles for Sale' : 'Rental Listings'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedVehicles;

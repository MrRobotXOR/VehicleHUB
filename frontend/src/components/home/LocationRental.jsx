import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search, Info } from 'lucide-react';
import { POPULAR_RENTAL_LOCATIONS } from '@/data/vehicles';

const LocationRental = () => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    navigate(`/rent?location=${encodeURIComponent(q)}`);
  };

  const handleChip = (loc) => {
    navigate(`/rent?location=${encodeURIComponent(loc)}`);
  };

  return (
    <section
      className="relative overflow-hidden py-14 md:py-20"
      aria-labelledby="location-rental-heading"
      style={{ background: 'linear-gradient(135deg, #161e56 0%, #2a3fd4 100%)' }}
    >
      <div className="page-container relative z-10">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <span className="text-brand-300 text-xs font-semibold uppercase tracking-widest block mb-3">
            Rent Near You
          </span>
          <h2 id="location-rental-heading" className="text-3xl md:text-4xl font-bold text-white mb-4 leading-snug">
            Discover Rentals by Location
          </h2>
          <p className="text-brand-200 text-sm leading-relaxed">
            Search by city, town, PIN code, or tourist destination.
            Rental prices and availability are set independently by each vehicle owner.
          </p>
        </div>

        {/* Location search */}
        <form onSubmit={handleSearch} className="max-w-xl mx-auto mb-8">
          <div className="flex rounded-xl overflow-hidden shadow-hero bg-white">
            <div className="relative flex-1">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter city, PIN code or destination…"
                aria-label="Rental location search"
                className="w-full pl-10 pr-4 py-4 text-sm text-neutral-800 border-0
                           focus:outline-none focus:ring-0 placeholder:text-neutral-400"
              />
            </div>
            <button
              type="submit"
              className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white
                         font-semibold text-sm px-6 py-4 transition-colors duration-150
                         focus-visible:outline-none"
              aria-label="Search rentals by location"
            >
              <Search className="h-4 w-4" />
              Search
            </button>
          </div>
        </form>

        {/* Popular location chips */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {POPULAR_RENTAL_LOCATIONS.map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => handleChip(loc)}
              className="inline-flex items-center gap-1.5 text-xs font-medium
                         bg-white/10 hover:bg-white/20 text-white border border-white/20
                         rounded-full px-3.5 py-1.5 transition-colors duration-150"
            >
              <MapPin className="h-3 w-3" />
              {loc}
            </button>
          ))}
        </div>

        {/* Disclaimer */}
        <div className="max-w-lg mx-auto flex items-start gap-2.5 bg-white/10 border border-white/15 rounded-lg p-4">
          <Info className="h-4 w-4 text-brand-300 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-brand-200 leading-relaxed">
            VehicleHub does not own or operate a rental fleet. Each vehicle is independently
            listed by its owner. Rental prices, availability, duration, and conditions
            are determined by the owner. VehicleHub coordinates enquiries only.
          </p>
        </div>
      </div>
    </section>
  );
};

export default LocationRental;

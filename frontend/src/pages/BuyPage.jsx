import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, Loader2, AlertCircle, Map, List } from 'lucide-react';

import { BRANDS, CATEGORIES, FUEL_TYPES } from '@/data/listings';
import useFilters      from '@/hooks/useFilters';
import FilterPanel     from '@/components/listings/FilterPanel';
import ActiveFilters   from '@/components/listings/ActiveFilters';
import SortBar         from '@/components/listings/SortBar';
import ListingsGrid    from '@/components/listings/ListingsGrid';
import MapListView     from '@/components/listings/MapListView';
import api           from '@/services/api';

// Transform backend response to frontend format
const transformListing = (listing) => ({
  id: listing._id,
  listingType: listing.listingType,
  brand: listing.brand,
  model: listing.model,
  variant: listing.variant || '',
  year: listing.manufacturingYear,
  category: listing.category,
  fuel: listing.fuelType,
  transmission: listing.transmission || '',
  mileage: listing.kilometresDriven ? `${listing.kilometresDriven.toLocaleString()} km` : '',
  color: '',
  location: listing.location?.display || listing.location?.city || '',
  price: listing.sellingPrice || 0,
  pricePerDay: listing.rentalPrice || 0,
  currency: 'USD',
  minDays: listing.minimumRentalDuration || 1,
  availability: listing.rentalAvailability || '',
  rentalConditions: [],
  description: listing.description || '',
  specs: {},
  images: listing.images || [],
  postedAt: listing.createdAt,
});

const BuyPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'map'
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Seed initial filter values from URL query params
  const initial = {
    q:        searchParams.get('q')        || '',
    category: searchParams.get('category') || '',
    location: searchParams.get('location') || '',
  };

  // Transform to use useFilters hook with API data
  const {
    filters, sortBy, page,
    totalCount, totalPages, paginated,
    hasActiveFilters, activeFilterList,
    updateFilter, clearFilters,
    setSortBy, setPage,
  } = useFilters(listings, 'sale', initial);

  const [keyword, setKeyword] = useState(initial.q);

  useEffect(() => {
    fetchListings();
  }, [page, filters]);

  const fetchListings = async () => {
    try {
      const params = new URLSearchParams({
        page,
        limit: 9,
        ...(filters.category && { category: filters.category }),
        ...(filters.q && { q: filters.q }),
        ...(sortBy === 'price_asc' && { sort: 'price-asc' }),
        ...(sortBy === 'price_desc' && { sort: 'price-desc' }),
      });

      const response = await api.get(`/public/listings/sale?${params}`);
      const data = response.data;

      if (data.success) {
        const transformed = data.data.listings.map(transformListing);
        setListings(transformed);
        // Update pagination from API
      }
    } catch (error) {
      console.error('Failed to fetch listings:', error);
      setError(error.response?.data?.message || 'Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    updateFilter('q', keyword);
    setPage(1);
  };

  if (loading && listings.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-neutral-50 min-h-screen">
      {/* Page header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="page-container py-8">
          <span className="section-label">Marketplace</span>
          <h1 className="text-2xl font-bold text-neutral-900 mb-1">Vehicles for Sale</h1>
          <p className="text-sm text-neutral-500 max-w-xl">
            Browse owner-listed vehicles across all categories. All listings are reviewed
            by VehicleHub before going live. Prices are set independently by each owner.
          </p>

          {/* Keyword search bar */}
          <form onSubmit={handleSearch} className="flex gap-2 mt-5 max-w-lg">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none" />
              <input
                type="search"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Search by brand, model or keyword…"
                className="input pl-9"
                aria-label="Search vehicles for sale"
              />
            </div>
            <button type="submit" className="btn-primary">
              Search
            </button>
          </form>

          {error && (
            <div className="flex items-start gap-2 p-3 mt-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="h-4 w-4 text-danger mt-0.5 flex-shrink-0" />
              <p className="text-sm text-danger">{error}</p>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="page-container py-8">
        <div className="flex gap-7">
          {/* Filter panel (sidebar on desktop, drawer on mobile) */}
          <FilterPanel
            mode="sale"
            filters={filters}
            updateFilter={updateFilter}
            clearFilters={clearFilters}
            hasActiveFilters={hasActiveFilters}
            brands={BRANDS}
            categories={CATEGORIES.filter((c) =>
              listings.some((v) => v.category === c)
            )}
            fuelTypes={FUEL_TYPES}
            isOpen={mobileFiltersOpen}
            onClose={() => setMobileFiltersOpen(false)}
          />

          {/* Listings area */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-4">
              <ActiveFilters
                activeFilterList={activeFilterList}
                updateFilter={updateFilter}
                clearFilters={clearFilters}
              />

              {/* View mode toggle */}
              <div className="flex items-center gap-2 bg-white rounded-lg p-1 border border-neutral-200">
                <button
                  onClick={() => setViewMode('list')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'list'
                      ? 'bg-brand-600 text-white'
                      : 'text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  <List className="h-4 w-4" />
                  <span className="hidden sm:inline">List</span>
                </button>
                <button
                  onClick={() => setViewMode('map')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'map'
                      ? 'bg-brand-600 text-white'
                      : 'text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  <Map className="h-4 w-4" />
                  <span className="hidden sm:inline">Map</span>
                </button>
              </div>
            </div>

            {viewMode === 'list' ? (
              <ListingsGrid
                listings={paginated}
                mode="sale"
                totalCount={totalCount}
                page={page}
                totalPages={totalPages}
                setPage={setPage}
                onClearFilters={clearFilters}
              />
            ) : (
              <MapListView listings={paginated} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyPage;

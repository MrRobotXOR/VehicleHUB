import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, AlertCircle } from 'lucide-react';

import { BRANDS, CATEGORIES, FUEL_TYPES } from '@/data/listings';
import FilterPanel   from '@/components/listings/FilterPanel';
import ActiveFilters from '@/components/listings/ActiveFilters';
import ListingsGrid  from '@/components/listings/ListingsGrid';
import api           from '@/services/api';

const transformListing = (l) => ({
  id:            l._id,
  listingType:   l.listingType,
  brand:         l.brand,
  model:         l.model,
  variant:       l.variant || '',
  year:          l.manufacturingYear,
  category:      l.category,
  fuel:          l.fuelType || '',
  transmission:  l.transmission || '',
  mileage:       l.kilometresDriven ? `${l.kilometresDriven.toLocaleString()} km` : '',
  color:         l.colour || '',
  location:      l.location?.display || l.location?.city || '',
  price:         l.sellingPrice || 0,
  pricePerDay:   l.rentalPrice || 0,
  currency:      'INR',
  images:        l.images || [],
  postedAt:      l.createdAt,
});

const DEFAULT_FILTERS = {
  q: '', category: '', brand: '', location: '',
  fuel: '', transmission: '', yearMin: '', yearMax: '',
  priceMin: '', priceMax: '',
};

const BuyPage = () => {
  const [searchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [listings, setListings]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [page, setPage]           = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters]     = useState({
    ...DEFAULT_FILTERS,
    q:        searchParams.get('q')        || '',
    category: searchParams.get('category') || '',
    location: searchParams.get('location') || '',
  });
  const [sortBy, setSortBy] = useState('latest');
  const [keyword, setKeyword] = useState(searchParams.get('q') || '');

  const updateFilter = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setKeyword('');
    setPage(1);
    setSortBy('latest');
  }, []);

  const hasActiveFilters = Object.values(filters).some(v => v !== '');
  const activeFilterList = Object.entries(filters)
    .filter(([, v]) => v !== '')
    .map(([k, v]) => ({ key: k, value: v }));

  useEffect(() => {
    fetchListings();
  }, [page, filters, sortBy]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchListings = async () => {
    setLoading(true);
    setError('');
    try {
      const sort = sortBy === 'price_asc' ? 'price_asc'
                 : sortBy === 'price_desc' ? 'price_desc'
                 : sortBy === 'year_desc'  ? 'year_desc'
                 : undefined;

      const params = new URLSearchParams({ page, limit: 9 });
      if (filters.q)           params.set('q', filters.q);
      if (filters.category)    params.set('category', filters.category);
      if (filters.brand)       params.set('brand', filters.brand);
      if (filters.location)    params.set('state', filters.location);
      if (filters.fuel)        params.set('fuel', filters.fuel);
      if (filters.transmission)params.set('transmission', filters.transmission);
      if (filters.yearMin)     params.set('yearMin', filters.yearMin);
      if (filters.yearMax)     params.set('yearMax', filters.yearMax);
      if (filters.priceMin)    params.set('minPrice', filters.priceMin);
      if (filters.priceMax)    params.set('maxPrice', filters.priceMax);
      if (sort)                params.set('sort', sort);

      const response = await api.get(`/search/buy?${params}`);
      const data = response.data;

      if (data.success) {
        setListings(data.data.listings.map(transformListing));
        setTotalCount(data.data.pagination.total);
        setTotalPages(data.data.pagination.totalPages);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    updateFilter('q', keyword);
  };

  return (
    <div className="bg-neutral-50 min-h-screen">
      {/* Page header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="page-container py-8">
          <span className="section-label">Marketplace</span>
          <h1 className="text-2xl font-bold text-neutral-900 mb-1">Vehicles for Sale</h1>
          <p className="text-sm text-neutral-500 max-w-xl">
            Browse owner-listed vehicles across all categories. Prices are set independently by each owner.
          </p>

          <form onSubmit={handleSearch} className="flex gap-2 mt-5 max-w-lg">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none" />
              <input
                type="search"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Search by brand, model or keyword…"
                className="input pl-9"
              />
            </div>
            <button type="submit" className="btn-primary">Search</button>
          </form>

          {error && (
            <div className="flex items-start gap-2 p-3 mt-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="h-4 w-4 text-danger mt-0.5 flex-shrink-0" />
              <p className="text-sm text-danger">{error}</p>
            </div>
          )}
        </div>
      </div>

      <div className="page-container py-8">
        <div className="flex gap-7">
          <FilterPanel
            mode="sale"
            filters={filters}
            updateFilter={updateFilter}
            clearFilters={clearFilters}
            hasActiveFilters={hasActiveFilters}
            brands={BRANDS}
            categories={CATEGORIES}
            fuelTypes={FUEL_TYPES}
            isOpen={mobileFiltersOpen}
            onClose={() => setMobileFiltersOpen(false)}
          />

          <div className="flex-1 min-w-0">
            <div className="mb-4">
              <ActiveFilters
                activeFilterList={activeFilterList}
                updateFilter={updateFilter}
                clearFilters={clearFilters}
              />
            </div>

            <ListingsGrid
              listings={listings}
              mode="sale"
              totalCount={totalCount}
              page={page}
              totalPages={totalPages}
              setPage={setPage}
              onClearFilters={clearFilters}
              loading={loading}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyPage;

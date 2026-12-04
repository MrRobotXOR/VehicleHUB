import { useState, useMemo, useCallback } from 'react';

/**
 * Generic filtering + sorting hook for vehicle listings.
 *
 * @param {object[]} allItems   – full unfiltered array
 * @param {string}   mode       – 'sale' | 'rent'
 * @param {object}   initial    – initial filter values (optional, e.g. from URL params)
 */
const useFilters = (allItems, mode = 'sale', initial = {}) => {
  const defaultFilters = {
    q:            initial.q            || '',
    category:     initial.category     || '',
    brand:        initial.brand        || '',
    location:     initial.location     || '',
    fuel:         initial.fuel         || '',
    transmission: initial.transmission || '',
    yearMin:      initial.yearMin      || '',
    yearMax:      initial.yearMax      || '',
    priceMin:     initial.priceMin     || '',
    priceMax:     initial.priceMax     || '',
    availability: initial.availability || '',
  };

  const [filters,  setFilters]  = useState(defaultFilters);
  const [sortBy,   setSortBy]   = useState('latest'); // 'latest' | 'price_asc' | 'price_desc'
  const [page,     setPage]     = useState(1);
  const PER_PAGE = 9;

  const updateFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(defaultFilters);
    setSortBy('latest');
    setPage(1);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const hasActiveFilters = Object.entries(filters).some(
    ([, v]) => v !== '' && v !== undefined
  );

  const activeFilterList = Object.entries(filters)
    .filter(([, v]) => v !== '' && v !== undefined)
    .map(([k, v]) => ({ key: k, value: v }));

  const filteredAndSorted = useMemo(() => {
    let result = [...allItems];
    const { q, category, brand, location, fuel, transmission,
            yearMin, yearMax, priceMin, priceMax, availability } = filters;

    // Keyword search — matches brand, model, variant, description
    if (q.trim()) {
      const term = q.trim().toLowerCase();
      result = result.filter((v) =>
        [v.brand, v.model, v.variant, v.category, v.description]
          .filter(Boolean)
          .some((s) => s.toLowerCase().includes(term))
      );
    }

    if (category)     result = result.filter((v) => v.category === category);
    if (brand)        result = result.filter((v) => v.brand === brand);
    if (fuel)         result = result.filter((v) => v.fuel === fuel);
    if (transmission) result = result.filter((v) => v.transmission === transmission);

    // Location — partial match
    if (location.trim()) {
      const loc = location.trim().toLowerCase();
      result = result.filter((v) => v.location.toLowerCase().includes(loc));
    }

    if (availability) {
      result = result.filter((v) =>
        v.availability?.toLowerCase().includes(availability.toLowerCase())
      );
    }

    if (yearMin) result = result.filter((v) => v.year >= parseInt(yearMin, 10));
    if (yearMax) result = result.filter((v) => v.year <= parseInt(yearMax, 10));

    // Price filters
    const priceField = mode === 'rent' ? 'pricePerDay' : 'price';
    if (priceMin) result = result.filter((v) => (v[priceField] || 0) >= parseInt(priceMin, 10));
    if (priceMax) result = result.filter((v) => (v[priceField] || 0) <= parseInt(priceMax, 10));

    // Sort
    if (sortBy === 'price_asc') {
      result.sort((a, b) => (a[priceField] || 0) - (b[priceField] || 0));
    } else if (sortBy === 'price_desc') {
      result.sort((a, b) => (b[priceField] || 0) - (a[priceField] || 0));
    } else {
      // 'latest' — sort by postedAt desc
      result.sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt));
    }

    return result;
  }, [allItems, filters, sortBy, mode]);

  const totalCount  = filteredAndSorted.length;
  const totalPages  = Math.ceil(totalCount / PER_PAGE);
  const paginated   = filteredAndSorted.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return {
    filters,
    sortBy,
    page,
    totalCount,
    totalPages,
    paginated,
    hasActiveFilters,
    activeFilterList,
    updateFilter,
    clearFilters,
    setSortBy: (v) => { setSortBy(v); setPage(1); },
    setPage,
  };
};

export default useFilters;

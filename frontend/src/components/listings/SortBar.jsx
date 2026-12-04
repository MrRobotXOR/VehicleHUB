import { SlidersHorizontal } from 'lucide-react';

const SORT_OPTIONS_SALE = [
  { value: 'latest',    label: 'Latest'              },
  { value: 'price_asc', label: 'Price: Low to High'  },
  { value: 'price_desc',label: 'Price: High to Low'  },
];

const SORT_OPTIONS_RENT = [
  { value: 'latest',    label: 'Latest'                   },
  { value: 'price_asc', label: 'Daily Rate: Low to High'  },
  { value: 'price_desc',label: 'Daily Rate: High to Low'  },
];

const SortBar = ({ totalCount, sortBy, setSortBy, mode = 'sale', onOpenFilters }) => {
  const options = mode === 'rent' ? SORT_OPTIONS_RENT : SORT_OPTIONS_SALE;

  return (
    <div className="flex items-center justify-between gap-4 mb-4">
      <p className="text-sm text-neutral-600">
        <span className="font-semibold text-neutral-900">{totalCount}</span>{' '}
        {totalCount === 1 ? 'listing' : 'listings'} found
      </p>

      <div className="flex items-center gap-2">
        {/* Mobile filter toggle */}
        <button
          onClick={onOpenFilters}
          className="lg:hidden btn-secondary btn-sm gap-1.5"
          aria-label="Open filters"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filters
        </button>

        {/* Sort select */}
        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="text-xs text-neutral-500 whitespace-nowrap hidden sm:block">
            Sort by:
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input text-sm py-1.5 w-auto pr-8"
            aria-label="Sort listings"
          >
            {options.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default SortBar;

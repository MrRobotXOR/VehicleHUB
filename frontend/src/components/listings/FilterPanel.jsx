import { X } from 'lucide-react';
import { cn } from '@/utils/cn';

/**
 * Reusable sidebar / drawer filter panel.
 * Works for both Buy and Rent pages via the `mode` prop.
 */
const FilterPanel = ({
  mode = 'sale',
  filters,
  updateFilter,
  clearFilters,
  hasActiveFilters,
  brands,
  categories,
  fuelTypes,
  /* mobile */
  isOpen,
  onClose,
}) => {
  const isRent = mode === 'rent';

  const SelectField = ({ label, field, options, placeholder = 'Any' }) => (
    <div>
      <label className="label">{label}</label>
      <select
        value={filters[field]}
        onChange={(e) => updateFilter(field, e.target.value)}
        className="input text-sm"
        aria-label={label}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );

  const content = (
    <div className="flex flex-col h-full">
      {/* Panel header */}
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-sm font-semibold text-neutral-900">Filters</h2>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-xs text-brand-600 font-medium hover:text-brand-700"
            >
              Clear all
            </button>
          )}
          {/* Mobile close */}
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden p-1.5 rounded hover:bg-neutral-100 text-neutral-500"
              aria-label="Close filters"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-5 overflow-y-auto">
        {/* Category */}
        <SelectField
          label="Category"
          field="category"
          options={categories}
        />

        {/* Brand */}
        <SelectField
          label="Brand"
          field="brand"
          options={brands}
        />

        {/* Location */}
        <div>
          <label className="label">{isRent ? 'City / Location' : 'Location'}</label>
          <input
            type="text"
            value={filters.location}
            onChange={(e) => updateFilter('location', e.target.value)}
            placeholder={isRent ? 'City, PIN or area…' : 'City or state…'}
            className="input text-sm"
            aria-label={isRent ? 'Rental location' : 'Location'}
          />
        </div>

        {/* Fuel */}
        <SelectField
          label="Fuel Type"
          field="fuel"
          options={fuelTypes}
        />

        {/* Transmission (sale only) */}
        {!isRent && (
          <SelectField
            label="Transmission"
            field="transmission"
            options={['Automatic', 'Manual']}
          />
        )}

        {/* Year range */}
        <div>
          <label className="label">Manufacturing Year</label>
          <div className="flex gap-2">
            <input
              type="number"
              value={filters.yearMin}
              onChange={(e) => updateFilter('yearMin', e.target.value)}
              placeholder="From"
              min="2000"
              max="2026"
              className="input text-sm"
              aria-label="Year from"
            />
            <input
              type="number"
              value={filters.yearMax}
              onChange={(e) => updateFilter('yearMax', e.target.value)}
              placeholder="To"
              min="2000"
              max="2026"
              className="input text-sm"
              aria-label="Year to"
            />
          </div>
        </div>

        {/* Price range */}
        <div>
          <label className="label">
            {isRent ? 'Daily Rate (USD)' : 'Price Range (USD)'}
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              value={filters.priceMin}
              onChange={(e) => updateFilter('priceMin', e.target.value)}
              placeholder="Min"
              min="0"
              className="input text-sm"
              aria-label="Minimum price"
            />
            <input
              type="number"
              value={filters.priceMax}
              onChange={(e) => updateFilter('priceMax', e.target.value)}
              placeholder="Max"
              min="0"
              className="input text-sm"
              aria-label="Maximum price"
            />
          </div>
        </div>

        {/* Availability (rent only) */}
        {isRent && (
          <SelectField
            label="Availability"
            field="availability"
            options={['Weekdays', 'Weekends', 'Daily']}
          />
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-56 flex-shrink-0">
        <div className="sticky top-20 card p-5">
          {content}
        </div>
      </aside>

      {/* Mobile drawer overlay */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-neutral-950/50"
            onClick={onClose}
            aria-hidden="true"
          />
          {/* Panel */}
          <div className="relative ml-auto w-72 max-w-full h-full bg-white shadow-xl p-5 overflow-y-auto">
            {content}
          </div>
        </div>
      )}
    </>
  );
};

export default FilterPanel;

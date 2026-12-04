import { X } from 'lucide-react';

const LABEL_MAP = {
  q:            'Keyword',
  category:     'Category',
  brand:        'Brand',
  location:     'Location',
  fuel:         'Fuel',
  transmission: 'Transmission',
  yearMin:      'Year from',
  yearMax:      'Year to',
  priceMin:     'Price min',
  priceMax:     'Price max',
  availability: 'Availability',
};

const ActiveFilters = ({ activeFilterList, updateFilter, clearFilters }) => {
  if (!activeFilterList.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      <span className="text-xs text-neutral-500 font-medium">Active:</span>

      {activeFilterList.map(({ key, value }) => (
        <span
          key={key}
          className="inline-flex items-center gap-1.5 text-xs font-medium bg-brand-50 text-brand-700
                     border border-brand-200 rounded-full px-3 py-1"
        >
          <span className="text-brand-400">{LABEL_MAP[key] ?? key}:</span>
          {String(value)}
          <button
            onClick={() => updateFilter(key, '')}
            className="ml-0.5 text-brand-400 hover:text-brand-700 transition-colors"
            aria-label={`Remove ${LABEL_MAP[key]} filter`}
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}

      <button
        onClick={clearFilters}
        className="text-xs text-neutral-500 hover:text-danger transition-colors underline"
      >
        Clear all
      </button>
    </div>
  );
};

export default ActiveFilters;

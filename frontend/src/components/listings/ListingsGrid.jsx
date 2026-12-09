import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import VehicleCard from '@/components/ui/VehicleCard';

const ListingsGrid = ({
  listings,
  mode = 'sale',
  totalCount,
  page,
  totalPages,
  setPage,
  onClearFilters,
  loading = false,
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="rounded-xl bg-neutral-100 animate-pulse h-64" />
        ))}
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="card p-16 text-center">
        <Search className="h-10 w-10 text-neutral-300 mx-auto mb-4" strokeWidth={1} />
        <h2 className="text-base font-semibold text-neutral-700 mb-1">No listings match your filters</h2>
        <p className="text-sm text-neutral-400 mb-5 max-w-xs mx-auto">
          Try adjusting or clearing your filters to see more results.
        </p>
        <button onClick={onClearFilters} className="btn-secondary btn-sm">
          Clear Filters
        </button>
      </div>
    );
  }

  return (
    <>
      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {listings.map((vehicle) => (
          <VehicleCard key={vehicle.id} vehicle={vehicle} variant={mode} />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn-secondary btn-sm px-2.5"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-8 h-8 text-sm rounded font-medium transition-colors ${
                p === page
                  ? 'bg-brand-600 text-white'
                  : 'text-neutral-600 hover:bg-neutral-100'
              }`}
              aria-label={`Page ${p}`}
              aria-current={p === page ? 'page' : undefined}
            >
              {p}
            </button>
          ))}

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="btn-secondary btn-sm px-2.5"
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </>
  );
};

export default ListingsGrid;

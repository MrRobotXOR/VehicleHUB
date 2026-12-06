import { useState, useEffect } from 'react';
import { MapPin, List, Map as MapIcon } from 'lucide-react';

const MapView = ({ listings }) => {
  const [markers, setMarkers] = useState([]);

  useEffect(() => {
    // In a real implementation, this would use Google Maps or Mapbox
    // For now, we'll just display a message about the map functionality
    setMarkers(
      listings.map((listing) => ({
        id: listing.id,
        brand: listing.brand,
        model: listing.model,
        year: listing.manufacturingYear,
        price: listing.sellingPrice || listing.rentalPrice,
        location: listing.location?.display || listing.location?.city || '',
      }))
    );
  }, [listings]);

  return (
    <div className="w-full h-[600px] bg-gray-200 rounded-lg flex flex-col items-center justify-center overflow-hidden">
      {/* Map placeholder */}
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <MapIcon className="h-16 w-16 text-gray-400 mb-4" strokeWidth={1} />
        <h3 className="text-lg font-semibold text-gray-700 mb-2">Interactive Map</h3>
        <p className="text-sm text-gray-500 max-w-md mb-4">
          Map view would show vehicle locations with markers. Click on a marker to see vehicle details.
          This feature requires a mapping provider API key in your environment configuration.
        </p>
        <div className="text-xs text-gray-400 bg-white px-4 py-2 rounded border border-gray-200">
          Map data: {listings.length} vehicles loaded
        </div>
      </div>

      {/* Map controls (overlay) */}
      <div className="absolute top-4 right-4 flex flex-col gap-2">
        <button className="bg-white p-2 rounded shadow hover:bg-gray-50" title="Toggle fullscreen">
          <MapIcon className="h-5 w-5 text-gray-600" />
        </button>
      </div>

      {/* Markers overlay (simulated) */}
      <div className="absolute inset-0 pointer-events-none">
        {listings.slice(0, 5).map((listing, i) => (
          <div
            key={listing.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
            style={{
              left: `${20 + (i * 15)}%`,
              top: `${20 + (i * 15)}%`,
            }}
          >
            <div className="bg-brand-600 text-white rounded-full w-8 h-8 flex items-center justify-center shadow-lg">
              <MapPin className="h-4 w-4" />
            </div>
            <div className="mt-1 px-2 py-1 bg-white rounded text-xs shadow">
              {listing.brand} {listing.model}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const MapListView = ({ listings, mode = 'list' }) => {
  const [viewMode, setViewMode] = useState(mode === 'map' ? 'map' : 'list');

  return (
    <div className="flex flex-col h-full">
      {/* Toggle buttons */}
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => setViewMode('list')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            viewMode === 'list'
              ? 'bg-brand-600 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          <List className="h-4 w-4" />
          List View
        </button>

        <button
          onClick={() => setViewMode('map')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            viewMode === 'map'
              ? 'bg-brand-600 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
        >
          <MapIcon className="h-4 w-4" />
          Map View
        </button>
      </div>

      {/* Content */}
      {viewMode === 'list' ? (
        <div className="space-y-4">
          {listings.map((listing) => (
            <div key={listing.id} className="card p-4">
              <div className="flex items-start gap-4">
                <div className="h-16 w-16 bg-gray-200 rounded overflow-hidden flex-shrink-0">
                  {listing.images && listing.images.length > 0 ? (
                    <img
                      src={listing.images[0].url}
                      alt={listing.brand}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      No Image
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-gray-900 truncate">
                    {listing.year} {listing.brand} {listing.model}
                  </h4>
                  <p className="text-sm text-gray-500 mt-1 truncate">
                    {listing.category} • {listing.location?.display || listing.location?.city || 'Unknown location'}
                  </p>
                  <p className="text-lg font-bold text-brand-600 mt-2">
                    {listing.listingType === 'rent'
                      ? `$${listing.rentalPrice}/day`
                      : `$${listing.sellingPrice?.toLocaleString()}`}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <MapView listings={listings} />
      )}
    </div>
  );
};

export default MapListView;

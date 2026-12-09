import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import api from '@/services/api';

const AvailabilityCalendarPage = () => {
  const [listingId, setListingId]       = useState('');
  const [myListings, setMyListings]     = useState([]);
  const [availability, setAvailability] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [loading, setLoading]           = useState(false);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [error, setError]               = useState(null);

  // Fetch the user's rental listings on mount
  useEffect(() => {
    const fetchMyRentalListings = async () => {
      try {
        const response = await api.get('/listings/my?listingType=rent&limit=50');
        if (response.data.success) {
          setMyListings(response.data.data.listings || []);
        }
      } catch (err) {
        console.error('Failed to fetch listings:', err);
      } finally {
        setListingsLoading(false);
      }
    };
    fetchMyRentalListings();
  }, []);

  useEffect(() => {
    if (listingId) fetchAvailability();
  }, [listingId, currentMonth]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchAvailability = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/rental-requests/owner/availability/${listingId}`);
      setAvailability(response.data.data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load availability');
    } finally {
      setLoading(false);
    }
  };

  const handleListingChange = (e) => {
    setListingId(e.target.value);
    setAvailability(null);
    setCurrentMonth(new Date());
  };

  const getDaysInMonth = (date) => {
    const year     = date.getFullYear();
    const month    = date.getMonth();
    const days     = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    return { days, firstDay, year, month };
  };

  const isDateBlocked = (date) => {
    if (!availability?.occupiedRanges) return false;
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    return availability.occupiedRanges.some(range => {
      const start = new Date(range.startDate);
      const end   = new Date(range.endDate);
      end.setHours(23, 59, 59, 999);
      return checkDate >= start && checkDate <= end;
    });
  };

  const isDateAvailable = (date) => {
    if (!availability?.availableFrom || !availability?.availableUntil) return true;
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    const from  = new Date(availability.availableFrom);
    const until = new Date(availability.availableUntil);
    until.setHours(23, 59, 59, 999);
    return checkDate >= from && checkDate <= until;
  };

  const navigateMonth = (dir) => {
    const d = new Date(currentMonth);
    d.setMonth(d.getMonth() + dir);
    setCurrentMonth(d);
  };

  const monthName = (date) =>
    date.toLocaleString('default', { month: 'long', year: 'numeric' });

  const renderCalendar = () => {
    const { days, firstDay, year, month } = getDaysInMonth(currentMonth);
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">{monthName(currentMonth)}</h3>
          <div className="flex items-center gap-2">
            <button onClick={() => navigateMonth(-1)} className="p-2 hover:bg-gray-100 rounded-lg">
              <ChevronLeft className="h-5 w-5 text-gray-600" />
            </button>
            <button onClick={() => navigateMonth(1)} className="p-2 hover:bg-gray-100 rounded-lg">
              <ChevronRight className="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex gap-4 mb-4 flex-wrap text-xs text-gray-600">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-green-100 border-2 border-green-600 inline-block" />
            Available
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-red-100 border-2 border-red-600 inline-block" />
            Booked
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-gray-200 border-2 border-gray-400 inline-block" />
            Outside range
          </span>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {weekDays.map(d => (
            <div key={d} className="text-center text-xs font-medium text-gray-500 py-2">{d}</div>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`e-${i}`} className="h-10" />
          ))}
          {Array.from({ length: days }, (_, i) => i + 1).map(day => {
            const date            = new Date(year, month, day);
            const blocked         = isDateBlocked(date);
            const outsideRange    = !isDateAvailable(date);
            let cls = 'h-10 rounded-lg flex items-center justify-center text-sm';
            if (outsideRange) cls += ' bg-gray-100 text-gray-300';
            else if (blocked)  cls += ' bg-red-50 text-red-600 cursor-not-allowed';
            else               cls += ' bg-white hover:bg-green-50 border border-gray-200 cursor-default';
            return (
              <div key={day} className={cls}>{day}</div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Availability Calendar</h1>
        <p className="text-gray-600 mt-1">View booked and available dates for your rental vehicles.</p>
      </div>

      {/* Listing selector */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Select Rental Vehicle</label>
        {listingsLoading ? (
          <div className="h-10 bg-gray-100 animate-pulse rounded-lg" />
        ) : myListings.length === 0 ? (
          <p className="text-sm text-gray-500">
            You have no rental listings.{' '}
            <a href="/dashboard/add-listing" className="text-blue-600 hover:underline">Add one</a>.
          </p>
        ) : (
          <select
            value={listingId}
            onChange={handleListingChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">-- Select a vehicle --</option>
            {myListings.map((l) => (
              <option key={l._id} value={l._id}>
                {l.manufacturingYear} {l.brand} {l.model}{l.variant ? ` ${l.variant}` : ''}
              </option>
            ))}
          </select>
        )}
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 flex justify-between">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="font-medium text-red-800">✕</button>
        </div>
      )}

      {listingId && loading && !availability && (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        </div>
      )}

      {listingId && availability && (
        <div className="space-y-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4 text-sm text-gray-600">
            {availability.availableFrom
              ? `Available from: ${new Date(availability.availableFrom).toLocaleDateString()}`
              : 'No availability start date set'}
            {availability.availableUntil
              ? ` · Until: ${new Date(availability.availableUntil).toLocaleDateString()}`
              : ''}
          </div>
          {renderCalendar()}
        </div>
      )}
    </div>
  );
};

export default AvailabilityCalendarPage;

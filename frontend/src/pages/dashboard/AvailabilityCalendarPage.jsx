import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar, Play, Pause, X } from 'lucide-react';
import api from '@/services/api';

const AvailabilityCalendarPage = () => {
  const [listingId, setListingId] = useState('');
  const [availability, setAvailability] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDates, setSelectedDates] = useState([]);
  const [pauseReason, setPauseReason] = useState('');
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockDates, setBlockDates] = useState([]);

  useEffect(() => {
    if (listingId) {
      fetchAvailability();
    }
  }, [listingId, currentMonth]);

  const fetchAvailability = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('vh_token');
      const response = await api.get(`/rental-requests/owner/availability/${listingId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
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
    const year = date.getFullYear();
    const month = date.getMonth();
    const days = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    
    return { days, firstDay, year, month };
  };

  const isDateBlocked = (date) => {
    if (!availability || !availability.occupiedRanges) return false;
    
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    
    return availability.occupiedRanges.some(range => {
      const start = new Date(range.startDate);
      const end = new Date(range.endDate);
      end.setHours(23, 59, 59, 999);
      return checkDate >= start && checkDate <= end;
    });
  };

  const isDateAvailable = (date) => {
    if (!availability || !availability.availableFrom || !availability.availableUntil) return true;
    
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    
    const from = new Date(availability.availableFrom);
    const until = new Date(availability.availableUntil);
    until.setHours(23, 59, 59, 999);
    
    return checkDate >= from && checkDate <= until;
  };

  const handlePauseListing = async () => {
    try {
      const token = localStorage.getItem('vh_token');
      const response = await api.patch(`/listings/${listingId}/pause`, {
        reason: pauseReason,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (response.data.success) {
        fetchAvailability();
        setShowPauseModal(false);
        setPauseReason('');
        setError(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to pause listing');
    }
  };

  const handleResumeListing = async () => {
    try {
      const token = localStorage.getItem('vh_token');
      const response = await api.patch(`/listings/${listingId}/resume`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (response.data.success) {
        fetchAvailability();
        setError(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resume listing');
    }
  };

  const getMonthName = (monthIndex) => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'];
    return months[monthIndex];
  };

  const navigateMonth = (direction) => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentMonth(newDate);
  };

  const renderCalendar = () => {
    const { days, firstDay, year, month } = getDaysInMonth(currentMonth);
    const daysArray = Array.from({ length: days }, (_, i) => i + 1);
    const emptyDays = Array.from({ length: firstDay }, (_, i) => i);

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {getMonthName(month)} {year}
            </h3>
            {availability && (
              <p className="text-sm text-gray-500 mt-1">
                {availability.availableFrom ? `Available from: ${new Date(availability.availableFrom).toLocaleDateString()}` : 'No availability start date'}
              </p>
            )}
          </div>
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
        <div className="flex gap-4 mb-6 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded bg-green-100 border-2 border-green-600"></div>
            <span className="text-xs text-gray-600">Available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded bg-red-100 border-2 border-red-600"></div>
            <span className="text-xs text-gray-600">Blocked/Booked</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded bg-gray-200 border-2 border-gray-400"></div>
            <span className="text-xs text-gray-600">Outside availability</span>
          </div>
        </div>

        {/* Days of week */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekDays.map(day => (
            <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {emptyDays.map(day => (
            <div key={`empty-${day}`} className="h-10"></div>
          ))}
          
          {daysArray.map(day => {
            const date = new Date(year, month, day);
            const isBlocked = isDateBlocked(date);
            const isOutsideRange = !isDateAvailable(date);
            const isSelected = selectedDates.some(sd => sd.getTime() === date.getTime());

            let cellClass = 'h-10 rounded-lg flex items-center justify-center text-sm transition-colors';
            
            if (isOutsideRange) {
              cellClass += ' bg-gray-100 text-gray-300';
            } else if (isBlocked) {
              cellClass += ' bg-red-50 text-red-600 cursor-not-allowed';
            } else {
              cellClass += ' bg-white hover:bg-green-50 cursor-pointer border border-gray-200';
              if (isSelected) {
                cellClass += ' bg-green-600 text-white';
              }
            }

            return (
              <div
                key={day}
                className={cellClass}
                onClick={() => {
                  if (!isBlocked && !isOutsideRange) {
                    if (isSelected) {
                      setSelectedDates(selectedDates.filter(d => d.getTime() !== date.getTime()));
                    } else {
                      setSelectedDates([...selectedDates, date]);
                    }
                  }
                }}
              >
                {day}
              </div>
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
        <p className="text-gray-600 mt-1">Manage your rental vehicle availability and block dates</p>
      </div>

      {/* Listing selector */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Rental Vehicle
        </label>
        <select
          value={listingId}
          onChange={handleListingChange}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">-- Select a vehicle --</option>
          {/* This would be populated with owner's rental listings */}
          <option value="1">2022 Toyota Camry</option>
          <option value="2">2021 Honda CR-V</option>
        </select>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">
          {error}
          <button onClick={() => setError(null)} className="ml-2 font-medium text-red-800">
            ✕
          </button>
        </div>
      )}

      {listingId && !availability && loading && (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      )}

      {listingId && availability && (
        <div className="space-y-6">
          {/* Listing info */}
          <div className="card p-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {availability.listingId}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {availability.availableFrom 
                    ? `Available from: ${new Date(availability.availableFrom).toLocaleDateString()}` 
                    : 'No start date set'}
                </p>
              </div>
              
              {availability.listingType === 'rent' && (
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowPauseModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-amber-100 text-amber-800 rounded-lg hover:bg-amber-200"
                  >
                    <Pause className="h-4 w-4" />
                    Pause Listing
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Calendar */}
          {renderCalendar()}

          {/* Block dates form */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Block Dates</h3>
            <p className="text-sm text-gray-600 mb-4">
              Select dates to block from being booked. Blocked dates will show as unavailable.
            </p>
            
            {selectedDates.length > 0 ? (
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                    Selected dates ({selectedDates.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedDates.slice(0, 5).map((date, i) => (
                      <span key={i} className="px-2 py-1 bg-gray-100 rounded text-xs">
                        {date.toLocaleDateString()}
                      </span>
                    ))}
                    {selectedDates.length > 5 && (
                      <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                        +{selectedDates.length - 5} more
                      </span>
                    )}
                  </div>
                </div>
                
                <button
                  onClick={() => setShowBlockModal(true)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                >
                  Block Selected Dates
                </button>
              </div>
            ) : (
              <p className="text-sm text-gray-500 italic">
                Click on available dates to select them for blocking
              </p>
            )}
          </div>
        </div>
      )}

      {/* Pause Modal */}
      {showPauseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Pause Rental Listing</h3>
              <p className="text-sm text-gray-600 mt-1">
                temporarily make your vehicle unavailable for rental
              </p>
            </div>
            <div className="p-6">
              <textarea
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 min-h-[80px]"
                placeholder="Enter pause reason (optional)..."
                value={pauseReason}
                onChange={e => setPauseReason(e.target.value)}
              ></textarea>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowPauseModal(false);
                  setPauseReason('');
                }}
                className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handlePauseListing}
                className="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700"
              >
                Pause Listing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Block Dates Modal */}
      {showBlockModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Block Dates</h3>
              <p className="text-sm text-gray-600 mt-1">
                These dates will be unavailable for booking
              </p>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-700 mb-4">
                {selectedDates.length} date(s) selected
              </p>
              
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {selectedDates.map((date, i) => (
                  <div key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm text-gray-700">
                      {date.toLocaleDateString()}
                    </span>
                    <button
                      onClick={() => {
                        setSelectedDates(selectedDates.filter(d => d.getTime() !== date.getTime()));
                      }}
                      className="text-red-600 hover:text-red-800"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => setShowBlockModal(false)}
                className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowBlockModal(false);
                  setSelectedDates([]);
                  setError('Blocking dates feature coming soon');
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Block Dates
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AvailabilityCalendarPage;

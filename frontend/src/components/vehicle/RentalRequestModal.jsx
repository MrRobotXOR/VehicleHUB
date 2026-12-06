import { useState, useEffect, useRef } from 'react';
import { X, MessageSquare, CheckCircle2, AlertCircle, Calendar, Lock } from 'lucide-react';

const EMPTY_FORM = { startDate: '', endDate: '', message: '', specialRequests: '' };

const validate = (form, vehicle) => {
  const errors = {};
  
  if (!form.startDate) errors.startDate = 'Start date is required.';
  if (!form.endDate) errors.endDate = 'End date is required.';
  
  if (form.startDate && form.endDate) {
    const start = new Date(form.startDate);
    const end = new Date(form.endDate);
    
    if (start >= end) {
      errors.endDate = 'End date must be after start date.';
    }
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (start < today) {
      errors.startDate = 'Start date cannot be in the past.';
    }
    
    // Calculate duration in days
    const timeDiff = end.getTime() - start.getTime();
    const duration = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    if (vehicle.minimumRentalDuration && duration < vehicle.minimumRentalDuration) {
      errors.startDate = `Minimum rental duration is ${vehicle.minimumRentalDuration} day(s).`;
    }
    
    if (duration < 1) {
      errors.endDate = 'Duration must be at least 1 day.';
    }
  }
  
  if (!form.message.trim()) errors.message = 'Please describe your rental request.';
  else if (form.message.trim().length < 10) errors.message = 'Message must be at least 10 characters.';
  
  return errors;
};

const RentalRequestModal = ({ vehicle, isOpen, onClose }) => {
  const { id, brand, model, variant, year, listingType, rentalPrice, rentalPriceUnit, minimumRentalDuration, securityDeposit, rentalTerms } = vehicle || {};
  
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [priceBreakdown, setPriceBreakdown] = useState({ days: 0, total: 0, deposit: 0 });
  const firstInputRef = useRef(null);

  // Focus first input when modal opens; reset on close
  useEffect(() => {
    if (isOpen) {
      setForm(EMPTY_FORM);
      setErrors({});
      setSubmitted(false);
      setPriceBreakdown({ days: 0, total: 0, deposit: 0 });
      setTimeout(() => firstInputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Trap Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  // Calculate price when dates change
  useEffect(() => {
    if (form.startDate && form.endDate && rentalPrice) {
      const start = new Date(form.startDate);
      const end = new Date(form.endDate);
      const timeDiff = end.getTime() - start.getTime();
      const days = Math.ceil(timeDiff / (1000 * 3600 * 24));
      
      if (days > 0) {
        setPriceBreakdown({
          days,
          total: rentalPrice * days,
          deposit: securityDeposit || 0,
        });
      } else {
        setPriceBreakdown({ days: 0, total: 0, deposit: securityDeposit || 0 });
      }
    }
  }, [form.startDate, form.endDate, rentalPrice, securityDeposit]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate(form, vehicle);
    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }
    
    setLoading(true);
    try {
      const token = localStorage.getItem('vh_token');
      if (!token) {
        // Redirect to login if not authenticated
        window.location.href = '/login?redirect=/rent';
        return;
      }
      
      const response = await fetch(`/api/v1/rental-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          listingId: id,
          startDate: form.startDate,
          endDate: form.endDate,
          message: form.message,
          specialRequests: form.specialRequests,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSubmitted(true);
      } else {
        setErrors({ submit: data.message || 'Failed to submit rental request' });
      }
    } catch (error) {
      console.error('Failed to submit rental request:', error);
      setErrors({ submit: 'Failed to submit rental request. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rental-modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-neutral-950/60"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-neutral-100">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-brand-50">
              <Calendar className="h-5 w-5 text-brand-600" />
            </div>
            <div>
              <h2 id="rental-modal-title" className="text-sm font-semibold text-neutral-900">
                Request Rental
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                {year} {brand} {model} {variant}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-neutral-100 text-neutral-500"
            aria-label="Close rental request form"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5">
          {submitted ? (
            /* Success state */
            <div className="text-center py-6">
              <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-4" strokeWidth={1.5} />
              <h3 className="text-base font-semibold text-neutral-900 mb-2">
                Rental Request Submitted
              </h3>
              <p className="text-sm text-neutral-500 leading-relaxed mb-4">
                Your rental request has been submitted. VehicleHub will coordinate with the vehicle owner.
                <strong className="block mt-2 text-brand-700">Your booking is not confirmed yet.</strong>
              </p>
              <button onClick={onClose} className="btn-primary">
                Done
              </button>
            </div>
          ) : (
            /* Form */
            <>
              {errors.submit && (
                <div className="flex items-start gap-2 p-3 mb-4 bg-red-50 border border-red-200 rounded-lg">
                  <AlertCircle className="h-4 w-4 text-danger mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-danger">{errors.submit}</p>
                </div>
              )}
              
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-4">
                <p className="text-xs text-blue-800 leading-relaxed">
                  <strong className="block mb-1">VehicleHub will coordinate with the owner.</strong>
                  After you submit this request, VehicleHub will notify the owner. Your booking is
                  <strong> not confirmed</strong> until the owner accepts and VehicleHub confirms availability.
                </p>
              </div>

              <p className="text-xs font-semibold text-neutral-700 mb-3">Rental Details</p>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {/* Price Summary */}
                {priceBreakdown.days > 0 && (
                  <div className="bg-neutral-50 rounded-lg p-3 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-neutral-600">{priceBreakdown.days} day{priceBreakdown.days > 1 ? 's' : ''}</span>
                      <span className="font-medium text-neutral-900">
                        ₹{priceBreakdown.total.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-neutral-600">Daily rate</span>
                      <span className="font-medium text-neutral-900">
                        ₹{rentalPrice.toLocaleString('en-IN')}/{rentalPriceUnit}
                      </span>
                    </div>
                    {securityDeposit > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-neutral-600 flex items-center gap-1">
                          <Lock className="h-3 w-3" /> Security Deposit
                        </span>
                        <span className="font-medium text-neutral-900">
                          ₹{securityDeposit.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}
                    {minimumRentalDuration && (
                      <div className="flex justify-between text-xs text-neutral-500">
                        <span>Minimum rental:</span>
                        <span>{minimumRentalDuration} day(s)</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Start Date */}
                <div>
                  <label htmlFor="rental-startDate" className="label">
                    Start Date <span className="text-danger">*</span>
                  </label>
                  <input
                    ref={firstInputRef}
                    id="rental-startDate"
                    name="startDate"
                    type="date"
                    value={form.startDate}
                    onChange={handleChange}
                    className={`input ${errors.startDate ? 'border-danger focus:ring-danger' : ''}`}
                  />
                  {errors.startDate && (
                    <p className="form-error flex items-center gap-1 mt-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.startDate}
                    </p>
                  )}
                </div>

                {/* End Date */}
                <div>
                  <label htmlFor="rental-endDate" className="label">
                    End Date <span className="text-danger">*</span>
                  </label>
                  <input
                    id="rental-endDate"
                    name="endDate"
                    type="date"
                    value={form.endDate}
                    onChange={handleChange}
                    className={`input ${errors.endDate ? 'border-danger focus:ring-danger' : ''}`}
                  />
                  {errors.endDate && (
                    <p className="form-error flex items-center gap-1 mt-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.endDate}
                    </p>
                  )}
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="rental-message" className="label">
                    Your Request <span className="text-danger">*</span>
                  </label>
                  <textarea
                    id="rental-message"
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    rows={4}
                    className={`input resize-none ${errors.message ? 'border-danger focus:ring-danger' : ''}`}
                    placeholder="e.g. I would like to rent this vehicle for a weekend trip..."
                  />
                  {errors.message && (
                    <p className="form-error flex items-center gap-1 mt-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Special Requests */}
                <div>
                  <label htmlFor="rental-specialRequests" className="label">
                    Special Requests
                    <span className="text-neutral-400 font-normal ml-1">(optional)</span>
                  </label>
                  <textarea
                    id="rental-specialRequests"
                    name="specialRequests"
                    value={form.specialRequests}
                    onChange={handleChange}
                    rows={2}
                    className={`input resize-none ${errors.specialRequests ? 'border-danger focus:ring-danger' : ''}`}
                    placeholder="e.g. Need child seat, driver required, etc."
                  />
                </div>

                {rentalTerms && (
                  <div className="bg-amber-50 border border-amber-100 rounded-lg p-3">
                    <p className="text-xs font-semibold text-amber-900 mb-1">Rental Terms:</p>
                    <p className="text-xs text-amber-800 leading-relaxed">{rentalTerms}</p>
                  </div>
                )}

                <div className="flex gap-3 pt-1">
                  <button type="submit" className="btn-primary flex-1">
                    Submit Request
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RentalRequestModal;

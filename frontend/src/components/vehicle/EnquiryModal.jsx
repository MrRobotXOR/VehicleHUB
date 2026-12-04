import { useState, useEffect, useRef } from 'react';
import { X, MessageSquare, CheckCircle2, AlertCircle } from 'lucide-react';

const EMPTY_FORM = { name: '', email: '', phone: '', message: '' };

const validate = (form) => {
  const errors = {};
  if (!form.name.trim())                       errors.name    = 'Your name is required.';
  if (!form.email.trim())                      errors.email   = 'Email address is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
                                               errors.email   = 'Enter a valid email address.';
  if (form.phone && !/^[+\d\s\-()]{7,20}$/.test(form.phone))
                                               errors.phone   = 'Enter a valid phone number.';
  if (!form.message.trim())                    errors.message = 'Please describe your enquiry.';
  else if (form.message.trim().length < 10)   errors.message = 'Message must be at least 10 characters.';
  return errors;
};

const EnquiryModal = ({ vehicle, isOpen, onClose }) => {
  const { id, brand, model, variant, year, listingType, owner } = vehicle || {};
  const [form,      setForm]      = useState(EMPTY_FORM);
  const [errors,    setErrors]    = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading,   setLoading]   = useState(false);
  const firstInputRef = useRef(null);

  // Focus first input when modal opens; reset on close
  useEffect(() => {
    if (isOpen) {
      setForm(EMPTY_FORM);
      setErrors({});
      setSubmitted(false);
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

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate(form);
    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }
    
    setLoading(true);
    try {
      const response = await fetch(`/api/v1/enquiries/vehicle/${id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          message: form.message,
          preferredContactMethod: 'email',
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSubmitted(true);
      } else {
        setErrors({ submit: data.message || 'Failed to submit enquiry' });
      }
    } catch (error) {
      console.error('Failed to submit enquiry:', error);
      setErrors({ submit: 'Failed to submit enquiry. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const { brand, model, variant, year, listingType } = vehicle || {};

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-title"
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
              <MessageSquare className="h-5 w-5 text-brand-600" />
            </div>
            <div>
              <h2 id="enquiry-modal-title" className="text-sm font-semibold text-neutral-900">
                Enquire About This Vehicle
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                {year} {brand} {model} {variant}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-neutral-100 text-neutral-500"
            aria-label="Close enquiry form"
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
                Enquiry Received
              </h3>
              <p className="text-sm text-neutral-500 leading-relaxed mb-5 max-w-xs mx-auto">
                Your interest has been noted. The VehicleHub team will review your enquiry
                and get in touch with you to coordinate next steps with the vehicle owner.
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
              
              <p className="text-xs text-neutral-500 mb-5 leading-relaxed">
                Fill in your details below. The VehicleHub admin will review your enquiry
                and coordinate communication with the vehicle owner on your behalf.
              </p>

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {/* Name */}
                <div>
                  <label htmlFor="enq-name" className="label">
                    Full Name <span className="text-danger">*</span>
                  </label>
                  <input
                    ref={firstInputRef}
                    id="enq-name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    className={`input ${errors.name ? 'border-danger focus:ring-danger' : ''}`}
                    placeholder="John Smith"
                    autoComplete="name"
                  />
                  {errors.name && (
                    <p className="form-error flex items-center gap-1 mt-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="enq-email" className="label">
                    Email Address <span className="text-danger">*</span>
                  </label>
                  <input
                    id="enq-email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    className={`input ${errors.email ? 'border-danger focus:ring-danger' : ''}`}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                  {errors.email && (
                    <p className="form-error flex items-center gap-1 mt-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label htmlFor="enq-phone" className="label">
                    Phone Number
                    <span className="text-neutral-400 font-normal ml-1">(optional)</span>
                  </label>
                  <input
                    id="enq-phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    className={`input ${errors.phone ? 'border-danger focus:ring-danger' : ''}`}
                    placeholder="+1 555 000 0000"
                    autoComplete="tel"
                  />
                  {errors.phone && (
                    <p className="form-error flex items-center gap-1 mt-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.phone}
                    </p>
                  )}
                </div>

                {/* Message */}
                <div>
                  <label htmlFor="enq-message" className="label">
                    Your Enquiry <span className="text-danger">*</span>
                  </label>
                  <textarea
                    id="enq-message"
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    rows={4}
                    className={`input resize-none ${errors.message ? 'border-danger focus:ring-danger' : ''}`}
                    placeholder={
                      listingType === 'rent'
                        ? 'e.g. I am interested in renting from 15 Jan for 3 days. Please confirm availability.'
                        : 'e.g. I am interested in this vehicle. Can we arrange a viewing?'
                    }
                  />
                  {errors.message && (
                    <p className="form-error flex items-center gap-1 mt-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex gap-3 pt-1">
                  <button type="submit" className="btn-primary flex-1">
                    Send Enquiry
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

export default EnquiryModal;

import { useState, useRef } from 'react';
import {
  Upload, X, Image as ImageIcon, AlertCircle,
  Loader2, ChevronDown, Info,
} from 'lucide-react';
import {
  CATEGORIES, FUEL_TYPES, TRANSMISSION_TYPES, CONDITIONS,
  RENTAL_PRICE_UNITS, DRIVE_TYPES, YEAR_OPTIONS,
} from '@/utils/listingConstants';
import { cn } from '@/utils/cn';

/* ── Field helpers ───────────────────────────────────────────────────────── */
const Field = ({ label, required, error, hint, children }) => (
  <div>
    <label className="label">
      {label}
      {required && <span className="text-danger ml-0.5">*</span>}
    </label>
    {children}
    {hint && !error && <p className="text-xs text-neutral-400 mt-1">{hint}</p>}
    {error && (
      <p className="form-error flex items-center gap-1 mt-1">
        <AlertCircle className="h-3 w-3 flex-shrink-0" />
        {error}
      </p>
    )}
  </div>
);

const SelectField = ({ label, name, value, onChange, options, required, error, placeholder = 'Select…', disabled }) => (
  <Field label={label} required={required} error={error}>
    <div className="relative">
      <select
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={cn('input appearance-none pr-8', error && 'border-danger focus:ring-danger')}
        aria-label={label}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={typeof o === 'object' ? o.value : o} value={typeof o === 'object' ? o.value : o}>
            {typeof o === 'object' ? o.label : o}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none" />
    </div>
  </Field>
);

/* ── Image upload panel ──────────────────────────────────────────────────── */
const MAX_IMAGES = 10;
const MAX_SIZE_MB = 8;

const ImageUpload = ({ previews, setPreviews, files, setFiles, existingImages = [] }) => {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const addFiles = (newFiles) => {
    const valid = [...newFiles].filter((f) => {
      if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(f.type)) return false;
      if (f.size > MAX_SIZE_MB * 1024 * 1024) return false;
      return true;
    });
    const remaining = MAX_IMAGES - existingImages.length - files.length;
    const toAdd = valid.slice(0, remaining);
    setFiles((prev) => [...prev, ...toAdd]);
    toAdd.forEach((f) => {
      const reader = new FileReader();
      reader.onload = (e) => setPreviews((prev) => [...prev, e.target.result]);
      reader.readAsDataURL(f);
    });
  };

  const removeNew = (idx) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <label className="label">
        Vehicle Photos
        <span className="text-neutral-400 font-normal ml-1">(up to {MAX_IMAGES} images, max {MAX_SIZE_MB} MB each)</span>
      </label>

      {/* Drop zone */}
      <div
        className={cn(
          'border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors',
          dragOver ? 'border-brand-400 bg-brand-50' : 'border-neutral-300 hover:border-brand-300 hover:bg-neutral-50'
        )}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          addFiles(e.dataTransfer.files);
        }}
        role="button"
        aria-label="Upload images"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter') inputRef.current?.click(); }}
      >
        <Upload className="h-8 w-8 text-neutral-300 mx-auto mb-2" />
        <p className="text-sm text-neutral-600 font-medium">Drop images here or click to browse</p>
        <p className="text-xs text-neutral-400 mt-1">JPEG, PNG or WebP</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
      </div>

      {/* Existing images (from DB, shown during edit) */}
      {existingImages.length > 0 && (
        <div className="mt-3">
          <p className="text-xs text-neutral-500 font-medium mb-2">Existing images</p>
          <div className="flex flex-wrap gap-2">
            {existingImages.map((img, idx) => (
              <div key={idx} className="relative h-20 w-28 rounded overflow-hidden border border-neutral-200">
                <img src={img.url} alt="" className="h-full w-full object-cover" />
                {img.isPrimary && (
                  <span className="absolute top-1 left-1 text-2xs bg-brand-600 text-white px-1 py-0.5 rounded">
                    Primary
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New previews */}
      {previews.length > 0 && (
        <div className="mt-3">
          <p className="text-xs text-neutral-500 font-medium mb-2">
            New photos ({previews.length}) — first will be used as cover
          </p>
          <div className="flex flex-wrap gap-2">
            {previews.map((src, idx) => (
              <div key={idx} className="relative h-20 w-28 rounded overflow-hidden border border-neutral-200 group">
                <img src={src} alt={`Preview ${idx + 1}`} className="h-full w-full object-cover" />
                {idx === 0 && (
                  <span className="absolute top-1 left-1 text-2xs bg-brand-600 text-white px-1 py-0.5 rounded">
                    Cover
                  </span>
                )}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeNew(idx); }}
                  className="absolute top-1 right-1 h-5 w-5 rounded-full bg-white/90 hover:bg-white
                             flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Remove image"
                >
                  <X className="h-3 w-3 text-neutral-700" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Main form ───────────────────────────────────────────────────────────── */
const EMPTY_FORM = {
  listingType:            'sale',
  category:               '',
  brand:                  '',
  model:                  '',
  variant:                '',
  manufacturingYear:      '',
  fuelType:               '',
  transmission:           '',
  kilometresDriven:       '',
  condition:              'Good',
  registrationNumber:     '',
  sellingPrice:           '',
  isPriceNegotiable:      false,
  rentalPrice:            '',
  rentalPriceUnit:        'day',
  minimumRentalDuration:  '1',
  securityDeposit:        '',
  additionalCharges:      '',
  'location.state':       '',
  'location.city':        '',
  'location.pinCode':     '',
  'location.display':     '',
  description:            '',
  features:               '',
  rentalAvailability:     '',
  availableFrom:          '',
  availableUntil:         '',
  driveType:              '',
  rentalTerms:            '',
};

const validate = (form) => {
  const e = {};
  if (!form.category)         e.category         = 'Category is required';
  if (!form.brand.trim())     e.brand             = 'Brand is required';
  if (!form.model.trim())     e.model             = 'Model is required';
  if (!form.manufacturingYear) e.manufacturingYear = 'Year is required';
  if (!form.fuelType)         e.fuelType          = 'Fuel type is required';

  if (form.listingType === 'sale') {
    if (!form.sellingPrice)   e.sellingPrice = 'Selling price is required';
    else if (Number(form.sellingPrice) < 0) e.sellingPrice = 'Price cannot be negative';
  }
  if (form.listingType === 'rent') {
    if (!form.rentalPrice)    e.rentalPrice  = 'Rental price is required';
    else if (Number(form.rentalPrice) < 0)  e.rentalPrice = 'Price cannot be negative';
  }
  return e;
};

const ListingForm = ({
  initialValues = {},
  existingImages = [],
  onSubmit,
  isSubmitting,
  serverError,
  submitLabel = 'Submit Listing',
}) => {
  const [form,     setForm]     = useState({ ...EMPTY_FORM, ...initialValues });
  const [errors,   setErrors]   = useState({});
  const [files,    setFiles]    = useState([]);
  const [previews, setPreviews] = useState([]);

  const isRent = form.listingType === 'rent';

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const fieldErrors = validate(form);
    if (Object.keys(fieldErrors).length) { setErrors(fieldErrors); return; }

    const fd = new FormData();

    // Append form fields — handle nested location object
    Object.entries(form).forEach(([key, value]) => {
      if (key.startsWith('location.')) {
        fd.append(key.replace('location.', 'location[' + key.split('.')[1] + ']'), value ?? '');
      } else {
        fd.append(key, value ?? '');
      }
    });

    // Append image files
    files.forEach((file) => fd.append('images', file));

    onSubmit(fd);
  };

  const SectionTitle = ({ children }) => (
    <h3 className="text-sm font-semibold text-neutral-900 pb-2 border-b border-neutral-100 mb-4">
      {children}
    </h3>
  );

  return (
    <form onSubmit={handleSubmit} noValidate encType="multipart/form-data">
      {serverError && (
        <div className="flex items-start gap-2 p-3 mb-5 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="h-4 w-4 text-danger mt-0.5 flex-shrink-0" />
          <p className="text-sm text-danger">{serverError}</p>
        </div>
      )}

      {/* ── A. Listing type ── */}
      <div className="card p-5 mb-5">
        <SectionTitle>Listing Type</SectionTitle>
        <div className="flex gap-3">
          {['sale', 'rent'].map((type) => (
            <label key={type} className={cn(
              'flex-1 flex items-center justify-center gap-2 py-3 rounded-lg border-2 cursor-pointer text-sm font-semibold transition-colors',
              form.listingType === type
                ? 'border-brand-600 bg-brand-50 text-brand-700'
                : 'border-neutral-200 text-neutral-600 hover:border-neutral-300'
            )}>
              <input
                type="radio"
                name="listingType"
                value={type}
                checked={form.listingType === type}
                onChange={handleChange}
                className="sr-only"
              />
              {type === 'sale' ? 'For Sale' : 'For Rent'}
            </label>
          ))}
        </div>
      </div>

      {/* ── B. Vehicle info ── */}
      <div className="card p-5 mb-5">
        <SectionTitle>Vehicle Information</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SelectField label="Category" name="category" value={form.category}
            onChange={handleChange} options={CATEGORIES} required error={errors.category} />

          <Field label="Brand" required error={errors.brand}>
            <input name="brand" value={form.brand} onChange={handleChange}
              className={cn('input', errors.brand && 'border-danger focus:ring-danger')}
              placeholder="e.g. Toyota" />
          </Field>

          <Field label="Model" required error={errors.model}>
            <input name="model" value={form.model} onChange={handleChange}
              className={cn('input', errors.model && 'border-danger focus:ring-danger')}
              placeholder="e.g. Camry" />
          </Field>

          <Field label="Variant / Edition" error={errors.variant}>
            <input name="variant" value={form.variant} onChange={handleChange}
              className="input" placeholder="e.g. XSE V6" />
          </Field>

          <SelectField label="Manufacturing Year" name="manufacturingYear"
            value={form.manufacturingYear} onChange={handleChange}
            options={YEAR_OPTIONS.map(String)} required error={errors.manufacturingYear} />

          <SelectField label="Fuel Type" name="fuelType" value={form.fuelType}
            onChange={handleChange} options={FUEL_TYPES} required error={errors.fuelType} />

          <SelectField label="Transmission" name="transmission" value={form.transmission}
            onChange={handleChange} options={TRANSMISSION_TYPES} />

          <Field label="Kilometres Driven" hint="Leave blank if not applicable">
            <input name="kilometresDriven" type="number" min="0" value={form.kilometresDriven}
              onChange={handleChange} className="input" placeholder="e.g. 45000" />
          </Field>

          <SelectField label="Condition" name="condition" value={form.condition}
            onChange={handleChange} options={CONDITIONS} />

          <Field label="Registration Number" hint="Private — never shown publicly">
            <input name="registrationNumber" value={form.registrationNumber}
              onChange={handleChange} className="input" placeholder="Optional" />
          </Field>
        </div>
      </div>

      {/* ── C. Pricing ── */}
      <div className="card p-5 mb-5">
        <SectionTitle>Pricing</SectionTitle>
        {isRent ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Rental Price" required error={errors.rentalPrice}>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 text-sm">$</span>
                <input name="rentalPrice" type="number" min="0" step="0.01"
                  value={form.rentalPrice} onChange={handleChange}
                  className={cn('input pl-6', errors.rentalPrice && 'border-danger focus:ring-danger')}
                  placeholder="0.00" />
              </div>
            </Field>
            <SelectField label="Price Unit" name="rentalPriceUnit"
              value={form.rentalPriceUnit} onChange={handleChange}
              options={RENTAL_PRICE_UNITS} />
            <Field label="Minimum Duration">
              <input name="minimumRentalDuration" type="number" min="1"
                value={form.minimumRentalDuration} onChange={handleChange}
                className="input" placeholder="1" />
            </Field>
            <Field label="Security Deposit">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 text-sm">$</span>
                <input name="securityDeposit" type="number" min="0"
                  value={form.securityDeposit} onChange={handleChange}
                  className="input pl-6" placeholder="Optional" />
              </div>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Additional Charges" hint="e.g. fuel surcharge, delivery fee">
                <input name="additionalCharges" value={form.additionalCharges}
                  onChange={handleChange} className="input" placeholder="Optional" />
              </Field>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Asking Price" required error={errors.sellingPrice}>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 text-sm">$</span>
                <input name="sellingPrice" type="number" min="0" step="0.01"
                  value={form.sellingPrice} onChange={handleChange}
                  className={cn('input pl-6', errors.sellingPrice && 'border-danger focus:ring-danger')}
                  placeholder="0.00" />
              </div>
            </Field>
            <div className="flex items-center gap-2 mt-7">
              <input type="checkbox" id="negotiable" name="isPriceNegotiable"
                checked={form.isPriceNegotiable} onChange={handleChange}
                className="h-4 w-4 rounded border-neutral-300 text-brand-600 focus:ring-brand-500" />
              <label htmlFor="negotiable" className="text-sm text-neutral-700 cursor-pointer">
                Price is negotiable
              </label>
            </div>
          </div>
        )}

        <div className="mt-3 flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <Info className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-amber-800">
            All prices are set by you as the vehicle owner. VehicleHub does not add platform fees or modify your pricing.
          </p>
        </div>
      </div>

      {/* ── D. Location ── */}
      <div className="card p-5 mb-5">
        <SectionTitle>Location</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="State">
            <input name="location.state" value={form['location.state']}
              onChange={handleChange} className="input" placeholder="e.g. California" />
          </Field>
          <Field label="City / Town / Village">
            <input name="location.city" value={form['location.city']}
              onChange={handleChange} className="input" placeholder="e.g. Los Angeles" />
          </Field>
          <Field label="PIN / ZIP Code">
            <input name="location.pinCode" value={form['location.pinCode']}
              onChange={handleChange} className="input" placeholder="e.g. 90001" />
          </Field>
          <Field label="Display Location" hint="Shown publicly — keep general (no street address)">
            <input name="location.display" value={form['location.display']}
              onChange={handleChange} className="input" placeholder="e.g. Los Angeles, CA" />
          </Field>
        </div>
      </div>

      {/* ── E. Description ── */}
      <div className="card p-5 mb-5">
        <SectionTitle>Description</SectionTitle>
        <div className="space-y-4">
          <Field label="Vehicle Description">
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={5}
              className="input resize-y"
              placeholder="Describe the vehicle's history, features, condition, etc."
            />
          </Field>
          <Field label="Features" hint="Comma-separated or free text">
            <textarea
              name="features"
              value={form.features}
              onChange={handleChange}
              rows={3}
              className="input resize-y"
              placeholder="e.g. Sunroof, Apple CarPlay, Heated seats, Reverse camera"
            />
          </Field>
        </div>
      </div>

      {/* ── F. Rental-specific ── */}
      {isRent && (
        <div className="card p-5 mb-5">
          <SectionTitle>Rental Details</SectionTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Availability" hint="e.g. Weekdays & Weekends, Weekends only">
              <input name="rentalAvailability" value={form.rentalAvailability}
                onChange={handleChange} className="input" placeholder="Describe availability" />
            </Field>
            <SelectField label="Drive Type" name="driveType" value={form.driveType}
              onChange={handleChange} options={DRIVE_TYPES} placeholder="Select if applicable" />
            <Field label="Available From">
              <input name="availableFrom" type="date" value={form.availableFrom}
                onChange={handleChange} className="input" />
            </Field>
            <Field label="Available Until" hint="Leave blank if open-ended">
              <input name="availableUntil" type="date" value={form.availableUntil}
                onChange={handleChange} className="input" />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Rental Terms & Conditions"
                hint="e.g. licence requirements, deposit, insurance, restrictions">
                <textarea name="rentalTerms" value={form.rentalTerms} onChange={handleChange}
                  rows={4} className="input resize-y"
                  placeholder="List any conditions the renter must meet" />
              </Field>
            </div>
          </div>
        </div>
      )}

      {/* ── G. Images ── */}
      <div className="card p-5 mb-6">
        <SectionTitle>Vehicle Images</SectionTitle>
        <ImageUpload
          previews={previews}
          setPreviews={setPreviews}
          files={files}
          setFiles={setFiles}
          existingImages={existingImages}
        />
      </div>

      {/* Submit */}
      <button type="submit" className="btn-primary btn-lg w-full sm:w-auto" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting…
          </>
        ) : (
          submitLabel
        )}
      </button>
    </form>
  );
};

export default ListingForm;

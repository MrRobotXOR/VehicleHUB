export const CATEGORIES = [
  'Cars', 'SUVs', 'Trucks', 'Motorcycles',
  'Scooters', 'Electric Vehicles', 'Bicycles', 'Commercial', 'Other',
];

export const FUEL_TYPES = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG', 'Other'];

export const TRANSMISSION_TYPES = ['Automatic', 'Manual', 'CVT', 'Not Applicable'];

export const CONDITIONS = ['New', 'Like New', 'Good', 'Fair', 'Needs Work'];

export const RENTAL_PRICE_UNITS = [
  { value: 'hour',  label: 'Per Hour'  },
  { value: 'day',   label: 'Per Day'   },
  { value: 'week',  label: 'Per Week'  },
  { value: 'month', label: 'Per Month' },
];

export const DRIVE_TYPES = ['Self-Drive', 'With Driver', 'Both'];

export const LISTING_STATUS_MAP = {
  pending:     { label: 'Pending Review', variant: 'warning' },
  approved:    { label: 'Approved',       variant: 'success' },
  rejected:    { label: 'Rejected',       variant: 'danger'  },
  sold:        { label: 'Sold',           variant: 'neutral' },
  unavailable: { label: 'Unavailable',    variant: 'neutral' },
};

export const CURRENT_YEAR = new Date().getFullYear();

export const YEAR_OPTIONS = Array.from(
  { length: CURRENT_YEAR - 1979 },
  (_, i) => CURRENT_YEAR - i
);

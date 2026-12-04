/**
 * Frontend demonstration data only.
 * These listings do NOT come from a live database.
 * They will be replaced by real API data in a later phase.
 */

export const FEATURED_FOR_SALE = [
  {
    id: 'fs-1',
    title: 'Toyota Camry',
    variant: 'XSE V6',
    year: 2022,
    type: 'Sedan',
    price: 28500,
    currency: 'USD',
    location: 'Austin, TX',
    mileage: '31,200 mi',
    transmission: 'Automatic',
    fuel: 'Petrol',
    image:
      'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&q=80&auto=format&fit=crop',
  },
  {
    id: 'fs-2',
    title: 'Ford Explorer',
    variant: 'ST-Line AWD',
    year: 2021,
    type: 'SUV',
    price: 36900,
    currency: 'USD',
    location: 'Dallas, TX',
    mileage: '44,800 mi',
    transmission: 'Automatic',
    fuel: 'Petrol',
    image:
      'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&q=80&auto=format&fit=crop',
  },
  {
    id: 'fs-3',
    title: 'Tesla Model 3',
    variant: 'Long Range AWD',
    year: 2023,
    type: 'Electric',
    price: 42000,
    currency: 'USD',
    location: 'San Francisco, CA',
    mileage: '12,500 mi',
    transmission: 'Automatic',
    fuel: 'Electric',
    image:
      'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&q=80&auto=format&fit=crop',
  },
  {
    id: 'fs-4',
    title: 'Honda CB500F',
    variant: 'ABS Edition',
    year: 2022,
    type: 'Motorcycle',
    price: 7200,
    currency: 'USD',
    location: 'Miami, FL',
    mileage: '8,300 mi',
    transmission: 'Manual',
    fuel: 'Petrol',
    image:
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800&q=80&auto=format&fit=crop',
  },
  {
    id: 'fs-5',
    title: 'Chevrolet Silverado',
    variant: '1500 LTZ 4WD',
    year: 2020,
    type: 'Truck',
    price: 44500,
    currency: 'USD',
    location: 'Houston, TX',
    mileage: '62,000 mi',
    transmission: 'Automatic',
    fuel: 'Petrol',
    image:
      'https://images.unsplash.com/photo-1547245324-d777c6f05e80?w=800&q=80&auto=format&fit=crop',
  },
  {
    id: 'fs-6',
    title: 'BMW 3 Series',
    variant: '330i xDrive',
    year: 2023,
    type: 'Sedan',
    price: 51000,
    currency: 'USD',
    location: 'Chicago, IL',
    mileage: '7,100 mi',
    transmission: 'Automatic',
    fuel: 'Petrol',
    image:
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80&auto=format&fit=crop',
  },
];

export const FEATURED_FOR_RENT = [
  {
    id: 'fr-1',
    title: 'Toyota Corolla',
    variant: 'GLi 1.6',
    year: 2021,
    type: 'Sedan',
    pricePerDay: 45,
    currency: 'USD',
    location: 'New York, NY',
    minDays: 1,
    ownerNote: 'Available weekends and weekdays.',
    image:
      'https://images.unsplash.com/photo-1623869675781-80aa31012a5a?w=800&q=80&auto=format&fit=crop',
  },
  {
    id: 'fr-2',
    title: 'Jeep Wrangler',
    variant: 'Unlimited Sport',
    year: 2022,
    type: 'SUV',
    pricePerDay: 95,
    currency: 'USD',
    location: 'Denver, CO',
    minDays: 2,
    ownerNote: 'Great for mountain trails.',
    image:
      'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&q=80&auto=format&fit=crop',
  },
  {
    id: 'fr-3',
    title: 'Royal Enfield Classic 350',
    variant: 'Signals Edition',
    year: 2023,
    type: 'Motorcycle',
    pricePerDay: 30,
    currency: 'USD',
    location: 'Nashville, TN',
    minDays: 1,
    ownerNote: 'Helmet included. Deposit required.',
    image:
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800&q=80&auto=format&fit=crop',
  },
];

export const VEHICLE_CATEGORIES = [
  { label: 'Cars',               slug: 'cars',               count: 142 },
  { label: 'SUVs',               slug: 'suvs',               count: 87  },
  { label: 'Motorcycles',        slug: 'motorcycles',        count: 64  },
  { label: 'Trucks',             slug: 'trucks',             count: 38  },
  { label: 'Electric Vehicles',  slug: 'electric',           count: 29  },
  { label: 'Scooters',           slug: 'scooters',           count: 21  },
  { label: 'Commercial',         slug: 'commercial',         count: 15  },
  { label: 'Bicycles',           slug: 'bicycles',           count: 11  },
];

export const POPULAR_RENTAL_LOCATIONS = [
  'New York, NY',
  'Los Angeles, CA',
  'Miami, FL',
  'Chicago, IL',
  'Denver, CO',
  'Austin, TX',
  'Nashville, TN',
  'Seattle, WA',
];

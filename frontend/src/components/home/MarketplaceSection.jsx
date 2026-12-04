import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const PANELS = [
  {
    type:    'Buy',
    tagline: 'Find Your Next Vehicle',
    desc:    'Browse cars, bikes, scooters, EVs and more. Every listing is reviewed before it goes live.',
    cta:     'Browse for Sale',
    href:    '/buy',
    image:   'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=900&q=80&auto=format&fit=crop',
    overlay: 'from-neutral-950/90 via-neutral-950/60 to-transparent',
  },
  {
    type:    'Sell',
    tagline: 'List Your Vehicle',
    desc:    'Set your own price, upload photos, and reach buyers and renters directly through VehicleHub.',
    cta:     'Create a Listing',
    href:    '/sell',
    image:   'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=900&q=80&auto=format&fit=crop',
    overlay: 'from-neutral-950/90 via-neutral-950/60 to-transparent',
  },
  {
    type:    'Rent',
    tagline: 'Vehicles for Every Trip',
    desc:    'Discover owner-listed rentals in your city or destination. Prices and availability set by each owner.',
    cta:     'Find Rentals',
    href:    '/rent',
    image:   'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=900&q=80&auto=format&fit=crop',
    overlay: 'from-neutral-950/90 via-neutral-950/60 to-transparent',
  },
];

const MarketplaceSection = () => (
  <section className="section bg-neutral-50 border-y border-neutral-200" aria-labelledby="marketplace-heading">
    <div className="page-container">
      <div className="mb-10">
        <span className="section-label">What We Offer</span>
        <h2 id="marketplace-heading" className="section-title">
          Buy, Sell or Rent — All in One Place
        </h2>
        <p className="section-subtitle">
          VehicleHub connects vehicle owners directly with interested buyers and renters across the country.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {PANELS.map(({ type, tagline, desc, cta, href, image, overlay }) => (
          <div
            key={type}
            className="relative rounded-xl overflow-hidden min-h-[340px] flex flex-col justify-end group"
          >
            {/* Background image */}
            <img
              src={image}
              alt={tagline}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />

            {/* Gradient overlay */}
            <div className={`absolute inset-0 bg-gradient-to-t ${overlay}`} />

            {/* Content */}
            <div className="relative z-10 p-6">
              <span className="inline-block text-xs font-bold uppercase tracking-widest text-brand-400 mb-2">
                {type}
              </span>
              <h3 className="text-xl font-bold text-white mb-2 leading-snug">
                {tagline}
              </h3>
              <p className="text-sm text-neutral-300 leading-relaxed mb-5">
                {desc}
              </p>
              <Link
                to={href}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-white
                           bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20
                           rounded-lg px-4 py-2.5 transition-colors duration-150"
              >
                {cta}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default MarketplaceSection;

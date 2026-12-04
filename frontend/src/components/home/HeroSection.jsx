import SearchBar from './SearchBar';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1600&q=80&auto=format&fit=crop';

const HeroSection = () => (
  <section
    className="relative min-h-[580px] md:min-h-[640px] flex items-center overflow-hidden"
    aria-label="Hero"
  >
    {/* Background image */}
    <div className="absolute inset-0 z-0">
      <img
        src={HERO_IMAGE}
        alt=""
        role="presentation"
        className="w-full h-full object-cover object-center"
        fetchPriority="high"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
      {/* Directional overlay — dark left, transparent right */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to right, rgba(13,15,16,0.93) 0%, rgba(13,15,16,0.78) 42%, rgba(13,15,16,0.30) 75%, rgba(13,15,16,0.10) 100%)',
        }}
      />
    </div>

    {/* Content */}
    <div className="relative z-10 page-container w-full py-16 md:py-20">
      <div className="max-w-2xl">
        {/* Eyebrow */}
        <p className="text-brand-400 text-xs font-semibold uppercase tracking-widest mb-4">
          Vehicle Marketplace
        </p>

        {/* Headline */}
        <h1 className="text-4xl md:text-[2.75rem] lg:text-5xl font-bold leading-[1.15] text-white mb-5">
          Find the Right Vehicle<br className="hidden sm:block" /> for Every Journey
        </h1>

        {/* Supporting text */}
        <p className="text-neutral-300 text-base md:text-lg leading-relaxed mb-8 max-w-lg">
          Explore vehicles for sale and discover rental options available near your destination. 
          All listings are managed and reviewed by our team.
        </p>

        {/* Search widget */}
        <SearchBar />

        {/* Stats strip */}
        <div className="flex flex-wrap gap-x-8 gap-y-3 mt-8">
          {[
            { value: '400+', label: 'Active Listings' },
            { value: '8',    label: 'Vehicle Categories' },
            { value: '50+',  label: 'Cities Covered' },
          ].map(({ value, label }) => (
            <div key={label}>
              <p className="text-white text-xl font-bold leading-none">{value}</p>
              <p className="text-neutral-400 text-xs mt-1">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default HeroSection;

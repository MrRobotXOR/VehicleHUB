import { Search, MessageSquare, Users } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    icon:   Search,
    title:  'Explore',
    desc:   'Browse vehicles available for purchase or rent across multiple categories and locations.',
    color:  'bg-brand-50 text-brand-600',
  },
  {
    number: '02',
    icon:   MessageSquare,
    title:  'Enquire',
    desc:   'Found something you like? Submit your interest through VehicleHub. No commitments required.',
    color:  'bg-green-50 text-green-600',
  },
  {
    number: '03',
    icon:   Users,
    title:  'Connect',
    desc:   'Our admin team coordinates communication between you and the vehicle owner to move things forward.',
    color:  'bg-orange-50 text-orange-600',
  },
];

const HowItWorks = () => (
  <section className="section bg-white border-b border-neutral-100" aria-labelledby="how-it-works-heading">
    <div className="page-container">
      <div className="max-w-2xl mx-auto text-center mb-12">
        <span className="section-label">The Process</span>
        <h2 id="how-it-works-heading" className="section-title">
          How VehicleHub Works
        </h2>
        <p className="section-subtitle mx-auto">
          A simple, transparent process from discovery to conversation — no hidden steps.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
        {/* Connector line (desktop only) */}
        <div
          className="hidden md:block absolute top-10 left-[calc(16.67%+1.5rem)] right-[calc(16.67%+1.5rem)] h-px bg-neutral-200"
          aria-hidden="true"
        />

        {STEPS.map(({ number, icon: Icon, title, desc, color }, idx) => (
          <div key={number} className="flex flex-col items-center text-center px-4">
            {/* Step bubble */}
            <div className="relative mb-6">
              <div
                className={`flex items-center justify-center h-20 w-20 rounded-full border-2 border-white shadow-card ${color}`}
                style={{ boxShadow: '0 0 0 6px #f8f9fa, 0 1px 3px rgba(0,0,0,0.08)' }}
              >
                <Icon className="h-7 w-7" strokeWidth={1.75} />
              </div>
              <span className="absolute -top-1 -right-1 text-xs font-bold text-neutral-500 bg-neutral-100 rounded-full w-6 h-6 flex items-center justify-center border border-neutral-200">
                {idx + 1}
              </span>
            </div>

            <h3 className="text-base font-semibold text-neutral-900 mb-2">{title}</h3>
            <p className="text-sm text-neutral-500 leading-relaxed max-w-xs">{desc}</p>
          </div>
        ))}
      </div>

      {/* Fine print */}
      <p className="text-center text-xs text-neutral-400 mt-10 max-w-lg mx-auto">
        VehicleHub facilitates introductions between buyers, renters, and vehicle owners.
        We do not guarantee any transaction, rental agreement, or vehicle condition.
      </p>
    </div>
  </section>
);

export default HowItWorks;

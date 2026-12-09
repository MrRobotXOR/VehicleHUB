import { Link } from 'react-router-dom';
import {
  LayoutGrid, MapPin, DollarSign, Headphones,
  ClipboardList, ArrowRight,
} from 'lucide-react';

const BENEFITS = [
  {
    icon:  LayoutGrid,
    title: 'Multiple Vehicle Categories',
    desc:  'Cars, SUVs, motorcycles, trucks, EVs, scooters, commercial vehicles and more.',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    icon:  MapPin,
    title: 'Location-Based Discovery',
    desc:  'Find vehicles by city, neighbourhood, PIN code, or tourist destination.',
    color: 'bg-teal-50 text-teal-600',
  },
  {
    icon:  DollarSign,
    title: 'Owner-Defined Pricing',
    desc:  'All prices and rental terms are set directly by the vehicle owner — no platform markup.',
    color: 'bg-green-50 text-green-600',
  },
  {
    icon:  Headphones,
    title: 'Admin-Managed Enquiries',
    desc:  'Every enquiry is reviewed and coordinated by our team before being forwarded to the owner.',
    color: 'bg-orange-50 text-orange-600',
  },
  {
    icon:  ClipboardList,
    title: 'Easy Listing Process',
    desc:  'Upload photos, describe your vehicle, set your price, and go live instantly.',
    color: 'bg-purple-50 text-purple-600',
  },
];

const TrustSection = () => (
  <section className="section bg-neutral-50 border-y border-neutral-200" aria-labelledby="trust-heading">
    <div className="page-container">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

        {/* Text side */}
        <div>
          <span className="section-label">Why VehicleHub</span>
          <h2 id="trust-heading" className="section-title mb-4">
            A Marketplace Built on Transparency
          </h2>
          <p className="text-neutral-500 text-sm leading-relaxed mb-8 max-w-md">
            We connect vehicle owners with buyers and renters without taking control away from either party.
            No hidden fees, no inflated prices — just a clean, managed platform.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link to="/buy"  className="btn-primary">Browse Vehicles <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/sell" className="btn-secondary">List Your Vehicle</Link>
          </div>
        </div>

        {/* Benefits grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {BENEFITS.map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="card p-5 flex gap-4">
              <div
                className={`flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-lg ${color}`}
              >
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-neutral-900 mb-1 leading-snug">{title}</h3>
                <p className="text-xs text-neutral-500 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}

          {/* CTA card */}
          <div className="card p-5 bg-brand-600 border-brand-600 flex flex-col justify-between">
            <p className="text-sm font-semibold text-white leading-snug mb-3">
              Ready to list your vehicle?
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600
                         bg-white rounded-md px-3 py-2 hover:bg-brand-50 transition-colors self-start"
            >
              Get Started Free
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default TrustSection;

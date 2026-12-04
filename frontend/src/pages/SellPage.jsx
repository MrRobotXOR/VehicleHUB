import { Link } from 'react-router-dom';
import { Camera, DollarSign, Users, ArrowRight, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const steps = [
  { icon: Camera,      step: '01', title: 'Upload photos',      desc: 'Add clear photos of your vehicle from multiple angles.'  },
  { icon: DollarSign,  step: '02', title: 'Set your price',     desc: 'You decide the asking price and rental terms.'           },
  { icon: Users,       step: '03', title: 'Receive enquiries',  desc: 'Interested buyers contact you through VehicleHub.'       },
];

const SellPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="section">
      <div className="page-container">
        <div className="max-w-xl mb-10">
          <h1 className="text-2xl font-semibold text-neutral-900 mb-2">Sell Your Vehicle</h1>
          <p className="text-neutral-500 text-sm leading-relaxed">
            Create a listing in minutes. VehicleHub reviews each submission before it goes live,
            ensuring your ad reaches serious buyers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {steps.map(({ icon: Icon, step, title, desc }) => (
            <div key={step} className="card p-6">
              <span className="text-xs font-bold text-brand-500 uppercase tracking-widest block mb-3">
                Step {step}
              </span>
              <div className="mb-3 inline-flex items-center justify-center h-9 w-9 rounded-lg bg-brand-50 text-brand-600">
                <Icon className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <h3 className="text-sm font-semibold text-neutral-900 mb-1">{title}</h3>
              <p className="text-xs text-neutral-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-8 max-w-md">
          <h2 className="text-base font-semibold text-neutral-900 mb-2">
            Ready to list your vehicle?
          </h2>
          {isAuthenticated ? (
            <>
              <p className="text-sm text-neutral-500 mb-5">
                You're signed in. Go to your dashboard to submit a listing.
              </p>
              <Link to="/dashboard/add-listing" className="btn-primary">
                <LayoutDashboard className="h-4 w-4" />
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          ) : (
            <>
              <p className="text-sm text-neutral-500 mb-5">
                You need a free account to post a listing.
              </p>
              <div className="flex gap-3">
                <Link to="/register" className="btn-primary">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/login" className="btn-secondary">
                  Sign in
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SellPage;

import { ShieldCheck, Users, Car } from 'lucide-react';

const values = [
  {
    icon: ShieldCheck,
    title: 'Trust & Transparency',
    desc: 'Every listing is reviewed and approved by our admin team before going live.',
  },
  {
    icon: Users,
    title: 'Owner-Controlled',
    desc: 'Vehicle owners set their own prices, availability and rental conditions.',
  },
  {
    icon: Car,
    title: 'Broad Selection',
    desc: 'Cars, trucks, SUVs, vans, motorcycles and more — all in one place.',
  },
];

const AboutPage = () => (
  <div>
    {/* Page hero */}
    <section className="bg-neutral-950 text-white">
      <div className="page-container py-16">
        <p className="text-brand-400 text-xs font-semibold uppercase tracking-widest mb-3">About Us</p>
        <h1 className="text-3xl md:text-4xl font-bold mb-4">
          A marketplace built on trust
        </h1>
        <p className="text-neutral-400 max-w-xl leading-relaxed">
          VehicleHub is an admin-managed marketplace that connects vehicle owners with buyers
          and renters. We review every listing so you can browse with confidence.
        </p>
      </div>
    </section>

    {/* Values */}
    <section className="section">
      <div className="page-container">
        <h2 className="text-xl font-semibold text-neutral-900 mb-8">Our Values</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {values.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-6">
              <div className="mb-4 inline-flex items-center justify-center h-10 w-10 rounded-lg bg-brand-50 text-brand-600">
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <h3 className="text-sm font-semibold text-neutral-900 mb-1">{title}</h3>
              <p className="text-sm text-neutral-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* How the marketplace works */}
    <section className="section bg-neutral-50 border-t border-neutral-200">
      <div className="page-container max-w-2xl">
        <h2 className="text-xl font-semibold text-neutral-900 mb-4">How it works</h2>
        <ol className="space-y-4">
          {[
            'Vehicle owners upload photos and publish their advertisement.',
            'Our admin team reviews the listing before it goes live.',
            'Interested buyers or renters submit enquiries through the platform.',
            'The admin coordinates communication between both parties.',
            'The deal is agreed and finalised between buyer and seller directly.',
          ].map((item, i) => (
            <li key={i} className="flex gap-4">
              <span className="flex-shrink-0 h-6 w-6 rounded-full bg-brand-600 text-white text-xs font-semibold flex items-center justify-center mt-0.5">
                {i + 1}
              </span>
              <p className="text-sm text-neutral-700 leading-relaxed">{item}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  </div>
);

export default AboutPage;

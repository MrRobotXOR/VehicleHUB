import { Link } from 'react-router-dom';
import { Car, Mail } from 'lucide-react';
import { APP_NAME } from '@/utils/constants';

const footerSections = [
  {
    title: 'Marketplace',
    links: [
      { label: 'Browse for Sale',  href: '/buy'  },
      { label: 'List Your Vehicle', href: '/sell' },
      { label: 'Rent a Vehicle',   href: '/rent' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About VehicleHub', href: '/about'   },
      { label: 'Contact Us',       href: '/contact' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy',   href: '/privacy' },
      { label: 'Terms of Service', href: '/terms'   },
    ],
  },
];

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-neutral-950 text-neutral-400">
      <div className="page-container py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand column */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link
              to="/"
              className="flex items-center gap-2 text-white font-bold text-base mb-4"
            >
              <span className="flex items-center justify-center h-7 w-7 rounded-md bg-brand-600 flex-shrink-0">
                <Car className="h-3.5 w-3.5 text-white" strokeWidth={2.5} />
              </span>
              Vehicle<span className="text-brand-400">Hub</span>
            </Link>

            <p className="text-sm leading-relaxed mb-5 max-w-xs">
              An admin-managed marketplace connecting vehicle owners with buyers
              and renters. All enquiries are coordinated by our team.
            </p>

            <a
              href="/contact"
              className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white transition-colors"
            >
              <Mail className="h-3.5 w-3.5 flex-shrink-0" />
              Contact our team
            </a>
          </div>

          {/* Link columns */}
          {footerSections.map(({ title, links }) => (
            <div key={title}>
              <h3 className="text-white text-xs font-semibold uppercase tracking-widest mb-4">
                {title}
              </h3>
              <ul className="space-y-2.5">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      to={href}
                      className="text-sm text-neutral-400 hover:text-white transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-neutral-600">
            &copy; {year} {APP_NAME}. All rights reserved.
          </p>
          <p className="text-xs text-neutral-700">
            Prices and rental terms are set independently by each vehicle owner.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

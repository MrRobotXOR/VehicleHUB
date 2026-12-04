import { Mail, Phone, MapPin } from 'lucide-react';

const ContactPage = () => (
  <div className="section">
    <div className="page-container">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-neutral-900 mb-1">Contact Us</h1>
        <p className="text-neutral-500 text-sm">
          Questions about a listing or the platform? Reach out and we'll respond within one business day.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Contact form */}
        <div className="card p-6">
          <h2 className="text-base font-semibold text-neutral-900 mb-5">Send a message</h2>
          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label className="label">Your name</label>
              <input type="text" className="input" placeholder="John Smith" disabled />
            </div>
            <div>
              <label className="label">Email address</label>
              <input type="email" className="input" placeholder="you@example.com" disabled />
            </div>
            <div>
              <label className="label">Subject</label>
              <input type="text" className="input" placeholder="Enquiry about a listing" disabled />
            </div>
            <div>
              <label className="label">Message</label>
              <textarea className="input min-h-[120px] resize-y" placeholder="Your message…" disabled />
            </div>
            <button type="submit" className="btn-primary w-full" disabled>
              Send Message
              <span className="text-xs opacity-60">(coming soon)</span>
            </button>
          </form>
        </div>

        {/* Contact details */}
        <div className="space-y-6">
          <div>
            <h2 className="text-base font-semibold text-neutral-900 mb-4">Get in touch</h2>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-brand-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-neutral-500 mb-0.5">Email</p>
                  <a href="mailto:hello@vehiclehub.com" className="text-sm text-neutral-800 hover:text-brand-600">
                    hello@vehiclehub.com
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-brand-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-neutral-500 mb-0.5">Phone</p>
                  <a href="tel:+1800000000" className="text-sm text-neutral-800 hover:text-brand-600">
                    +1 800 000 0000
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-brand-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-neutral-500 mb-0.5">Address</p>
                  <p className="text-sm text-neutral-800">123 Marketplace Ave, City, Country</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="card p-5 bg-neutral-50">
            <h3 className="text-sm font-medium text-neutral-900 mb-1">Admin working hours</h3>
            <p className="text-xs text-neutral-500">Monday – Friday, 9:00 AM – 6:00 PM</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default ContactPage;

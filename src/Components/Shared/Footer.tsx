import React from 'react';
import NewsletterForm from './NewsletterForm';

interface FooterColumn {
  title: string;
  links: { label: string; href: string }[];
}

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Vehicle Types',
    links: [
      { label: 'Rent Cars', href: '#rent-cars' },
      { label: 'Rent Motorcycles', href: '#rent-motorcycles' },
      { label: 'How It Works', href: '#how-it-works' },
      { label: 'Host a Ride', href: '#host-a-ride' },
      { label: 'Popular Sedans', href: '#popular-sedans' },
    ],
  },
  {
    title: 'Popular Destinations',
    links: [
      { label: 'San Francisco', href: '#san-francisco' },
      { label: 'Los Angeles', href: '#los-angeles' },
      { label: 'Miami', href: '#miami' },
      { label: 'Austin', href: '#austin' },
      { label: 'Denver', href: '#denver' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '#about' },
      { label: 'Insurance', href: '#insurance' },
      { label: 'Communities', href: '#communities' },
      { label: 'Careers', href: '#careers' },
      { label: 'Contact Us', href: '#contact' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Blog', href: '#blog' },
      { label: 'Host Resources', href: '#host-resources' },
      { label: 'Help Center', href: '#help-center' },
      { label: 'Reviews', href: '#reviews' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Rental Policy', href: '#rental-policy' },
      { label: 'Privacy Policy', href: '#privacy-policy' },
    ],
  },
];

const Footer = async () => {
  'use cache';

  const year = new Date().getFullYear();

  return (
    <footer className="w-full bg-[#09111f] text-slate-300 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-12 gap-8 lg:gap-6">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title} className="lg:col-span-2">
              <h3 className="text-xs sm:text-sm font-semibold text-white tracking-wide mb-3.5">
                {col.title}
              </h3>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-xs text-slate-400 hover:text-white transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <NewsletterForm />
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-400 text-center sm:text-left">
            &copy; {year} RideNest Inc. All rights reserved.
          </p>

          <div className="flex items-center gap-4 text-slate-400">
            <a
              href="#facebook"
              aria-label="RideNest on Facebook"
              className="hover:text-white transition-colors"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.3v2.4H7.6v3.2h2.7V22h3.2z" />
              </svg>
            </a>

            <a
              href="#instagram"
              aria-label="RideNest on Instagram"
              className="hover:text-white transition-colors"
            >
              <svg className="w-4 h-4 fill-none stroke-current" strokeWidth="1.8" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>

            <a
              href="#linkedin"
              aria-label="RideNest on LinkedIn"
              className="hover:text-white transition-colors"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6.9 8.5H4V19h2.9V8.5zM5.4 4.5a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4zM20 13.1c0-3.1-1.7-4.8-4.2-4.8-1.9 0-2.8 1-3.3 1.8V8.5H9.6V19h2.9v-5.5c0-1.5.3-2.9 2.1-2.9s1.8 1.6 1.8 3V19H20v-5.9z" />
              </svg>
            </a>

            <a
              href="#youtube"
              aria-label="RideNest on YouTube"
              className="hover:text-white transition-colors"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9A28.4 28.4 0 0 0 2 12a28.4 28.4 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28.4 28.4 0 0 0 22 12a28.4 28.4 0 0 0-.4-4.8zM10 15.1V8.9l5.2 3.1-5.2 3.1z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
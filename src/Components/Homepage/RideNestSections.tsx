import Image from 'next/image';
import React from 'react';

interface FeatureItem {
  id: number;
  title: string;
  description: string;
  icon: 'shield' | 'verified' | 'fee' | 'support';
}

interface StepItem {
  step: string;
  title: string;
  description: string;
}

interface HostItem {
  id: number;
  name: string;
  city: string;
  inventory: string;
  rating: string;
  avatar: string;
  thumbnails: string[];
}

interface TestimonialItem {
  id: number;
  role: string;
  quote: string;
  rental: string;
  avatar: string;
}

const FEATURES: FeatureItem[] = [
  {
    id: 1,
    title: 'Fully Insured Rides',
    description: 'Comprehensive coverage with Allianz.',
    icon: 'shield',
  },
  {
    id: 2,
    title: 'Verified Owners & Vehicles',
    description: '24-point inspection for every booking.',
    icon: 'verified',
  },
  {
    id: 3,
    title: 'No Hidden Fees',
    description: 'Transparent breakdown at checkout.',
    icon: 'fee',
  },
  {
    id: 4,
    title: '24/7 Roadside Assistance',
    description: 'Everywhere you go.',
    icon: 'support',
  },
];

const STEPS: StepItem[] = [
  {
    step: 'Step 1',
    title: 'Browse & Filter',
    description: 'Search 20,000+ cars and verified rides.',
  },
  {
    step: 'Step 2',
    title: 'Book & Pay Securely',
    description: 'Instant confirmation and flexible plans.',
  },
  {
    step: 'Step 3',
    title: 'Unlock & Drive',
    description: 'Meet host or keyless access, then go.',
  },
  {
    step: 'Step 4',
    title: 'Return Seamlessly',
    description: 'Easy drop-off photos and receipts.',
  },
];

const HOSTS: HostItem[] = [
  {
    id: 1,
    name: 'Elena K.',
    city: 'San Francisco',
    inventory: '12 Luxury Cars',
    rating: '4.9',
    avatar:
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
    thumbnails: [
      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=240&q=80',
      'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=240&q=80',
      'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=240&q=80',
    ],
  },
  {
    id: 2,
    name: 'Marcus T.',
    city: 'Austin',
    inventory: '8 Motorcycles',
    rating: '5.0',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    thumbnails: [
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=240&q=80',
      'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=240&q=80',
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=240&q=80',
    ],
  },
  {
    id: 3,
    name: 'David S.',
    city: 'Miami',
    inventory: '15 Performance Cars',
    rating: '4.9',
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    thumbnails: [
      'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=240&q=80',
      'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=240&q=80',
      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=240&q=80',
    ],
  },
];

const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 1,
    role: 'Verified Driver',
    quote:
      'Incredible experience! The car was immaculate, the pickup process was seamless, and the host was super helpful.',
    rental: 'Rented Porsche Taycan for 3 days',
    avatar:
      'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 2,
    role: 'Verified Rider',
    quote:
      'Smooth bike rental with zero hassle. Everything matched the listing and the weekend ride felt effortless.',
    rental: 'Rented BMW GS for 2 days',
    avatar:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 3,
    role: 'Verified Renter',
    quote:
      'Great communication from start to finish. Transparent pricing and a clean SUV for our family trip.',
    rental: 'Rented Range Rover for 5 days',
    avatar:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 4,
    role: 'Verified Driver',
    quote:
      'Fast approval, easy check-in, and reliable support whenever we needed a quick route update.',
    rental: 'Rented Tesla Model Y for 4 days',
    avatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
  },
];

const FeatureIcon = ({ type }: { type: FeatureItem['icon'] }) => {
  switch (type) {
    case 'shield':
      return (
        <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 3l7 3v6c0 5-3.5 8.5-7 9-3.5-.5-7-4-7-9V6l7-3z" />
          <path d="m9.5 12 1.7 1.7 3.3-3.4" />
        </svg>
      );
    case 'verified':
      return (
        <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="9" cy="8" r="3.5" />
          <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
          <path d="m16 11 1.5 1.5L21 9" />
        </svg>
      );
    case 'fee':
      return (
        <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v10M14.5 9.5a2.5 2.5 0 0 0-5 0c0 2.5 5 2 5 4.5a2.5 2.5 0 0 1-5 0" />
        </svg>
      );
    case 'support':
      return (
        <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M4 13a8 8 0 0 1 16 0" />
          <rect x="3" y="12" width="3.5" height="6" rx="1.5" />
          <rect x="17.5" y="12" width="3.5" height="6" rx="1.5" />
          <path d="M18 18v1a2 2 0 0 1-2 2h-3" />
        </svg>
      );
  }
};

const StarIcon = () => (
  <svg className="w-3.5 h-3.5 text-amber-400 fill-current" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const RideNestSections = () => {
  return (
    <div className="w-full bg-slate-50/70 py-14 lg:py-20 space-y-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* 1. Why Choose RideNest */}
        <section aria-labelledby="why-ridenest">
          <h2 id="why-ridenest" className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mb-5">
            Why Choose RideNest
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-slate-200/80 px-5 py-6 text-center shadow-xs hover:shadow-sm transition-shadow"
              >
                <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-blue-50">
                  <FeatureIcon type={item.icon} />
                </div>
                <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 2. How Rental Works */}
        <section id="how-it-works" className="scroll-mt-20" aria-labelledby="how-rental-works">
          <h2 id="how-rental-works" className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mb-5">
            How Rental Works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4">
            {STEPS.map((item, idx) => (
              <div key={item.step} className="relative text-center px-3">
                {idx < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="hidden lg:block absolute top-1/2 -right-3 -translate-y-1/2 text-slate-300 text-lg select-none"
                  >
                    &rsaquo;
                  </span>
                )}
                <p className="text-xs font-semibold text-blue-600">{item.step}</p>
                <h3 className="mt-1 text-sm font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Featured Hosts / Vehicle Owners */}
        <section aria-labelledby="featured-hosts">
          <h2 id="featured-hosts" className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mb-5">
            Featured Hosts / Vehicle Owners
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {HOSTS.map((host) => (
              <div
                key={host.id}
                className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs hover:shadow-sm transition-shadow"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative h-10 w-10 rounded-full overflow-hidden shrink-0 bg-slate-100">
                      <Image
                        src={host.avatar}
                        alt={host.name}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-900 truncate">{host.name}</h3>
                      <p className="text-[11px] text-slate-500 truncate">{host.city}</p>
                      <p className="text-[11px] text-slate-500 truncate">{host.inventory}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 shrink-0">
                    <StarIcon />
                    Superhost
                  </span>
                </div>

                <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="grid grid-cols-3 gap-1.5 flex-1 max-w-45">
                    {host.thumbnails.map((thumb, i) => (
                      <div key={i} className="relative h-8 rounded-md overflow-hidden bg-slate-100">
                        <Image
                          src={thumb}
                          alt={`${host.name} vehicle ${i + 1}`}
                          fill
                          sizes="60px"
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-slate-800 shrink-0">
                    {host.rating}
                    <StarIcon />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Customer Testimonials */}
        <section aria-labelledby="customer-testimonials">
          <h2 id="customer-testimonials" className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 mb-5">
            Customer Testimonials
          </h2>
          <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory">
            {TESTIMONIALS.map((item) => (
              <article
                key={item.id}
                className="snap-start shrink-0 w-[85%] sm:w-[46%] lg:w-[31.5%] bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="relative h-9 w-9 rounded-full overflow-hidden shrink-0 bg-slate-100">
                      <Image
                        src={item.avatar}
                        alt={item.role}
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-0.5" aria-label="5 out of 5 stars">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <StarIcon key={idx} />
                        ))}
                      </div>
                      <p className="text-[11px] font-medium text-slate-500 mt-0.5">{item.role}</p>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-[11px] text-slate-500">
                  <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M5 16l1.5-5h11L19 16" />
                    <circle cx="7.5" cy="16.5" r="1.5" />
                    <circle cx="16.5" cy="16.5" r="1.5" />
                  </svg>
                  <span className="truncate">{item.rental}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 5. Become a Host CTA Banner */}
        <section aria-labelledby="become-host">
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 z-10">
                <h2 id="become-host" className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  Become a Host &amp; Earn Up to $1,850/Month
                </h2>
                <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md">
                  Turn your idle car or motorcycle into income. Set your own availability, pricing, and host with full insurance protection.
                </p>
                <a
                  href="#list-your-ride"
                  className="mt-5 inline-flex items-center justify-center rounded-lg bg-orange-500 hover:bg-orange-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs transition-colors"
                >
                  List Your Ride
                </a>
              </div>

              <div className="relative lg:col-span-6 h-56 sm:h-64 lg:h-full min-h-60">
                <Image
                  src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=1000&q=80"
                  alt="Host handing over car keys"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
                <div className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-linear-to-r from-white to-transparent" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default RideNestSections;
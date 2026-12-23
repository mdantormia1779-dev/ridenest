import Image from 'next/image';
import React from 'react';

interface FeaturedCar {
  id: number;
  name: string;
  pricePerDay: number;
  badge: string;
  badgeClass: string;
  type: string;
  seats: string;
  drive: string;
  rating: string;
  image: string;
  href: string;
}

const FEATURED_CARS: FeaturedCar[] = [
  {
    id: 1,
    name: 'Porsche Taycan 4S',
    pricePerDay: 185,
    badge: 'Instant Book',
    badgeClass: 'bg-sky-100/95 text-sky-700',
    type: 'Electric',
    seats: '4 Seats',
    drive: 'AWD',
    rating: '4.9',
    image:
      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80',
    href: '#porsche-taycan-4s',
  },
  {
    id: 2,
    name: 'Range Rover Sport',
    pricePerDay: 160,
    badge: 'Top Rated',
    badgeClass: 'bg-amber-100/95 text-amber-800',
    type: 'SUV',
    seats: '5 Seats',
    drive: '4WD',
    rating: '4.8',
    image:
      'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80',
    href: '#range-rover-sport',
  },
  {
    id: 3,
    name: 'BMW M4 Competition',
    pricePerDay: 195,
    badge: 'Weekend Pick',
    badgeClass: 'bg-indigo-100/95 text-indigo-700',
    type: 'Sports',
    seats: '4 Seats',
    drive: 'RWD',
    rating: '4.9',
    image:
      'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=800&q=80',
    href: '#bmw-m4-competition',
  },
  {
    id: 4,
    name: 'Tesla Model Y Long Range',
    pricePerDay: 115,
    badge: 'Free Cancellation',
    badgeClass: 'bg-emerald-100/95 text-emerald-700',
    type: 'Electric',
    seats: '5 Seats',
    drive: 'AWD',
    rating: '4.7',
    image:
      'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=800&q=80',
    href: '#tesla-model-y',
  },
];

const Featured = () => {
  return (
    <section className="w-full pb-12 lg:pb-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-6 sm:mb-8">
          Featured Rental Cars
        </h2>

        {/* 4-Column Responsive Card Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURED_CARS.map((car) => (
            <a
              key={car.id}
              href={car.href}
              className="group flex flex-col rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {/* Car Image + Top-Left Badge */}
              <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100">
                <Image
                  src={car.image}
                  alt={car.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
                />
                <span
                  className={`absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-sm shadow-sm ${car.badgeClass}`}
                >
                  {car.badge}
                </span>
              </div>

              {/* Card Body */}
              <div className="p-4 flex flex-col gap-1.5">
                <h3 className="text-base font-semibold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                  {car.name}
                </h3>

                <p className="text-sm font-bold text-slate-900">
                  ${car.pricePerDay}
                  <span className="font-normal text-slate-500">/day</span>
                </p>

                {/* Specs + Rating */}
                <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-slate-500">
                  <span>{car.type}</span>
                  <span>•</span>
                  <span>{car.seats}</span>
                  <span>•</span>
                  <span>{car.drive}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-0.5 font-semibold text-slate-800">
                    {car.rating}
                    <svg
                      className="w-3.5 h-3.5 text-amber-400 fill-current"
                      viewBox="0 0 20 20"
                      aria-hidden="true"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Featured;
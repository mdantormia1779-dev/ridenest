import Image from 'next/image';
import React from 'react';

interface PopularMotor {
  id: number;
  name: string;
  pricePerDay: number;
  badge: string;
  badgeClass: string;
  category: string;
  engine: string;
  rating: string;
  image: string;
  href: string;
}

const POPULAR_MOTORS: PopularMotor[] = [
  {
    id: 1,
    name: 'BMW R 1250 GS Adventure',
    pricePerDay: 125,
    badge: 'Adventure',
    badgeClass: 'bg-amber-100/95 text-amber-800',
    category: 'Touring',
    engine: '1254cc',
    rating: '4.9',
    image:
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
    href: '#bmw-r-1250-gs-adventure',
  },
  {
    id: 2,
    name: 'Ducati Monster 937',
    pricePerDay: 110,
    badge: 'Performance',
    badgeClass: 'bg-rose-100/95 text-rose-700',
    category: 'Sport',
    engine: '937cc',
    rating: '4.8',
    image:
      'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80',
    href: '#ducati-monster-937',
  },
  {
    id: 3,
    name: 'Harley-Davidson Heritage Classic',
    pricePerDay: 135,
    badge: 'Classic',
    badgeClass: 'bg-orange-100/95 text-orange-800',
    category: 'Cruiser',
    engine: '1868cc',
    rating: '4.8',
    image:
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80',
    href: '#harley-heritage-classic',
  },
  {
    id: 4,
    name: 'Honda Africa Twin CRF1100L',
    pricePerDay: 118,
    badge: 'Touring Ready',
    badgeClass: 'bg-yellow-100/95 text-yellow-800',
    category: 'Dual Sport',
    engine: '1084cc',
    rating: '4.7',
    image:
      'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=800&q=80',
    href: '#honda-africa-twin',
  },
];

const Popularmotors = () => {
  return (
    <section className="w-full pb-12 lg:pb-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-6 sm:mb-8">
          Popular Motorcycles
        </h2>

        {/* 4-Column Responsive Card Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {POPULAR_MOTORS.map((bike) => (
            <a
              key={bike.id}
              href={bike.href}
              className="group flex flex-col rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {/* Bike Image + Top-Left Badge */}
              <div className="relative aspect-16/10 w-full overflow-hidden bg-slate-100">
                <Image
                  src={bike.image}
                  alt={bike.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
                />
                <span
                  className={`absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-sm shadow-sm ${bike.badgeClass}`}
                >
                  {bike.badge}
                </span>
              </div>

              {/* Card Body */}
              <div className="p-4 flex flex-col gap-1.5">
                <h3 className="text-base font-semibold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                  {bike.name}
                </h3>

                <p className="text-sm font-bold text-slate-900">
                  ${bike.pricePerDay}
                  <span className="font-normal text-slate-500">/day</span>
                </p>

                {/* Specs + Rating */}
                <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-slate-500">
                  <span>{bike.category}</span>
                  <span>•</span>
                  <span>{bike.engine}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-0.5 font-semibold text-slate-800">
                    {bike.rating}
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

export default Popularmotors;
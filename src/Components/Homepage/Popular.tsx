import Image from 'next/image';
import React from 'react';

const CATEGORIES = [
  {
    id: 1,
    title: 'Luxury Sedans',
    count: '1,240+ Available',
    image:
      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=600&q=80',
    href: '#luxury-sedans',
  },
  {
    id: 2,
    title: 'Premium SUVs',
    count: '2,150+ Available',
    image:
      'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=600&q=80',
    href: '#premium-suvs',
  },
  {
    id: 3,
    title: 'Sports & Performance',
    count: '1,200+ Available',
    image:
      'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=600&q=80',
    href: '#sports-performance',
  },
  {
    id: 4,
    title: 'Adventure Bikes',
    count: '1,350+ Available',
    image:
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80',
    href: '#adventure-bikes',
  },
  {
    id: 5,
    title: 'Cruisers & Touring',
    count: '1,000+ Available',
    image:
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80',
    href: '#cruisers-touring',
  },
  {
    id: 6,
    title: 'Electric & Hybrid',
    count: '1,200+ Available',
    image:
      'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=600&q=80',
    href: '#electric-hybrid',
  },
];

const Popular = () => {
  return (
    <section className="w-full pb-12 lg:pb-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-6 sm:mb-8">
          Popular Categories
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5">
          {CATEGORIES.map((category) => (
            <a
              key={category.id}
              href={category.href}
              className="group relative block aspect-[4/4.3] rounded-2xl overflow-hidden bg-slate-100 shadow-sm hover:shadow-md transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Image
                src={category.image}
                alt={category.title}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 17vw"
                className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
              />

              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />

              <span className="absolute top-3 left-3 inline-flex items-center px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm text-[11px] font-semibold text-slate-800 shadow-sm">
                {category.count}
              </span>

              <div className="absolute bottom-3 left-3 right-3">
                <h3 className="text-sm font-semibold text-white leading-snug">
                  {category.title}
                </h3>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Popular;
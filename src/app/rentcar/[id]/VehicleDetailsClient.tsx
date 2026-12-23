'use client';

import { Vehicle } from '@/app/data/vehicles';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';

interface VehicleDetailsClientProps {
  vehicle: Vehicle;
}

const REVIEWS = [
  {
    id: 1,
    name: 'Sarah M.',
    time: '3 weeks ago',
    rating: 5,
    comment: 'Super clean and very easy pickup process. Would definitely book again!',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80',
  },
  {
    id: 2,
    name: 'Daniel R.',
    time: '1 month ago',
    rating: 5,
    comment: 'Host was responsive and helpful from start to finish. Smooth experience.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80',
  },
];

const StarIcon = () => (
  <svg className="w-3.5 h-3.5 text-amber-400 fill-current" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

export default function VehicleDetailsClient({ vehicle }: VehicleDetailsClientProps) {
  const router = useRouter();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [pickupDate, setPickupDate] = useState('Oct 12');
  const [pickupTime, setPickupTime] = useState('10:00 AM');
  const [returnDate, setReturnDate] = useState('Oct 16');
  const [returnTime, setReturnTime] = useState('10:00 AM');
  const [location, setLocation] = useState(vehicle.location);

  const days = 4;
  const baseTotal = vehicle.pricePerDay * days;
  const serviceFee = 25;
  const insuranceFee = 32;
  const grandTotal = baseTotal + serviceFee + insuranceFee;

  const handleBookNow = () => {
    const query = new URLSearchParams({
      pickupDate,
      pickupTime,
      returnDate,
      returnTime,
      location,
      days: String(days),
    });
    router.push(`/booking/${vehicle.id}?${query.toString()}`);
  };

  const specs = [
    { label: 'Engine', value: vehicle.engine },
    { label: 'Transmission', value: vehicle.transmission },
    { label: 'Fuel', value: `${vehicle.fuelType} (${vehicle.fuelEconomy})` },
    { label: 'Seats', value: String(vehicle.seats) },
    { label: 'Drive', value: vehicle.drive },
    { label: 'Doors', value: vehicle.doors },
  ];

  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-slate-500 mb-4 flex items-center gap-1.5 flex-wrap">
          <Link href="/rentcar" className="hover:text-slate-800 transition-colors">
            Explore Vehicles
          </Link>
          <span>/</span>
          <span className="capitalize">{vehicle.category}</span>
          <span>/</span>
          <span className="text-slate-800 font-medium">{vehicle.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column */}
          <div className="lg:col-span-8 space-y-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {vehicle.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-slate-600">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                  <StarIcon /> {vehicle.rating.toFixed(1)}
                  <span className="font-normal text-slate-500">({vehicle.reviews} reviews)</span>
                </span>
                <span className="text-slate-300">|</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                  Verified Owner: {vehicle.owner.name}
                </span>
                <span className="text-slate-300">|</span>
                <span>{vehicle.location}</span>
              </div>
            </div>

            {/* Gallery */}
            <div className="space-y-3">
              <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-100">
                <Image
                  src={vehicle.gallery[activeImageIdx] ?? vehicle.image}
                  alt={vehicle.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover object-center"
                />
              </div>

              <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
                {vehicle.gallery.map((imgSrc, index) => (
                  <button
                    key={`${imgSrc}-${index}`}
                    type="button"
                    onClick={() => setActiveImageIdx(index)}
                    className={`relative aspect-16/10 rounded-xl overflow-hidden bg-slate-100 border-2 transition-all cursor-pointer ${
                      activeImageIdx === index
                        ? 'border-blue-600 ring-2 ring-blue-100'
                        : 'border-transparent hover:opacity-90'
                    }`}
                  >
                    <Image
                      src={imgSrc}
                      alt={`${vehicle.name} view ${index + 1}`}
                      fill
                      sizes="(max-width: 1024px) 20vw, 13vw"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-5 gap-x-6 py-6 border-y border-slate-100">
              {specs.map((spec) => (
                <div key={spec.label}>
                  <p className="text-[11px] text-slate-500">{spec.label}</p>
                  <p className="text-xs sm:text-sm font-semibold text-slate-900">{spec.value}</p>
                </div>
              ))}
            </div>

            {/* Description */}
            <section>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-2">Description</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{vehicle.description}</p>
            </section>

            {/* Features */}
            <section className="pt-6 border-t border-slate-100">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-4">
                Features &amp; Amenities
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                {vehicle.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-2 text-xs sm:text-sm text-slate-700">
                    <svg className="w-4 h-4 text-blue-600 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Owner Profile */}
            <section className="pt-6 border-t border-slate-100">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-4">Owner Profile</h2>
              <div className="flex items-center gap-3.5">
                <div className="relative h-12 w-12 rounded-full overflow-hidden bg-slate-100 shrink-0">
                  <Image
                    src={vehicle.owner.avatar}
                    alt={vehicle.owner.name}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{vehicle.owner.name}</h3>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    <span className="text-fuchsia-700 font-medium">{vehicle.owner.role}</span>
                    <span className="text-slate-300">|</span>
                    <span className="inline-flex items-center gap-0.5 font-semibold text-slate-800">
                      {vehicle.owner.rating} <StarIcon />
                    </span>
                    <span className="text-slate-300">|</span>
                    <span>{vehicle.owner.trips} trips</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Recent Reviews */}
            <section className="pt-6 border-t border-slate-100">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-4">Recent Reviews</h2>
              <div className="space-y-5">
                {REVIEWS.map((review) => (
                  <div key={review.id} className="flex items-start gap-3">
                    <div className="relative h-9 w-9 rounded-full overflow-hidden bg-slate-100 shrink-0">
                      <Image
                        src={review.avatar}
                        alt={review.name}
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-900">{review.name}</span>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: review.rating }).map((_, i) => (
                            <StarIcon key={i} />
                          ))}
                        </div>
                        <span className="text-xs text-slate-400">{review.time}</span>
                      </div>
                      <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {review.comment}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Booking Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-8">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-md space-y-4">
              <div className="flex items-baseline justify-between">
                <p className="text-slate-900">
                  <span className="text-2xl font-bold">${vehicle.pricePerDay}</span>{' '}
                  <span className="text-sm text-slate-500">/ day</span>
                </p>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-800">
                  <StarIcon /> {vehicle.rating.toFixed(1)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Pickup</label>
                  <input
                    type="text"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Return</label>
                  <input
                    type="text"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    value={returnTime}
                    onChange={(e) => setReturnTime(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-2 space-y-2 text-xs text-slate-600 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span>
                    ${vehicle.pricePerDay} &times; {days} days
                  </span>
                  <span className="font-medium text-slate-800">${baseTotal}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Service Fee</span>
                  <span className="font-medium text-slate-800">${serviceFee}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Insurance</span>
                  <span className="font-medium text-slate-800">${insuranceFee}</span>
                </div>
                <p className="text-[11px] text-slate-400">Security Deposit: $150 (refundable)</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">Total</span>
                <span className="text-lg font-bold text-slate-900">${grandTotal}</span>
              </div>

              <button
                type="button"
                onClick={handleBookNow}
                className="w-full rounded-lg bg-blue-600 hover:bg-blue-700 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors cursor-pointer"
              >
                Book Now
              </button>
              <p className="text-center text-[11px] text-slate-400">
                Free cancellation up to 24h before trip
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
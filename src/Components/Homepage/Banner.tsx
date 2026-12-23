"use client"
import React, { useState } from 'react';

const Banner = () => {
  const [activeTab, setActiveTab] = useState('cars');

  // আপনার নিজের ব্যাকগ্রাউন্ড ইমেজের পাথ এখানে বসাবেন (যেমন: '/images/hero-banner.jpg')
  const heroBgImage =
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1920&q=80';

  const handleSearch = (e : React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log('Searching for:', activeTab);
  };

  return (
    <section className="relative w-full pb-16 lg:pb-20">
      {/* Main Hero Area with Background Image & Dark Gradient Overlay */}
      <div className="relative bg-[#0b1320] text-white overflow-hidden">
        {/* Background Image (Right-aligned) */}
        <div
          className="absolute inset-0 bg-cover bg-center lg:bg-right opacity-85"
          style={{ backgroundImage: `url(${heroBgImage})` }}
        />

        {/* Smooth Dark Gradient from Left to Right */}
        <div className="absolute inset-0 bg-linear-to-r from-[#0b1320] via-[#0b1320]/90 to-[#0b1320]/20 lg:via-[#0b1320]/70 lg:to-transparent" />

        {/* Content Container */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-32 sm:pt-20 sm:pb-36 lg:pt-24 lg:pb-40">
          <div className="max-w-xl">
            {/* Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] text-white">
              Find Your <br />
              Perfect Ride.
            </h1>

            {/* Subtitle */}
            <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed max-w-md">
              Explore premium cars and bikes from verified owners. Book your next
              journey with confidence.
            </p>

            {/* Trust Badges */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {/* Rating Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-xs sm:text-sm font-medium text-slate-100">
                <svg
                  className="w-4 h-4 text-amber-400 shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span>4.9 Rating (10k+ Reviews)</span>
              </div>

              {/* Verified Pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-xs sm:text-sm font-medium text-slate-100">
                <svg
                  className="w-4 h-4 text-emerald-400 shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>Verified Vehicles &amp; 24/7 Support</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overlapping Search Widget */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20">
        {/* Tabs: Cars / Motorcycles */}
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('cars')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-t-xl transition-colors ${
              activeTab === 'cars'
                ? 'bg-white text-blue-600'
                : 'bg-white/90 text-slate-600 hover:bg-white'
            }`}
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
              <circle cx="7" cy="17" r="2" />
              <path d="M9 17h6" />
              <circle cx="17" cy="17" r="2" />
            </svg>
            <span>Cars</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('motorcycles')}
            className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-t-xl transition-colors ${
              activeTab === 'motorcycles'
                ? 'bg-white text-blue-600'
                : 'bg-white/90 text-slate-600 hover:bg-white'
            }`}
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="5.5" cy="17.5" r="3.5" />
              <circle cx="18.5" cy="17.5" r="3.5" />
              <path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2" />
            </svg>
            <span>Motorcycles</span>
          </button>
        </div>

        {/* White Search Box Card */}
        <form
          onSubmit={handleSearch}
          className="bg-white rounded-b-xl rounded-tr-xl shadow-xl border border-slate-100 p-4 sm:p-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
            {/* Pickup Location */}
            <div className="lg:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Pickup Location
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </span>
                <input
                  type="text"
                  placeholder="San Francisco, CA"
                  className="w-full pl-9 pr-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Pickup Date & Time */}
            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Pickup Date &amp; Time
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                    <line x1="16" x2="16" y1="2" y2="6" />
                    <line x1="8" x2="8" y1="2" y2="6" />
                    <line x1="3" x2="21" y1="10" y2="10" />
                  </svg>
                </span>
                <input
                  type="text"
                  placeholder="Pickup Date & Time"
                  className="w-full pl-9 pr-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Return Date & Time */}
            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Return Date &amp; Time
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                    <line x1="16" x2="16" y1="2" y2="6" />
                    <line x1="8" x2="8" y1="2" y2="6" />
                    <line x1="3" x2="21" y1="10" y2="10" />
                  </svg>
                </span>
                <input
                  type="text"
                  placeholder="Return Date & Time"
                  className="w-full pl-9 pr-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Vehicle Type */}
            <div className="lg:col-span-3">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Vehicle Type
              </label>
              <div className="relative">
                <select className="w-full appearance-none pl-3 pr-9 py-2.5 text-sm text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  <option value="all">All / Premium / Luxury</option>
                  {activeTab === 'cars' ? (
                    <>
                      <option value="sedan">Sedan</option>
                      <option value="suv">SUV</option>
                      <option value="electric">Electric</option>
                    </>
                  ) : (
                    <>
                      <option value="cruiser">Cruiser</option>
                      <option value="sport">Sport Bike</option>
                      <option value="touring">Touring</option>
                    </>
                  )}
                </select>
                <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 pointer-events-none">
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </div>
            </div>

            {/* Search Button */}
            <div className="lg:col-span-2">
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-colors"
              >
                Search Vehicles
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};

export default Banner;
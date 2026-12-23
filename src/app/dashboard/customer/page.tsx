import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import { VEHICLES } from '@/app/data/vehicles';
import { CUSTOMER_BOOKINGS, CUSTOMER_STATS } from '../../data/dashboardData';

const STATUS_BADGE: Record<string, string> = {
  Active: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
  Confirmed: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
  Completed: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/20',
  Cancelled: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
};

const PAYMENT_DOT: Record<string, string> = {
  Paid: 'bg-emerald-500',
  Pending: 'bg-amber-500',
  Refunded: 'bg-slate-400',
};

export default function DashboardOverviewPage() {
  const recommended = VEHICLES.slice(0, 4);

  const kpis = [
    {
      label: 'Total Bookings',
      value: CUSTOMER_STATS.totalBookings,
      trend: '+2 this month',
      trendPositive: true,
      iconBg: 'bg-blue-50 text-blue-600',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      label: 'Active Rentals',
      value: CUSTOMER_STATS.activeRentals,
      trend: '1 car, 1 motorcycle',
      trendPositive: true,
      iconBg: 'bg-emerald-50 text-emerald-600',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: 'Completed Rentals',
      value: CUSTOMER_STATS.completedRentals,
      trend: '98% on-time return',
      trendPositive: true,
      iconBg: 'bg-amber-50 text-amber-600',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: 'Total Spending',
      value: `$${CUSTOMER_STATS.totalSpending.toLocaleString()}`,
      trend: '0 unpaid dues',
      trendPositive: true,
      iconBg: 'bg-indigo-50 text-indigo-600',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Welcome back, Alex
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Here&apos;s a live summary of your rentals, upcoming trips, and payments.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/dashboard/payments"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs transition-colors"
          >
            <svg className="w-4 h-4 text-slate-500" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Invoices
          </Link>
          <Link
            href="/rentcar"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Book a Ride
          </Link>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs hover:shadow-md hover:border-slate-300/80 transition-all"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-500">{item.label}</p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                  {item.value}
                </p>
              </div>
              <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}>
                {item.icon}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="font-medium text-slate-600">{item.trend}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid: Recent Bookings + Upcoming Rental */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Recent Bookings Table */}
        <section className="xl:col-span-8 rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Recent Bookings &amp; Active Rentals
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Track status, payment, and pickup details at a glance.
              </p>
            </div>
            <Link
              href="/dashboard/bookings"
              className="rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/80 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors shrink-0"
            >
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-160">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3 pl-6 pr-3">Vehicle</th>
                  <th className="py-3 px-3">Rental Dates</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Payment</th>
                  <th className="py-3 pl-3 pr-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {CUSTOMER_BOOKINGS.map((booking) => (
                  <tr
                    key={booking.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-4 pl-6 pr-3">
                      <div className="flex items-center gap-3.5">
                        <div className="relative h-12 w-18 rounded-xl overflow-hidden bg-slate-100 shrink-0 ring-1 ring-slate-200/70">
                          <Image
                            src={booking.thumbnail}
                            alt={booking.vehicleName}
                            fill
                            sizes="72px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 text-sm truncate">
                            {booking.vehicleName}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {booking.id} &bull; {booking.pickupLocation}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-3">
                      <p className="font-medium text-slate-700">{booking.rentalDates}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{booking.vehicleType}</p>
                    </td>

                    <td className="py-4 px-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                          STATUS_BADGE[booking.bookingStatus]
                        }`}
                      >
                        {booking.bookingStatus}
                      </span>
                    </td>

                    <td className="py-4 px-3">
                      <p className="font-bold text-slate-900">
                        ${booking.totalAmount.toLocaleString()}
                      </p>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 mt-0.5">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            PAYMENT_DOT[booking.paymentStatus] ?? 'bg-slate-400'
                          }`}
                        />
                        {booking.paymentStatus}
                      </span>
                    </td>

                    <td className="py-4 pl-3 pr-6 text-right">
                      <Link
                        href={`/rentcar/${booking.vehicleId}`}
                        className="inline-flex items-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors"
                      >
                        Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right Column: Highlighted Upcoming Trip & Quick Actions */}
        <aside className="xl:col-span-4 space-y-6">
          {/* Dark Navy Featured Upcoming Rental Card */}
          <div className="rounded-2xl bg-[#09111f] text-white p-5 shadow-md overflow-hidden relative">
            <div className="flex items-center justify-between mb-4">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-300 text-[11px] font-semibold border border-blue-400/20">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                Next Pickup in 2 Days
              </span>
              <span className="text-[11px] font-medium text-slate-400">RN-1051</span>
            </div>

            <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-800 mb-4">
              <Image
                src="https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=600&q=80"
                alt="Range Rover Sport"
                fill
                sizes="(max-width: 1280px) 100vw, 33vw"
                className="object-cover"
              />
            </div>

            <h3 className="text-base font-bold text-white">Range Rover Sport</h3>
            <p className="text-xs text-slate-400 mt-1">
              SFO Terminal 2 &bull; Oct 26, 2026 at 10:00 AM
            </p>

            <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-slate-400">Total Paid</p>
                <p className="text-sm font-bold text-white">$640.00</p>
              </div>
              <Link
                href="/dashboard/bookings"
                className="rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2 text-xs font-semibold text-white transition-colors"
              >
                Manage Trip
              </Link>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Quick Actions</h2>
            <div className="grid grid-cols-1 gap-2">
              <Link
                href="/dashboard/active"
                className="flex items-center justify-between rounded-xl border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-all"
              >
                <span>Extend Current Rental</span>
                <span className="text-slate-400">&rarr;</span>
              </Link>
              <Link
                href="/dashboard/reviews"
                className="flex items-center justify-between rounded-xl border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-all"
              >
                <span>Write a Trip Review</span>
                <span className="text-slate-400">&rarr;</span>
              </Link>
              <Link
                href="/dashboard/profile"
                className="flex items-center justify-between rounded-xl border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-all"
              >
                <span>Update Driver License</span>
                <span className="text-slate-400">&rarr;</span>
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {/* Recommended Vehicles */}
      <section className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Recommended For You
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Popular rides matched to your past trips.
            </p>
          </div>
          <Link
            href="/rentcar"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
          >
            Browse All &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {recommended.map((vehicle) => (
            <Link
              key={vehicle.id}
              href={`/rentcar/${vehicle.id}`}
              className="group rounded-xl border border-slate-200/80 overflow-hidden bg-white hover:border-blue-300 hover:shadow-sm transition-all flex flex-col"
            >
              <div className="relative aspect-16/10 bg-slate-100 overflow-hidden">
                <Image
                  src={vehicle.image}
                  alt={vehicle.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 backdrop-blur-xs px-2 py-0.5 text-[11px] font-bold text-slate-800 shadow-xs">
                  <span className="text-amber-500">★</span>
                  {vehicle.rating.toFixed(1)}
                </span>
              </div>

              <div className="p-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                    {vehicle.name}
                  </p>
                  <p className="text-[11px] text-slate-500 capitalize mt-0.5">
                    {vehicle.transmission} &bull; {vehicle.fuelType}
                  </p>
                </div>
                <p className="text-xs font-bold text-slate-900 shrink-0">
                  ${vehicle.pricePerDay}
                  <span className="font-normal text-slate-400">/d</span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
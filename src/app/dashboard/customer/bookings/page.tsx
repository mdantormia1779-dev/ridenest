import { CUSTOMER_BOOKINGS } from '@/app/data/dashboardData';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

export default function MyBookingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          My Bookings
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          View and manage all your current and upcoming rentals.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {CUSTOMER_BOOKINGS.map((booking) => (
          <div
            key={booking.id}
            className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-xs flex flex-col"
          >
            <div className="relative aspect-16/10 bg-slate-100">
              <Image
                src={booking.thumbnail}
                alt={booking.vehicleName}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[11px] font-semibold text-slate-800 shadow-xs">
                {booking.id}
              </span>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  {booking.vehicleName}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {booking.rentalDates} &bull; {booking.pickupLocation}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
                    Booking: {booking.bookingStatus}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                    Payment: {booking.paymentStatus}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">
                  ${booking.totalAmount}.00
                </span>
                <Link
                  href={`/rentcar/${booking.vehicleId}`}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  View Vehicle &rarr;
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
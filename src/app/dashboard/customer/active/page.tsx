'use client';

import { CUSTOMER_BOOKINGS } from '@/app/data/dashboardData';
import Image from 'next/image';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';

export default function ActiveRentalsPage() {
  const [extendedIds, setExtendedIds] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const activeRentals = useMemo(
    () =>
      CUSTOMER_BOOKINGS.filter(
        (booking) =>
          booking.bookingStatus === 'Active' ||
          booking.bookingStatus === 'Confirmed'
      ),
    []
  );

  const handleExtendRental = (bookingId: string, vehicleName: string) => {
    if (!extendedIds.includes(bookingId)) {
      setExtendedIds((prev) => [...prev, bookingId]);
    }
    setToastMessage(
      `Extension request (+1 day) sent for ${vehicleName} (${bookingId}).`
    );
    setTimeout(() => setToastMessage(null), 3500);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Active Rentals
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor ongoing trips, remaining return time, and rental extensions.
          </p>
        </div>

        <Link
          href="/rentcar"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors shrink-0"
        >
          <span>+</span>
          <span>Rent Another Vehicle</span>
        </Link>
      </div>

      {/* Feedback Banner */}
      {toastMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center justify-between">
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-emerald-700 hover:text-emerald-950 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Quick Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Ongoing Trips</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {activeRentals.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Roadside Assistance</p>
          <p className="mt-1 text-sm font-bold text-emerald-700">24/7 Active</p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Insurance Coverage</p>
          <p className="mt-1 text-sm font-bold text-slate-900">Comprehensive</p>
        </div>
      </div>

      {/* Active Rental Cards */}
      {activeRentals.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-12 text-center shadow-xs">
          <p className="text-sm font-semibold text-slate-900">No active rentals</p>
          <p className="text-xs text-slate-500 mt-1">
            You don&apos;t have any vehicles currently on rent.
          </p>
          <Link
            href="/rentcar"
            className="mt-4 inline-flex rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors"
          >
            Browse Vehicles
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {activeRentals.map((rental, index) => {
            const isExtended = extendedIds.includes(rental.id);
            const progress = rental.bookingStatus === 'Active' ? 65 : 15;

            return (
              <article
                key={rental.id}
                className="rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md hover:border-slate-300/80 transition-all overflow-hidden"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12">
                  {/* Vehicle Thumbnail */}
                  <div className="lg:col-span-4 relative min-h-52 lg:min-h-full bg-slate-100">
                    <Image
                      src={rental.thumbnail}
                      alt={rental.vehicleName}
                      fill
                      sizes="(max-width: 1024px) 100vw, 33vw"
                      className="object-cover"
                    />
                    <span className="absolute top-3 left-3 rounded-lg bg-[#09111f]/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                      {rental.id}
                    </span>
                  </div>

                  {/* Rental Details */}
                  <div className="lg:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-5">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h2 className="text-lg font-bold text-slate-900">
                              {rental.vehicleName}
                            </h2>
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                                rental.bookingStatus === 'Active'
                                  ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
                                  : 'bg-blue-50 text-blue-700 ring-blue-600/20'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  rental.bookingStatus === 'Active'
                                    ? 'bg-emerald-500'
                                    : 'bg-blue-500'
                                }`}
                              />
                              {rental.bookingStatus}
                            </span>
                            {isExtended && (
                              <span className="rounded-full bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20 px-2.5 py-0.5 text-[11px] font-semibold">
                                +1 Day Requested
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {rental.vehicleType} &bull; Pickup: {rental.pickupLocation}
                          </p>
                        </div>

                        <div className="text-left sm:text-right">
                          <p className="text-[11px] text-slate-400">Payment ({rental.paymentStatus})</p>
                          <p className="text-lg font-bold text-slate-900">
                            ${rental.totalAmount.toLocaleString()}.00
                          </p>
                        </div>
                      </div>

                      {/* Timeline Progress */}
                      <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-700">
                            {rental.rentalDates}
                          </span>
                          <span className="font-semibold text-blue-600">
                            {index === 0 ? '1d 14h remaining' : 'Starts in 2 days'}
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-blue-600 transition-all"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            handleExtendRental(rental.id, rental.vehicleName)
                          }
                          className="rounded-xl bg-[#09111f] hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                        >
                          {isExtended ? 'Extension Requested' : 'Extend Rental (+1d)'}
                        </button>
                        <Link
                          href={`/rentcar/${rental.vehicleId}`}
                          className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors"
                        >
                          Vehicle Details
                        </Link>
                      </div>

                      <Link
                        href="/dashboard/notifications"
                        className="text-xs font-semibold text-slate-500 hover:text-slate-900"
                      >
                        Support &amp; Alerts &rarr;
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
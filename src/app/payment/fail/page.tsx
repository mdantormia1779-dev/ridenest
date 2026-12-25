'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import React, { Suspense, useSyncExternalStore } from 'react';

interface PendingBooking {
  vehicleId?: string | number;
  vehicleName?: string;
  total?: number;
}

const BOOKING_STORAGE_KEY = 'ridenest_pending_booking';
let cachedRawBooking: string | null = null;
let cachedParsedBooking: PendingBooking | null = null;

function subscribeStorage(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const handler = (event: StorageEvent) => {
    if (event.key === BOOKING_STORAGE_KEY || event.key === null) {
      callback();
    }
  };
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}

function getBookingSnapshot(): PendingBooking | null {
  if (typeof window === 'undefined') return null;
  const raw = window.sessionStorage.getItem(BOOKING_STORAGE_KEY);
  if (raw === cachedRawBooking) return cachedParsedBooking;

  cachedRawBooking = raw;
  if (!raw) {
    cachedParsedBooking = null;
    return null;
  }

  try {
    cachedParsedBooking = JSON.parse(raw) as PendingBooking;
  } catch {
    cachedParsedBooking = null;
  }
  return cachedParsedBooking;
}

function getServerSnapshot(): PendingBooking | null {
  return null;
}

function PaymentFailContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get('tranId') || searchParams.get('tran_id') || 'N/A';
  const reason = searchParams.get('reason');

  const booking = useSyncExternalStore(
    subscribeStorage,
    getBookingSnapshot,
    getServerSnapshot
  );

  const retryHref = booking?.vehicleId
    ? `/rentcar/${booking.vehicleId}`
    : '/payment';

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">
              Payment Failed
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-0.5">
              Transaction Could Not Be Completed
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {reason ||
                'SSLCommerz গেটওয়ে থেকে পেমেন্ট সম্পন্ন হয়নি। কোনো চার্জ কাটা হয়ে থাকলে স্বয়ংক্রিয়ভাবে সমন্বয় হবে।'}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-rose-50/60 border border-rose-200/70 p-4 space-y-2 text-xs sm:text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-600">Transaction ID</span>
            <code className="font-mono font-semibold text-slate-900 break-all">{tranId}</code>
          </div>
          {booking?.vehicleName && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">Vehicle</span>
              <span className="font-semibold text-slate-900">{booking.vehicleName}</span>
            </div>
          )}
          {typeof booking?.total === 'number' && booking.total > 0 && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">Amount</span>
              <span className="font-semibold text-slate-900">${booking.total}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <Link
            href="/rentcar"
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Back to Vehicles
          </Link>
          <Link
            href={retryHref}
            className="rounded-lg bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            Try Payment Again
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function PaymentFailPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
          Loading payment status...
        </main>
      }
    >
      <PaymentFailContent />
    </Suspense>
  );
}
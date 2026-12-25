'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import React, { Suspense, useEffect, useState, useSyncExternalStore } from 'react';

interface PendingBooking {
  vehicleId?: string | number;
  vehicleName?: string;
  location?: string;
  pickupDate?: string;
  pickupTime?: string;
  returnDate?: string;
  returnTime?: string;
  days?: number;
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

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get('tranId') || searchParams.get('tran_id') || 'N/A';
  const statusParam = searchParams.get('status');
  const isPendingVerify = statusParam === 'pending_verification';

  const booking = useSyncExternalStore(
    subscribeStorage,
    getBookingSnapshot,
    getServerSnapshot
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || isPendingVerify) return;
    try {
      window.sessionStorage.removeItem(BOOKING_STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
  }, [isPendingVerify]);

  const handleCopyTranId = async () => {
    if (!tranId || tranId === 'N/A') return;
    try {
      await navigator.clipboard.writeText(tranId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard permission fallback ignored
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-start gap-4">
          <div
            className={`h-12 w-12 rounded-full flex items-center justify-center shrink-0 ${
              isPendingVerify
                ? 'bg-amber-100 text-amber-700'
                : 'bg-emerald-100 text-emerald-700'
            }`}
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              {isPendingVerify ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              )}
            </svg>
          </div>
          <div>
            <p
              className={`text-xs font-semibold uppercase tracking-wide ${
                isPendingVerify ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {isPendingVerify ? 'Verification Pending' : 'Payment Successful'}
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-0.5">
              {isPendingVerify ? 'Payment Received — Verifying' : 'Booking Confirmed'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {isPendingVerify
                ? 'SSLCommerz থেকে রিটার্ন এসেছে; IPN/validation শেষ হলে বুকিং স্ট্যাটাস আপডেট হবে।'
                : 'আপনার SSLCommerz পেমেন্ট সফলভাবে সম্পন্ন হয়েছে এবং RideNest বুকিং রেকর্ড হয়েছে।'}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4 space-y-2.5 text-xs sm:text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Transaction ID</span>
            <div className="flex items-center gap-2">
              <code className="font-mono font-semibold text-slate-900 break-all">{tranId}</code>
              <button
                type="button"
                onClick={() => void handleCopyTranId()}
                className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
              >
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          {booking?.vehicleName && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Vehicle</span>
              <span className="font-semibold text-slate-900">{booking.vehicleName}</span>
            </div>
          )}

          {(booking?.pickupDate || booking?.returnDate) && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Schedule</span>
              <span className="font-medium text-slate-800">
                {booking.pickupDate} ({booking.pickupTime}) → {booking.returnDate} ({booking.returnTime})
              </span>
            </div>
          )}

          {booking?.location && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Location</span>
              <span className="font-medium text-slate-800">{booking.location}</span>
            </div>
          )}

          {typeof booking?.total === 'number' && booking.total > 0 && (
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
              <span className="text-slate-600 font-medium">Amount Paid</span>
              <span className="font-bold text-slate-900">${booking.total}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <Link
            href="/rentcar"
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Explore More Vehicles
          </Link>
          <Link
            href="/dashboard/customer"
            className="rounded-lg bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
          Loading payment confirmation...
        </main>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
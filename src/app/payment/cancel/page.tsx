'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import React, { Suspense } from 'react';

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const tranId = searchParams.get('tranId') || searchParams.get('tran_id') || 'N/A';

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4 flex items-center justify-center">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">
              Payment Cancelled
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-0.5">
              Checkout Was Cancelled
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              আপনি পেমেন্ট সম্পন্ন না করেই ফিরে এসেছেন। বুকিং কনফার্ম করতে চাইলে আবার চেষ্টা করতে পারেন।
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4 flex items-center justify-between gap-2 text-xs sm:text-sm">
          <span className="text-slate-500">Transaction ID</span>
          <code className="font-mono font-semibold text-slate-900 break-all">{tranId}</code>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <Link
            href="/rentcar"
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Explore Vehicles
          </Link>
          <Link
            href="/payment"
            className="rounded-lg bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            Return to Checkout
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
          Loading status...
        </main>
      }
    >
      <PaymentCancelContent />
    </Suspense>
  );
}
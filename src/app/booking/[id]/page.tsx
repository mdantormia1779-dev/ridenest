import { getVehicleById } from '@/app/data/vehicles';
import Link from 'next/link';
import React, { Suspense } from 'react';
import BookingCheckoutClient from './BookingCheckoutClient';

interface PageProps {
  params: Promise<{ id: string }>;
}

async function BookingContent({ params }: PageProps) {
  const { id } = await params;
  const vehicle = getVehicleById(id);

  if (!vehicle) {
    return (
      <main className="min-h-screen bg-white flex flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Vehicle not found</h1>
        <p className="mt-2 text-sm text-slate-500">
          Cannot start booking for an unknown vehicle.
        </p>
        <Link
          href="/rentcar"
          className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Back to Vehicles
        </Link>
      </main>
    );
  }

  return <BookingCheckoutClient vehicle={vehicle} />;
}

export default function BookingPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-pulse">
            <div className="h-10 w-full rounded-xl bg-slate-200" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 h-96 rounded-2xl bg-slate-200" />
              <div className="lg:col-span-5 h-96 rounded-2xl bg-slate-200" />
            </div>
          </div>
        </main>
      }
    >
      <BookingContent params={params} />
    </Suspense>
  );
}
import Link from 'next/link';
import React, { Suspense } from 'react';
import VehicleDetailsClient from './VehicleDetailsClient';
import { getVehicleById } from '@/app/data/vehicles';

interface PageProps {
  params: Promise<{ id: string }>;
}

async function VehicleDetailsContent({ params }: PageProps) {
  const { id } = await params;
  const vehicle = getVehicleById(id);

  if (!vehicle) {
    return (
      <main className="min-h-screen bg-white flex flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Vehicle not found</h1>
        <p className="mt-2 text-sm text-slate-500">
          We couldn&apos;t find the vehicle you&apos;re looking for.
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

  return <VehicleDetailsClient vehicle={vehicle} />;
}

export default function VehicleDetailsPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-pulse">
            <div className="h-4 w-48 rounded bg-slate-200" />
            <div className="h-8 w-72 rounded bg-slate-200" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 aspect-video rounded-2xl bg-slate-200" />
              <div className="lg:col-span-4 h-96 rounded-2xl bg-slate-200" />
            </div>
          </div>
        </main>
      }
    >
      <VehicleDetailsContent params={params} />
    </Suspense>
  );
}
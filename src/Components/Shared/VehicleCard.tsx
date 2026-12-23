import type { Vehicle } from '@/app/data/vehicles';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

interface VehicleCardProps {
  vehicle: Vehicle;
}

const VehicleCard = ({ vehicle }: VehicleCardProps) => {
  const detailsHref = `/rentcar/${vehicle.id}`;

  return (
    <article className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-sm transition-shadow flex flex-col">
      <Link
        href={detailsHref}
        aria-label={`View details for ${vehicle.name}`}
        className="group relative aspect-16/10 w-full bg-slate-100 block overflow-hidden"
      >
        <Image
          src={vehicle.image}
          alt={vehicle.name}
          fill
          sizes="(max-width: 640px) 100vw, 50vw"
          className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
        />
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link href={detailsHref} className="hover:text-blue-600 transition-colors">
              <h2 className="text-sm sm:text-base font-semibold text-slate-900">
                {vehicle.name}
              </h2>
            </Link>
            <p className="text-sm font-bold text-slate-900 shrink-0">
              ${vehicle.pricePerDay}
              <span className="font-normal text-slate-500">/day</span>
            </p>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{vehicle.modelType}</p>
          <p className="text-xs text-slate-500 mt-1">
            {vehicle.transmission} &bull; {vehicle.fuelType} &bull;{' '}
            {vehicle.seats} Seats
          </p>

          <div className="mt-2 flex items-center gap-1 text-xs">
            <span className="font-semibold text-amber-500">
              ★ {vehicle.rating.toFixed(1)}
            </span>
            <span className="text-slate-400">({vehicle.reviews} reviews)</span>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold ${
              vehicle.availableNow
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {vehicle.availableNow ? 'Available' : 'Booked'}
          </span>

          <Link
            href={detailsHref}
            className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
};

export default VehicleCard;
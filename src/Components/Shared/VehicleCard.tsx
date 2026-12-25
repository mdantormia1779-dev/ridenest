'use client';

import Image from 'next/image';
import Link from 'next/link';
import React, { useState } from 'react';
import { Car } from 'lucide-react';
import type {
  FuelType,
  SeatingOption,
  Transmission,
  Vehicle,
  VehicleCategory,
} from '@/app/data/vehicles';

export type VehicleCardItem = Omit<
  Vehicle,
  | 'id'
  | 'reviews'
  | 'description'
  | 'engine'
  | 'fuelEconomy'
  | 'image'
  | 'drive'
  | 'doors'
  | 'gallery'
  | 'features'
  | 'owner'
> & {
  id: string | number;
  image?: string | null;
  images?: string[];
  reviews?: number | unknown[];
  description?: string;
  engine?: string;
  fuelEconomy?: string;
  category?: VehicleCategory;
  transmission?: Transmission;
  fuelType?: FuelType;
  seats?: SeatingOption;
  drive?: Vehicle['drive'];
  doors?: Vehicle['doors'];
  gallery?: Vehicle['gallery'];
  features?: Vehicle['features'];
  owner?: Vehicle['owner'];
};

interface VehicleCardProps {
  vehicle: VehicleCardItem;
}

function getReviewsCount(reviews: VehicleCardItem['reviews']): number {
  if (typeof reviews === 'number') return Number.isFinite(reviews) ? reviews : 0;
  if (Array.isArray(reviews)) return reviews.length;
  return 0;
}

const VehicleCard = ({ vehicle }: VehicleCardProps) => {
  const [imgBroken, setImgBroken] = useState(false);

  const detailsHref = `/rentcar/${String(vehicle.id)}`;
  const rawSrc =
    vehicle.image?.trim() ||
    vehicle.images?.find((img) => typeof img === 'string' && img.trim().length > 0)?.trim() ||
    '';
  const canRenderImage = Boolean(rawSrc) && !imgBroken;
  const reviewsCount = getReviewsCount(vehicle.reviews);
  const ratingValue = Number.isFinite(vehicle.rating) ? vehicle.rating : 0;

  return (
    <article className="bg-white rounded-xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-sm transition-shadow flex flex-col">
      <Link
        href={detailsHref}
        aria-label={`View details for ${vehicle.name}`}
        className="group relative aspect-16/10 w-full bg-slate-100 block overflow-hidden"
      >
        {canRenderImage ? (
          <Image
            src={rawSrc}
            alt={vehicle.name || 'Vehicle image'}
            fill
            sizes="(max-width: 640px) 100vw, 50vw"
            unoptimized
            onError={() => setImgBroken(true)}
            className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="h-full w-full flex flex-col items-center justify-center gap-1.5 text-slate-400">
            <Car className="w-8 h-8" />
            <span className="text-[11px] font-medium">No photo</span>
          </div>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link href={detailsHref} className="hover:text-blue-600 transition-colors min-w-0">
              <h2 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                {vehicle.name}
              </h2>
            </Link>
            <p className="text-sm font-bold text-slate-900 shrink-0 tabular-nums">
              ${vehicle.pricePerDay}
              <span className="font-normal text-slate-500">/day</span>
            </p>
          </div>
          <p className="text-xs text-slate-500 mt-0.5 truncate">
            {vehicle.modelType || vehicle.brand || '—'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {vehicle.transmission ?? 'Automatic'} &bull; {vehicle.fuelType ?? 'Petrol'} &bull;{' '}
            {vehicle.seats ?? 5} Seats
          </p>

          <div className="mt-2 flex items-center gap-1 text-xs">
            <span className="font-semibold text-amber-500">
              ★ {ratingValue.toFixed(1)}
            </span>
            <span className="text-slate-400">({reviewsCount} reviews)</span>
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
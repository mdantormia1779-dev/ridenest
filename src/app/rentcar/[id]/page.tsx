import Link from 'next/link';
import React, { Suspense } from 'react';
import VehicleDetailsClient from './VehicleDetailsClient';
import { getVehicleById, type Vehicle } from '@/app/data/vehicles';

interface PageProps {
  params: Promise<{ id: string }>;
}

interface RawVehicleDetails {
  id?: string | number;
  _id?: string | number;
  title?: string;
  name?: string;
  brand?: string;
  model?: string;
  modelType?: string;
  category?: string;
  pricePerDay?: number;
  dailyPrice?: number;
  rating?: number;
  ratingAvg?: number;
  location?: string;
  transmission?: string;
  fuelType?: string;
  seats?: number;
  seatingCapacity?: number;
  availableNow?: boolean;
  isAvailable?: boolean;
  isPublished?: boolean;
  approvalStatus?: string;
  status?: string;
  description?: string;
  engine?: string;
  fuelEconomy?: string;
  drive?: string;
  doors?: number;
  image?: string;
  images?: unknown[];
  gallery?: unknown[];
  features?: unknown[];
  reviews?: unknown[] | number;
  owner?: {
    name?: string;
    avatar?: string;
    rating?: number;
    trips?: number;
    verified?: boolean;
  };
}

interface VehicleApiResponse {
  vehicle?: RawVehicleDetails;
  data?: RawVehicleDetails | { vehicle?: RawVehicleDetails };
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:5000';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function hasVehicleIdentity(value: unknown): value is RawVehicleDetails {
  return (
    isRecord(value) &&
    ('id' in value || '_id' in value || 'title' in value || 'name' in value)
  );
}

function extractRawVehicle(json: VehicleApiResponse): RawVehicleDetails | null {
  if (hasVehicleIdentity(json.vehicle)) {
    return json.vehicle;
  }

  if (isRecord(json.data)) {
    if ('vehicle' in json.data && hasVehicleIdentity(json.data.vehicle)) {
      return json.data.vehicle;
    }
    if (hasVehicleIdentity(json.data)) {
      return json.data;
    }
  }

  if (hasVehicleIdentity(json)) {
    return json;
  }

  return null;
}

function sanitizeUrls(rawImages?: unknown[], fallback?: unknown): string[] {
  const list: string[] = [];
  if (Array.isArray(rawImages)) {
    for (const item of rawImages) {
      if (typeof item === 'string' && item.trim()) {
        list.push(item.trim());
      }
    }
  }
  if (
    typeof fallback === 'string' &&
    fallback.trim() &&
    !list.includes(fallback.trim())
  ) {
    list.unshift(fallback.trim());
  }
  return list;
}

function isApprovedItem(item: RawVehicleDetails): boolean {
  const status = String(item.approvalStatus ?? item.status ?? '').toUpperCase();
  const approvedOk = status ? status === 'APPROVED' : true;
  const publishedOk =
    typeof item.isPublished === 'boolean' ? item.isPublished : true;
  return approvedOk && publishedOk;
}

function toReviewsValue(raw: unknown): Vehicle['reviews'] {
  if (Array.isArray(raw)) {
    return raw as unknown as Vehicle['reviews'];
  }
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw as unknown as Vehicle['reviews'];
  }
  return [] as unknown as Vehicle['reviews'];
}

function mapToDetailsVehicle(item: RawVehicleDetails): Vehicle {
  const images = sanitizeUrls(item.images, item.image);
  const gallery = sanitizeUrls(item.gallery);
  const combinedGallery = gallery.length > 0 ? gallery : images;
  const categoryRaw = String(item.category || '').toLowerCase();
  const category =
    categoryRaw.includes('moto') || categoryRaw.includes('bike')
      ? 'motorcycles'
      : 'cars';

  return {
    id: String(item.id ?? item._id ?? ''),
    name: item.title || item.name || 'Untitled Vehicle',
    brand: item.brand || 'Other',
    modelType: item.model || item.modelType || '',
    category,
    pricePerDay: Number(item.dailyPrice ?? item.pricePerDay ?? 0),
    rating: Number(item.ratingAvg ?? item.rating ?? 0),
    location: item.location || 'Dhaka',
    transmission:
      String(item.transmission || '').toLowerCase() === 'manual'
        ? 'Manual'
        : 'Automatic',
    fuelType: String(item.fuelType || '').toLowerCase().includes('hybrid')
      ? 'Hybrid'
      : String(item.fuelType || '').toLowerCase().includes('electric')
      ? 'Electric'
      : 'Petrol',
    seats: Number(item.seats ?? item.seatingCapacity ?? 5) as Vehicle['seats'],
    availableNow:
      typeof item.availableNow === 'boolean'
        ? item.availableNow
        : typeof item.isAvailable === 'boolean'
        ? item.isAvailable
        : true,
    image: images[0] || '',
    gallery: combinedGallery,
    description: item.description || '',
    engine: item.engine || 'Standard Engine',
    fuelEconomy: item.fuelEconomy || 'N/A',
    drive: (item.drive as Vehicle['drive']) || 'FWD',
    doors: Number(item.doors ?? 4),
    features: Array.isArray(item.features)
      ? item.features.filter((f): f is string => typeof f === 'string')
      : [],
    reviews: toReviewsValue(item.reviews),
    owner: {
      name: item.owner?.name || 'Verified Host',
      avatar: item.owner?.avatar || '',
      rating: Number(item.owner?.rating ?? 5),
      trips: Number(item.owner?.trips ?? 0),
      verified: Boolean(item.owner?.verified ?? true),
    },
  } as unknown as Vehicle;
}

async function fetchVehicleFromApi(id: string): Promise<Vehicle | null> {
  const encodedId = encodeURIComponent(id);

  try {
    const res = await fetch(`${API_BASE}/api/vehicles/${encodedId}`, {
      method: 'GET',
      cache: 'no-store',
    });

    if (res.ok) {
      const json = (await res.json().catch(() => ({}))) as VehicleApiResponse;
      const raw = extractRawVehicle(json);

      if (raw && (raw.id ?? raw._id) && isApprovedItem(raw)) {
        return mapToDetailsVehicle(raw);
      }
    }
  } catch {
    // Fallback to list endpoint below
  }

  try {
    const listRes = await fetch(`${API_BASE}/api/vehicles`, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!listRes.ok) return null;

    const listJson = (await listRes.json().catch(() => ({}))) as {
      vehicles?: RawVehicleDetails[];
      data?: RawVehicleDetails[] | { vehicles?: RawVehicleDetails[] };
    };
    const items = Array.isArray(listJson.vehicles)
      ? listJson.vehicles
      : Array.isArray(listJson.data)
      ? listJson.data
      : isRecord(listJson.data) && Array.isArray(listJson.data.vehicles)
      ? listJson.data.vehicles
      : [];

    const matched = items.find(
      (item) =>
        String(item.id ?? item._id ?? '') === id && isApprovedItem(item)
    );
    return matched ? mapToDetailsVehicle(matched) : null;
  } catch {
    return null;
  }
}

async function VehicleDetailsContent({ params }: PageProps) {
  const { id } = await params;

  const apiVehicle = await fetchVehicleFromApi(id);
  const localVehicle = apiVehicle ?? getVehicleById(id);

  if (!localVehicle) {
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

  return <VehicleDetailsClient vehicle={localVehicle} />;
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
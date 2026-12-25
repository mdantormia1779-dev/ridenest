'use client';

import React, { useEffect, useMemo, useState } from 'react';
import VehicleCard from '../../Components/Shared/VehicleCard';
import type {
  FuelType,
  SeatingOption,
  Transmission,
  VehicleCategory,
} from '../data/vehicles';

type SortOption = 'top-rated' | 'price-low' | 'price-high';

export interface CatalogVehicle {
  id: string;
  name: string;
  brand: string;
  modelType: string;
  category: VehicleCategory;
  pricePerDay: number;
  rating: number;
  location: string;
  transmission: Transmission;
  fuelType: FuelType;
  seats: SeatingOption;
  availableNow: boolean;
  image?: string;
  images: string[];
}

interface RawVehicleItem {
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
  images?: unknown[];
  image?: unknown;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:5000';

const DEFAULT_BRANDS = ['Toyota', 'Honda', 'Yamaha', 'Suzuki', 'Ducati'];
const TRANSMISSIONS: Transmission[] = ['Automatic', 'Manual'];
const FUEL_TYPES: FuelType[] = ['Petrol', 'Hybrid', 'Electric'];
const SEATING_OPTIONS: SeatingOption[] = [2, 4, 5, 7];

const toggleItem = <T,>(list: T[], item: T): T[] =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

function normalizeCategory(raw?: string): VehicleCategory {
  const val = String(raw || '').toLowerCase();
  if (val.includes('moto') || val.includes('bike')) return 'motorcycles';
  return 'cars';
}

function normalizeTransmission(raw?: string): Transmission {
  return String(raw || '').toLowerCase() === 'manual' ? 'Manual' : 'Automatic';
}

function normalizeFuel(raw?: string): FuelType {
  const val = String(raw || '').toLowerCase();
  if (val.includes('hybrid')) return 'Hybrid';
  if (val.includes('electric') || val.includes('ev')) return 'Electric';
  return 'Petrol';
}

function normalizeSeats(raw?: number): SeatingOption {
  if (raw === 2) return 2;
  if (raw === 4) return 4;
  if (raw && raw >= 7) return 7;
  return 5;
}

function isApprovedVehicle(item: RawVehicleItem): boolean {
  const approval = String(item.approvalStatus ?? item.status ?? '').toUpperCase();
  const isApproved = approval === 'APPROVED';
  const publishedOk =
    typeof item.isPublished === 'boolean' ? item.isPublished : true;
  return isApproved && publishedOk;
}

function sanitizeImageUrls(item: RawVehicleItem): string[] {
  const list: string[] = [];

  if (Array.isArray(item.images)) {
    for (const img of item.images) {
      if (typeof img === 'string') {
        const trimmed = img.trim();
        if (trimmed) list.push(trimmed);
      }
    }
  }

  if (typeof item.image === 'string') {
    const trimmed = item.image.trim();
    if (trimmed && !list.includes(trimmed)) {
      list.unshift(trimmed);
    }
  }

  return list;
}

function mapApiVehicle(item: RawVehicleItem): CatalogVehicle {
  const images = sanitizeImageUrls(item);

  return {
    id: String(item.id ?? item._id ?? ''),
    name: item.title || item.name || 'Untitled Vehicle',
    brand: item.brand || 'Other',
    modelType: item.model || item.modelType || '',
    category: normalizeCategory(item.category),
    pricePerDay: Number(item.dailyPrice ?? item.pricePerDay ?? 0),
    rating: Number(item.ratingAvg ?? item.rating ?? 0),
    location: item.location || 'Dhaka',
    transmission: normalizeTransmission(item.transmission),
    fuelType: normalizeFuel(item.fuelType),
    seats: normalizeSeats(item.seats ?? item.seatingCapacity),
    availableNow:
      typeof item.availableNow === 'boolean'
        ? item.availableNow
        : typeof item.isAvailable === 'boolean'
        ? item.isAvailable
        : true,
    image: images[0],
    images,
  };
}

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<CatalogVehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('Dhaka, Bangladesh');
  const [dateRange, setDateRange] = useState('Dec 28 - Dec 31');
  const [activeCategory, setActiveCategory] = useState<'all' | VehicleCategory>('all');

  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(500);
  const [selectedTransmissions, setSelectedTransmissions] = useState<Transmission[]>([]);
  const [selectedFuels, setSelectedFuels] = useState<FuelType[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<SeatingOption[]>([]);
  const [availableNowOnly, setAvailableNowOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('top-rated');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function run() {
      try {
        const res = await fetch(`${API_BASE}/api/vehicles`, {
          method: 'GET',
          cache: 'no-store',
          signal: controller.signal,
        });

        const data = (await res.json().catch(() => ({}))) as {
          message?: string;
          vehicles?: RawVehicleItem[];
          data?: RawVehicleItem[] | { vehicles?: RawVehicleItem[] };
        };

        if (!res.ok) {
          throw new Error(data.message || 'Failed to load vehicles.');
        }

        const rawList: RawVehicleItem[] = Array.isArray(data.vehicles)
          ? data.vehicles
          : Array.isArray(data.data)
          ? data.data
          : Array.isArray(data.data?.vehicles)
          ? data.data.vehicles
          : [];

        const approved = rawList
          .filter(isApprovedVehicle)
          .map(mapApiVehicle)
          .filter((v) => Boolean(v.id));

        if (!active) return;

        const highestPrice = approved.reduce(
          (max, v) => Math.max(max, Number(v.pricePerDay || 0)),
          250
        );

        setVehicles(approved);
        setMaxPrice(Math.max(250, Math.ceil(highestPrice / 10) * 10));
        setError(null);
      } catch (err) {
        if (!active) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setVehicles([]);
        setError(
          err instanceof Error ? err.message : 'Unable to fetch approved vehicles.'
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void run();

    return () => {
      active = false;
      controller.abort();
    };
  }, [reloadTick]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    setReloadTick((prev) => prev + 1);
  };

  const brandOptions = useMemo(() => {
    const fromApi = vehicles
      .map((v) => v.brand)
      .filter((b): b is string => Boolean(b && b !== 'Other'));
    return Array.from(new Set([...DEFAULT_BRANDS, ...fromApi]));
  }, [vehicles]);

  const priceSliderMax = useMemo(() => {
    const highest = vehicles.reduce(
      (max, v) => Math.max(max, Number(v.pricePerDay || 0)),
      250
    );
    return Math.max(250, Math.ceil(highest / 10) * 10);
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = vehicles.filter((v) => {
      if (activeCategory !== 'all' && v.category !== activeCategory) return false;
      if (
        q &&
        !`${v.name} ${v.brand} ${v.modelType} ${v.location}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      if (selectedBrands.length > 0 && !selectedBrands.includes(v.brand)) return false;
      if (Number(v.pricePerDay ?? 0) > maxPrice) return false;
      if (
        selectedTransmissions.length > 0 &&
        !selectedTransmissions.includes(v.transmission)
      ) {
        return false;
      }
      if (selectedFuels.length > 0 && !selectedFuels.includes(v.fuelType)) return false;
      if (selectedSeats.length > 0 && !selectedSeats.includes(v.seats)) return false;
      if (availableNowOnly && !v.availableNow) return false;
      return true;
    });

    if (sortBy === 'price-low') {
      return [...list].sort((a, b) => a.pricePerDay - b.pricePerDay);
    }
    if (sortBy === 'price-high') {
      return [...list].sort((a, b) => b.pricePerDay - a.pricePerDay);
    }
    return [...list].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  }, [
    vehicles,
    searchQuery,
    activeCategory,
    selectedBrands,
    maxPrice,
    selectedTransmissions,
    selectedFuels,
    selectedSeats,
    availableNowOnly,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearchQuery('');
    setActiveCategory('all');
    setSelectedBrands([]);
    setMaxPrice(priceSliderMax);
    setSelectedTransmissions([]);
    setSelectedFuels([]);
    setSelectedSeats([]);
    setAvailableNowOnly(false);
    setSortBy('top-rated');
  };

  const FiltersSidebarContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-900">Filters</h2>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
        >
          Reset
        </button>
      </div>

      {/* Brand */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="text-xs font-semibold text-slate-800 mb-2.5">Brand</h3>
        <div className="space-y-2">
          {brandOptions.map((brand) => (
            <label
              key={brand}
              className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand)}
                onChange={() => setSelectedBrands((prev) => toggleItem(prev, brand))}
                className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>{brand}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Daily Price */}
      <div className="border-t border-slate-100 pt-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-semibold text-slate-800">Daily Price</h3>
          <span className="text-[11px] font-medium text-slate-500">
            Up to ${maxPrice}
          </span>
        </div>
        <input
          type="range"
          min={15}
          max={priceSliderMax}
          step={5}
          value={Math.min(maxPrice, priceSliderMax)}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-blue-600 cursor-pointer"
          aria-label="Maximum daily price"
        />
      </div>

      {/* Transmission */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="text-xs font-semibold text-slate-800 mb-2.5">
          Transmission
        </h3>
        <div className="space-y-2">
          {TRANSMISSIONS.map((mode) => (
            <label
              key={mode}
              className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedTransmissions.includes(mode)}
                onChange={() =>
                  setSelectedTransmissions((prev) => toggleItem(prev, mode))
                }
                className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>{mode}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Fuel Type */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="text-xs font-semibold text-slate-800 mb-2.5">Fuel Type</h3>
        <div className="space-y-2">
          {FUEL_TYPES.map((fuel) => (
            <label
              key={fuel}
              className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedFuels.includes(fuel)}
                onChange={() => setSelectedFuels((prev) => toggleItem(prev, fuel))}
                className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>{fuel}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Seating */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="text-xs font-semibold text-slate-800 mb-2.5">Seating</h3>
        <div className="space-y-2">
          {SEATING_OPTIONS.map((seat) => (
            <label
              key={seat}
              className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedSeats.includes(seat)}
                onChange={() => setSelectedSeats((prev) => toggleItem(prev, seat))}
                className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>
                {seat === 7 ? '7+ Seats' : seat === 2 ? '2' : `${seat} Seats`}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
        <div>
          <h3 className="text-xs font-semibold text-slate-800">Availability</h3>
          <p className="text-[11px] text-slate-500 mt-0.5">Available Now</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={availableNowOnly}
          onClick={() => setAvailableNowOnly((prev) => !prev)}
          className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
            availableNowOnly ? 'bg-blue-600' : 'bg-slate-200'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform mt-0.5 ${
              availableNowOnly ? 'translate-x-4.5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-slate-50/60">
      {/* Top Search & Category Strip */}
      <div className="bg-white border-b border-slate-200/80 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-52.5">
              <svg
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by vehicle name, brand..."
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="relative w-full sm:w-48">
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                aria-label="Location"
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="relative w-full sm:w-40">
              <input
                type="text"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                aria-label="Date range"
                className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center gap-1.5 ml-auto">
              <button
                type="button"
                onClick={() =>
                  setActiveCategory((prev) => (prev === 'cars' ? 'all' : 'cars'))
                }
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  activeCategory === 'cars'
                    ? 'border-blue-600 bg-blue-50 text-blue-600'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Cars
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveCategory((prev) =>
                    prev === 'motorcycles' ? 'all' : 'motorcycles'
                  )
                }
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  activeCategory === 'motorcycles'
                    ? 'border-blue-600 bg-blue-50 text-blue-600'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Motorcycles
              </button>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                className="lg:hidden px-3 py-2 rounded-lg text-xs font-semibold border border-slate-200 bg-white text-slate-700"
              >
                Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-xl border border-slate-200/80 p-4 sticky top-20">
            {FiltersSidebarContent}
          </aside>

          {mobileFiltersOpen && (
            <aside className="lg:hidden bg-white rounded-xl border border-slate-200/80 p-4">
              {FiltersSidebarContent}
            </aside>
          )}

          <section className="lg:col-span-9">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h1 className="text-base sm:text-lg font-bold text-slate-900">
                {loading
                  ? 'Loading approved vehicles...'
                  : `${filteredVehicles.length} Approved Vehicles Available in ${
                      location.split(',')[0] || 'Dhaka'
                    }`}
              </h1>

              <div className="flex items-center gap-2">
                <label htmlFor="sort-select" className="text-xs text-slate-500">
                  Sort by:
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="top-rated">Top Rated</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-72 rounded-xl bg-white border border-slate-200/80 animate-pulse"
                  />
                ))}
              </div>
            ) : error ? (
              <div className="bg-white rounded-xl border border-rose-200 p-10 text-center">
                <p className="text-sm font-semibold text-rose-700">{error}</p>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="mt-4 inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : filteredVehicles.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200/80 p-10 text-center">
                <p className="text-sm font-semibold text-slate-900">
                  No approved vehicles found
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Try clearing a few filters or check back once new listings are approved.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredVehicles.map((vehicle) => (
                  <VehicleCard key={vehicle.id} vehicle={vehicle} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
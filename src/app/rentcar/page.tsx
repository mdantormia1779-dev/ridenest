'use client';

import React, { useMemo, useState } from 'react';
import VehicleCard from '../../Components/Shared/VehicleCard';
import { FuelType, SeatingOption, Transmission, VehicleCategory, VEHICLES } from '../data/vehicles';

type SortOption = 'top-rated' | 'price-low' | 'price-high';

const BRANDS = ['Toyota', 'Honda', 'Yamaha', 'Suzuki', 'Ducati'];
const TRANSMISSIONS: Transmission[] = ['Automatic', 'Manual'];
const FUEL_TYPES: FuelType[] = ['Petrol', 'Hybrid', 'Electric'];
const SEATING_OPTIONS: SeatingOption[] = [2, 4, 5, 7];

const toggleItem = <T,>(list: T[], item: T): T[] =>
  list.includes(item) ? list.filter((x) => x !== item) : [...list, item];

export default function VehiclesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('San Francisco, CA');
  const [dateRange, setDateRange] = useState('Oct 12 - Oct 16');
  const [activeCategory, setActiveCategory] = useState<'all' | VehicleCategory>('all');

  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(250);
  const [selectedTransmissions, setSelectedTransmissions] = useState<Transmission[]>([]);
  const [selectedFuels, setSelectedFuels] = useState<FuelType[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<SeatingOption[]>([]);
  const [availableNowOnly, setAvailableNowOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('top-rated');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filteredVehicles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = VEHICLES.filter((v) => {
      if (activeCategory !== 'all' && v.category !== activeCategory) return false;
      if (q && !`${v.name} ${v.brand} ${v.modelType}`.toLowerCase().includes(q)) return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(v.brand)) return false;
      if (v.pricePerDay > maxPrice) return false;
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

    if (sortBy === 'price-low') return [...list].sort((a, b) => a.pricePerDay - b.pricePerDay);
    if (sortBy === 'price-high') return [...list].sort((a, b) => b.pricePerDay - a.pricePerDay);
    return [...list].sort((a, b) => b.rating - a.rating);
  }, [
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
    setMaxPrice(250);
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
          {BRANDS.map((brand) => (
            <label key={brand} className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer">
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
          <span className="text-[11px] font-medium text-slate-500">$15 - ${maxPrice}+</span>
        </div>
        <input
          type="range"
          min={30}
          max={250}
          step={5}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-blue-600 cursor-pointer"
          aria-label="Maximum daily price"
        />
      </div>

      {/* Transmission */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="text-xs font-semibold text-slate-800 mb-2.5">Transmission</h3>
        <div className="space-y-2">
          {TRANSMISSIONS.map((mode) => (
            <label key={mode} className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedTransmissions.includes(mode)}
                onChange={() => setSelectedTransmissions((prev) => toggleItem(prev, mode))}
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
            <label key={fuel} className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer">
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
            <label key={seat} className="flex items-center gap-2.5 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedSeats.includes(seat)}
                onChange={() => setSelectedSeats((prev) => toggleItem(prev, seat))}
                className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>{seat === 7 ? '7+ Seats' : seat === 2 ? '2' : `${seat} Seats`}</span>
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
                {filteredVehicles.length} Vehicles Available in{' '}
                {location.split(',')[0] || 'San Francisco'}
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

            {filteredVehicles.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200/80 p-10 text-center">
                <p className="text-sm font-semibold text-slate-900">
                  No matching vehicles found
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Try clearing a few filters or increasing the daily price limit.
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
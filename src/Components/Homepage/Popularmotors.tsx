import React from 'react';
import { VEHICLES } from '@/app/data/vehicles';
import VehicleCard from '../Shared/VehicleCard';

const Popularmotors = () => {
  const popularMotorcycles = VEHICLES.filter(
    (vehicle) => vehicle.category === 'motorcycles'
  );

  return (
    <section className="w-full pb-12 lg:pb-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-6 sm:mb-8">
          Popular Motorcycles
        </h2>

        {/* Responsive Card Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {popularMotorcycles.map((bike) => (
            <VehicleCard key={bike.id} vehicle={bike} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Popularmotors;
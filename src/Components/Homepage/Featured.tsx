import React from 'react';
import { VEHICLES } from '@/app/data/vehicles';
import VehicleCard from '../Shared/VehicleCard';

const Featured = () => {
  // শুধু cars ক্যাটাগরির প্রথম ৪টি গাড়ি দেখানো হচ্ছে
  const featuredCars = VEHICLES.filter((vehicle) => vehicle.category === 'cars').slice(0, 4);

  return (
    <section className="w-full pb-12 lg:pb-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-6 sm:mb-8">
          Featured Rental Cars
        </h2>

        {/* 4-Column Responsive Card Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featuredCars.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Featured;
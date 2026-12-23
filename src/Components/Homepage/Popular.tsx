import React from 'react';
import { VEHICLES } from '@/app/data/vehicles';
import VehicleCard from '../Shared/VehicleCard';

const Popular = () => {
  // Featured-এ প্রথম ৪টি কার দেখানো হয়েছে, তাই এখানে পরের জনপ্রিয় গাড়ি ও বাইক দেখানো হচ্ছে
  const popularVehicles = VEHICLES.slice(0, 6);

  return (
    <section className="w-full pb-12 lg:pb-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-6 sm:mb-8">
          Popular Vehicles
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {popularVehicles.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Popular;
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';
import LoginForm from '../../Components/auth/LoginForm';

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-lg">
        {/* Left Side: Branding Image Panel */}
        <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-10 text-white bg-[#09111f]">
          <Image
            src="https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=80"
            alt="RideNest premium rental car"
            fill
            sizes="50vw"
            className="object-cover opacity-40"
            priority
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#09111f] via-[#09111f]/50 to-transparent" />

          <div className="relative z-10">
            <Link href="/" className="text-2xl font-bold tracking-tight text-white">
              Ride<span className="text-blue-500">Nest</span>
            </Link>
          </div>

          <div className="relative z-10 space-y-3">
            <h2 className="text-3xl font-bold leading-tight">
              Your next ride is just a click away.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              Access verified cars and motorcycles, manage your bookings, and enjoy 24/7 roadside assistance across the city.
            </p>
            <div className="pt-3 flex items-center gap-6 text-xs text-slate-300">
              <div>
                <p className="text-lg font-bold text-white">20,000+</p>
                <p>Verified Vehicles</p>
              </div>
              <div className="h-8 w-px bg-white/20" />
              <div>
                <p className="text-lg font-bold text-white">4.9/5</p>
                <p>Rider Rating</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="mb-7">
            <Link
              href="/"
              className="inline-block lg:hidden text-xl font-bold tracking-tight text-slate-900 mb-4"
            >
              Ride<span className="text-blue-600">Nest</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Sign in to your RideNest account to manage bookings and rentals.
            </p>
          </div>

          <LoginForm />
        </div>
      </div>
    </main>
  );
}
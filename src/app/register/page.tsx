import RegisterForm from '@/Components/auth/RegisterForm';
import Image from 'next/image';
import Link from 'next/link';
import React from 'react';

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-white border border-slate-200/80 shadow-lg">
        {/* Left Side: Branding Image Panel */}
        <div className="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-10 text-white bg-[#09111f]">
          <Image
            src="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1200&q=80"
            alt="RideNest motorcycle and car rentals"
            fill
            sizes="42vw"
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
              Start your journey with RideNest.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Book verified cars and motorcycles in minutes, or list your own ride and earn extra income every month.
            </p>
            <ul className="pt-2 space-y-2 text-xs text-slate-200">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                Fully insured trips with 24/7 roadside help
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                Free cancellation up to 24 hours before pickup
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                Verified owners and transparent pricing
              </li>
            </ul>
          </div>
        </div>

        {/* Right Side: Register Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="mb-6">
            <Link
              href="/"
              className="inline-block lg:hidden text-xl font-bold tracking-tight text-slate-900 mb-4"
            >
              Ride<span className="text-blue-600">Nest</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-slate-500">
              Join thousands of riders and hosts across the platform.
            </p>
          </div>

          <RegisterForm />
        </div>
      </div>
    </main>
  );
}
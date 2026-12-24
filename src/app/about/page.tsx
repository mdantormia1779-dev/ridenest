"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Car,
  ShieldCheck,
  Clock,
  MapPin,
  Users,
  Star,
  CheckCircle2,
  ArrowRight,
  CreditCard,
  Headphones,
  Sparkles,
} from "lucide-react";

const STATS = [
  { label: "Verified Vehicles", value: "850+", icon: Car },
  { label: "Happy Customers", value: "12,400+", icon: Users },
  { label: "Cities Covered", value: "8+", icon: MapPin },
  { label: "Average Rating", value: "4.9/5", icon: Star },
];

const VALUES = [
  {
    title: "Verified Hosts & Fleet",
    description:
      "Every vehicle and owner goes through manual admin approval, document checks, and quality screening before appearing in search.",
    icon: ShieldCheck,
    badge: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
  },
  {
    title: "Transparent Pricing",
    description:
      "No hidden charges at pickup. Clear daily rates, refundable security deposits, and secure checkout powered by SSLCommerz.",
    icon: CreditCard,
    badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
  },
  {
    title: "Fast & Flexible Pickup",
    description:
      "Book airport transfers, weekend SUVs, or city EVs in minutes with real-time availability and instant confirmation.",
    icon: Clock,
    badge: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
  },
  {
    title: "24/7 Local Support",
    description:
      "Dedicated support team available across Dhaka, Chattogram, Sylhet, and Rajshahi whenever you need roadside or booking help.",
    icon: Headphones,
    badge: "bg-violet-50 text-violet-600 ring-1 ring-violet-200/70",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Search & Compare",
    description:
      "Filter by city, pickup dates, fuel type, seats, and daily rate to find the right ride for your trip.",
  },
  {
    step: "02",
    title: "Book Securely",
    description:
      "Confirm your dates and complete payment safely with transparent pricing and instant booking status.",
  },
  {
    step: "03",
    title: "Drive & Enjoy",
    description:
      "Meet your verified host at the pickup point, hit the road with confidence, and leave a review after your trip.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200/80">
                <Sparkles className="w-3.5 h-3.5" />
                About DriveShare
              </span>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
                Making peer-to-peer car rental{" "}
                <span className="text-blue-600">simple, safe,</span> and
                reliable.
              </h1>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                DriveShare connects trusted local vehicle owners with travelers
                who need flexible, affordable, and well-maintained cars—without
                the paperwork and friction of traditional rental counters.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/rentcar"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
                >
                  Browse Vehicles
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Contact Us
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 rounded-3xl overflow-hidden border border-slate-200 shadow-lg bg-slate-100">
                <Image
                  src="https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=1200&q=80"
                  alt="Modern electric vehicle available on DriveShare"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-linear-to-t from-slate-950/60 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-sm rounded-2xl p-4 border border-slate-200/80 shadow-md flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      Trusted Marketplace
                    </p>
                    <p className="text-sm font-bold text-slate-900">
                      100% Admin-Verified Listings
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Active
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map(({ label, value, icon: Icon }) => (
            <div
              key={label}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
                  {value}
                </p>
                <p className="text-xs font-medium text-slate-500 mt-0.5">
                  {label}
                </p>
              </div>
              <span className="p-2.5 rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100 shrink-0">
                <Icon className="w-5 h-5" />
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Mission & Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="relative h-64 sm:h-80 rounded-3xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
              <Image
                src="https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=1000&q=80"
                alt="Family SUV ready for a highway trip"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Our Mission
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Built for everyday travelers and local car owners.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              We started DriveShare with a simple idea: most cars sit parked
              for hours every day, while travelers struggle to find clean,
              dependable vehicles at fair prices. By combining smart booking
              tools, secure digital payments, and strict host verification, we
              turn idle cars into income for owners and better mobility for
              everyone.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-sm text-slate-700">
              {[
                "Instant online reservation",
                "Verified owner profiles",
                "Transparent commission & payouts",
                "Genuine customer trip reviews",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-white border-y border-slate-200/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Why DriveShare
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Everything you need for a worry-free trip
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VALUES.map(({ title, description, icon: Icon, badge }) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200/90 bg-slate-50/50 p-5 space-y-3 hover:bg-white hover:shadow-sm transition-all"
              >
                <span className={`inline-flex p-2.5 rounded-xl ${badge}`}>
                  <Icon className="w-5 h-5" />
                </span>
                <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
            How It Works
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            On the road in three simple steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {STEPS.map(({ step, title, description }) => (
            <div
              key={step}
              className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-3"
            >
              <span className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-bold text-white font-mono">
                {step}
              </span>
              <h3 className="text-base font-bold text-slate-900">{title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-lg">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Ready to book your next ride?
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Explore verified EVs, SUVs, and sedans across major cities—or list
              your own vehicle and start earning with DriveShare.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/vehicles"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
            >
              Find a Car
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 transition-colors"
            >
              Become a Host
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
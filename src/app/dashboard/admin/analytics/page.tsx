"use client";

import React, { useMemo, useState } from "react";
import {
  TrendingUp,
  DollarSign,
  CalendarRange,
  Percent,
  Download,
  MapPin,
  Car,
  ArrowUpRight,
} from "lucide-react";

type RangeKey = "7D" | "30D" | "90D" | "12M";

interface TrendPoint {
  label: string;
  revenue: number;
  bookings: number;
}

interface CategoryShare {
  name: string;
  share: number;
  revenue: number;
  color: string;
}

interface CityMetric {
  city: string;
  trips: number;
  utilization: number;
  revenue: number;
}

interface TopVehicle {
  id: string;
  name: string;
  city: string;
  trips: number;
  rating: number;
  revenue: number;
}

const SERIES_BY_RANGE: Record<
  RangeKey,
  {
    kpis: {
      grossRevenue: string;
      commission: string;
      bookings: string;
      utilization: string;
      deltas: [string, string, string, string];
    };
    trend: TrendPoint[];
    categories: CategoryShare[];
    cities: CityMetric[];
    topVehicles: TopVehicle[];
  }
> = {
  "7D": {
    kpis: {
      grossRevenue: "$18,420",
      commission: "$1,842",
      bookings: "112",
      utilization: "81%",
      deltas: ["+9.4%", "+9.4%", "+6.1%", "+2.8%"],
    },
    trend: [
      { label: "Fri", revenue: 2150, bookings: 13 },
      { label: "Sat", revenue: 3120, bookings: 19 },
      { label: "Sun", revenue: 3480, bookings: 21 },
      { label: "Mon", revenue: 2290, bookings: 14 },
      { label: "Tue", revenue: 2410, bookings: 15 },
      { label: "Wed", revenue: 2680, bookings: 16 },
      { label: "Thu", revenue: 2290, bookings: 14 },
    ],
    categories: [
      { name: "SUV", share: 42, revenue: 7736, color: "bg-blue-600" },
      { name: "EV", share: 27, revenue: 4973, color: "bg-emerald-500" },
      { name: "Sedan", share: 21, revenue: 3868, color: "bg-indigo-500" },
      { name: "Hatchback", share: 10, revenue: 1843, color: "bg-amber-500" },
    ],
    cities: [
      { city: "Dhaka", trips: 61, utilization: 86, revenue: 10120 },
      { city: "Chattogram", trips: 24, utilization: 77, revenue: 3980 },
      { city: "Sylhet", trips: 16, utilization: 74, revenue: 2640 },
      { city: "Rajshahi", trips: 11, utilization: 68, revenue: 1680 },
    ],
    topVehicles: [
      { id: "VEH-301", name: "Tesla Model 3 Long Range", city: "Dhaka", trips: 14, rating: 4.9, revenue: 3990 },
      { id: "VEH-303", name: "BMW X5 xDrive40i", city: "Chattogram", trips: 11, rating: 4.8, revenue: 3960 },
      { id: "VEH-302", name: "Toyota Corolla Cross Hybrid", city: "Dhaka", trips: 16, rating: 4.7, revenue: 3120 },
    ],
  },
  "30D": {
    kpis: {
      grossRevenue: "$74,890",
      commission: "$7,489",
      bookings: "468",
      utilization: "78%",
      deltas: ["+14.2%", "+14.2%", "+11.5%", "+4.1%"],
    },
    trend: [
      { label: "W1", revenue: 16200, bookings: 102 },
      { label: "W2", revenue: 18450, bookings: 114 },
      { label: "W3", revenue: 19640, bookings: 123 },
      { label: "W4", revenue: 20600, bookings: 129 },
    ],
    categories: [
      { name: "SUV", share: 40, revenue: 29956, color: "bg-blue-600" },
      { name: "EV", share: 29, revenue: 21718, color: "bg-emerald-500" },
      { name: "Sedan", share: 22, revenue: 16476, color: "bg-indigo-500" },
      { name: "Hatchback", share: 9, revenue: 6740, color: "bg-amber-500" },
    ],
    cities: [
      { city: "Dhaka", trips: 248, utilization: 84, revenue: 40210 },
      { city: "Chattogram", trips: 104, utilization: 76, revenue: 16840 },
      { city: "Sylhet", trips: 68, utilization: 72, revenue: 10490 },
      { city: "Rajshahi", trips: 48, utilization: 66, revenue: 7350 },
    ],
    topVehicles: [
      { id: "VEH-301", name: "Tesla Model 3 Long Range", city: "Dhaka", trips: 42, rating: 4.9, revenue: 11970 },
      { id: "VEH-303", name: "BMW X5 xDrive40i", city: "Chattogram", trips: 31, rating: 4.8, revenue: 11160 },
      { id: "VEH-302", name: "Toyota Corolla Cross Hybrid", city: "Dhaka", trips: 54, rating: 4.7, revenue: 10530 },
    ],
  },
  "90D": {
    kpis: {
      grossRevenue: "$214,300",
      commission: "$21,430",
      bookings: "1,340",
      utilization: "76%",
      deltas: ["+18.6%", "+18.6%", "+15.0%", "+5.3%"],
    },
    trend: [
      { label: "Oct", revenue: 63400, bookings: 398 },
      { label: "Nov", revenue: 71200, bookings: 444 },
      { label: "Dec", revenue: 79700, bookings: 498 },
    ],
    categories: [
      { name: "SUV", share: 39, revenue: 83577, color: "bg-blue-600" },
      { name: "EV", share: 30, revenue: 64290, color: "bg-emerald-500" },
      { name: "Sedan", share: 21, revenue: 45003, color: "bg-indigo-500" },
      { name: "Hatchback", share: 10, revenue: 21430, color: "bg-amber-500" },
    ],
    cities: [
      { city: "Dhaka", trips: 712, utilization: 82, revenue: 116400 },
      { city: "Chattogram", trips: 294, utilization: 75, revenue: 47800 },
      { city: "Sylhet", trips: 196, utilization: 71, revenue: 29500 },
      { city: "Rajshahi", trips: 138, utilization: 65, revenue: 20600 },
    ],
    topVehicles: [
      { id: "VEH-301", name: "Tesla Model 3 Long Range", city: "Dhaka", trips: 118, rating: 4.9, revenue: 33630 },
      { id: "VEH-303", name: "BMW X5 xDrive40i", city: "Chattogram", trips: 89, rating: 4.8, revenue: 32040 },
      { id: "VEH-302", name: "Toyota Corolla Cross Hybrid", city: "Dhaka", trips: 146, rating: 4.7, revenue: 28470 },
    ],
  },
  "12M": {
    kpis: {
      grossRevenue: "$786,500",
      commission: "$78,650",
      bookings: "4,920",
      utilization: "74%",
      deltas: ["+24.8%", "+24.8%", "+21.2%", "+6.4%"],
    },
    trend: [
      { label: "Jan", revenue: 44200, bookings: 280 },
      { label: "Mar", revenue: 52800, bookings: 330 },
      { label: "May", revenue: 61400, bookings: 390 },
      { label: "Jul", revenue: 68900, bookings: 430 },
      { label: "Sep", revenue: 73500, bookings: 460 },
      { label: "Nov", revenue: 79200, bookings: 495 },
    ],
    categories: [
      { name: "SUV", share: 38, revenue: 298870, color: "bg-blue-600" },
      { name: "EV", share: 28, revenue: 220220, color: "bg-emerald-500" },
      { name: "Sedan", share: 23, revenue: 180895, color: "bg-indigo-500" },
      { name: "Hatchback", share: 11, revenue: 86515, color: "bg-amber-500" },
    ],
    cities: [
      { city: "Dhaka", trips: 2610, utilization: 80, revenue: 428000 },
      { city: "Chattogram", trips: 1080, utilization: 73, revenue: 175200 },
      { city: "Sylhet", trips: 720, utilization: 69, revenue: 109400 },
      { city: "Rajshahi", trips: 510, utilization: 64, revenue: 73900 },
    ],
    topVehicles: [
      { id: "VEH-301", name: "Tesla Model 3 Long Range", city: "Dhaka", trips: 412, rating: 4.9, revenue: 117420 },
      { id: "VEH-303", name: "BMW X5 xDrive40i", city: "Chattogram", trips: 318, rating: 4.8, revenue: 114480 },
      { id: "VEH-302", name: "Toyota Corolla Cross Hybrid", city: "Dhaka", trips: 520, rating: 4.7, revenue: 101400 },
    ],
  },
};

export default function AdminAnalyticsPage() {
  const [range, setRange] = useState<RangeKey>("30D");
  const dataset = SERIES_BY_RANGE[range];

  const maxRevenue = useMemo(
    () => Math.max(...dataset.trend.map((t) => t.revenue), 1),
    [dataset.trend]
  );

  const areaPoints = useMemo(() => {
    const count = dataset.trend.length;
    if (count === 0) return { line: "", area: "", coords: [] as Array<{ x: number; y: number; item: TrendPoint }> };

    const coords = dataset.trend.map((item, idx) => {
      const x = count === 1 ? 50 : (idx / (count - 1)) * 100;
      const normalized = item.revenue / maxRevenue;
      const y = 86 - normalized * 70;
      return { x, y, item };
    });

    const line = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
    const area = `${line} L ${coords[coords.length - 1].x} 96 L ${coords[0].x} 96 Z`;
    return { line, area, coords };
  }, [dataset.trend, maxRevenue]);

  const handleExportCSV = () => {
    const headers = ["Period", "Revenue ($)", "Bookings"];
    const rows = dataset.trend.map((t) => [t.label, t.revenue, t.bookings]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `driveshare-analytics-${range.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const kpis = [
    {
      label: "Gross Revenue",
      value: dataset.kpis.grossRevenue,
      delta: dataset.kpis.deltas[0],
      icon: DollarSign,
      bar: "from-blue-500 to-indigo-600",
      badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
    },
    {
      label: "Platform Fee (10%)",
      value: dataset.kpis.commission,
      delta: dataset.kpis.deltas[1],
      icon: TrendingUp,
      bar: "from-emerald-400 to-emerald-600",
      badge: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
    },
    {
      label: "Total Bookings",
      value: dataset.kpis.bookings,
      delta: dataset.kpis.deltas[2],
      icon: CalendarRange,
      bar: "from-violet-500 to-purple-600",
      badge: "bg-violet-50 text-violet-600 ring-1 ring-violet-200/70",
    },
    {
      label: "Fleet Utilization",
      value: dataset.kpis.utilization,
      delta: dataset.kpis.deltas[3],
      icon: Percent,
      bar: "from-amber-400 to-orange-500",
      badge: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
    },
  ];

  return (
    <div className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            Analytics &amp; Insights
          </h1>
          <p className="text-xs text-slate-500">
            Track revenue velocity, category mix, utilization by city, and top fleet earners.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 gap-0.5">
            {(["7D", "30D", "90D", "12M"] as RangeKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setRange(key)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  range === key
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {key}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            Export CSV
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        {kpis.map(({ label, value, delta, icon: Icon, bar, badge }) => (
          <div
            key={label}
            className="relative overflow-hidden bg-white rounded-2xl border border-slate-200/90 px-4 py-3 shadow-2xs"
          >
            <span className={`absolute inset-x-0 top-0 h-0.5 bg-linear-to-r ${bar}`} />
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                  {label}
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <p className="text-lg font-bold tracking-tight text-slate-900 tabular-nums">
                    {value}
                  </p>
                  <span className="inline-flex items-center text-[11px] font-semibold text-emerald-600 tabular-nums">
                    <ArrowUpRight className="w-3 h-3" />
                    {delta}
                  </span>
                </div>
              </div>
              <span className={`p-2 rounded-xl shrink-0 ${badge}`}>
                <Icon className="w-4 h-4" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 flex-1 min-h-0">
        {/* Revenue Trend Chart */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 flex flex-col min-h-60">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Revenue Trend ({range})
              </h2>
              <p className="text-[11px] text-slate-500">
                Gross booking payouts across selected window
              </p>
            </div>
            <span className="text-[11px] font-mono font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg">
              Peak ${maxRevenue.toLocaleString()}
            </span>
          </div>

          <div className="relative flex-1 min-h-36">
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="w-full h-full overflow-visible"
            >
              <defs>
                <linearGradient id="revAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              <line x1="0" y1="25" x2="100" y2="25" stroke="#e2e8f0" strokeWidth="0.4" strokeDasharray="2 2" />
              <line x1="0" y1="55" x2="100" y2="55" stroke="#e2e8f0" strokeWidth="0.4" strokeDasharray="2 2" />
              <line x1="0" y1="86" x2="100" y2="86" stroke="#cbd5e1" strokeWidth="0.5" />
              {areaPoints.area && (
                <path d={areaPoints.area} fill="url(#revAreaGrad)" />
              )}
              {areaPoints.line && (
                <path
                  d={areaPoints.line}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {areaPoints.coords.map((c) => (
                <circle
                  key={c.item.label}
                  cx={c.x}
                  cy={c.y}
                  r="1.9"
                  fill="#ffffff"
                  stroke="#2563eb"
                  strokeWidth="1.2"
                />
              ))}
            </svg>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-7 gap-1 pt-2 border-t border-slate-100 text-center">
            {dataset.trend.map((t) => (
              <div key={t.label} className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-700">
                  {t.label}
                </p>
                <p className="text-[10px] text-slate-400 tabular-nums truncate">
                  ${(t.revenue / 1000).toFixed(1)}k • {t.bookings}b
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Category Mix & City Utilization */}
        <div className="lg:col-span-5 flex flex-col gap-3.5 min-h-0">
          {/* Category Mix */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Revenue by Category
              </h2>
              <Car className="w-4 h-4 text-slate-400" />
            </div>
            <div className="space-y-2">
              {dataset.categories.map((cat) => (
                <div key={cat.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      {cat.name}
                    </span>
                    <span className="text-slate-500 tabular-nums">
                      {cat.share}% • ${cat.revenue.toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${cat.color}`}
                      style={{ width: `${cat.share}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* City Performance */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-4 flex-1 min-h-0 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-bold text-slate-900">
                Utilization by City
              </h2>
              <MapPin className="w-4 h-4 text-slate-400" />
            </div>
            <div className="divide-y divide-slate-100 text-xs">
              {dataset.cities.map((c) => (
                <div
                  key={c.city}
                  className="py-1.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800">{c.city}</p>
                    <p className="text-[10px] text-slate-400 tabular-nums">
                      {c.trips} trips • {c.utilization}% util
                    </p>
                  </div>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    ${c.revenue.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top Vehicles Strip */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs px-4 py-3 shrink-0">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Top Performing Vehicles ({range})
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
          {dataset.topVehicles.map((v, index) => (
            <div
              key={v.id}
              className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-3 py-2 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="font-semibold text-slate-900 truncate">
                  #{index + 1} {v.name}
                </p>
                <p className="text-[11px] text-slate-500 tabular-nums">
                  {v.city} • {v.trips} trips • {v.rating}★
                </p>
              </div>
              <span className="font-bold text-blue-600 tabular-nums shrink-0">
                ${v.revenue.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
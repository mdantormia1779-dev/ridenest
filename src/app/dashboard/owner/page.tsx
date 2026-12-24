"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Car,
  CheckCircle2,
  KeyRound,
  Clock,
  DollarSign,
  Search,
  Calendar,
  ArrowUpRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Booking } from "@/Components/dashbaord/owner/types/owner";
import { initialBookings, initialVehicles } from "@/Components/dashbaord/owner/data/ownerMockData";

type RangeKey = "30d" | "90d" | "1y";

const REVENUE_DATA = [
  { month: "Jan", revenue: 5200, rentalDays: 40 },
  { month: "Feb", revenue: 4400, rentalDays: 52 },
  { month: "Mar", revenue: 6900, rentalDays: 48 },
  { month: "Apr", revenue: 5800, rentalDays: 70 },
  { month: "May", revenue: 4900, rentalDays: 56 },
  { month: "Jun", revenue: 6700, rentalDays: 82 },
  { month: "Jul", revenue: 8800, rentalDays: 95 },
  { month: "Aug", revenue: 9900, rentalDays: 80 },
  { month: "Sep", revenue: 11200, rentalDays: 92 },
  { month: "Oct", revenue: 14280, rentalDays: 115 },
];

const BOOKING_STATS = [
  { name: "Active", value: 45, color: "#2563EB" },
  { name: "Completed", value: 35, color: "#10B981" },
  { name: "Pending", value: 15, color: "#F59E0B" },
  { name: "Canceled", value: 5, color: "#94A3B8" },
];

const RANGE_MULT: Record<RangeKey, number> = { "30d": 1, "90d": 2.8, "1y": 11.4 };

export default function OwnerOverviewPage() {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<RangeKey>("30d");

  const decide = (id: string, status: "Approved" | "Rejected") =>
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));

  const stats = useMemo(() => {
    const paidSum = bookings
      .filter((b) => b.paymentStatus === "Paid")
      .reduce((acc, b) => acc + b.totalAmount, 12040.5);

    return {
      totalVehicles: initialVehicles.length + 15,
      availableVehicles: initialVehicles.filter((v) => v.status === "Available").length + 11,
      activeRentals: bookings.filter((b) => b.status === "Active").length + 4,
      pendingRequests: bookings.filter((b) => b.status === "Pending Approval").length,
      totalEarnings: paidSum * RANGE_MULT[dateRange],
    };
  }, [bookings, dateRange]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return bookings;
    return bookings.filter(
      (b) =>
        b.customerName.toLowerCase().includes(q) ||
        b.vehicleName.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q)
    );
  }, [bookings, searchQuery]);

  const cards = [
    {
      label: "Total Vehicles",
      value: String(stats.totalVehicles),
      sub: "+2 new this month",
      icon: Car,
      bar: "from-slate-500 to-slate-700",
      badge: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
    },
    {
      label: "Available",
      value: String(stats.availableVehicles),
      sub: "Ready to rent",
      icon: CheckCircle2,
      bar: "from-emerald-400 to-emerald-600",
      badge: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
    },
    {
      label: "Active Rentals",
      value: String(stats.activeRentals),
      sub: "92% utilization",
      icon: KeyRound,
      bar: "from-blue-500 to-indigo-600",
      badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
    },
    {
      label: "Pending",
      value: String(stats.pendingRequests),
      sub: "Needs review",
      icon: Clock,
      bar: "from-amber-400 to-orange-500",
      badge: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
    },
    {
      label: "Total Earnings",
      value: `$${stats.totalEarnings.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      sub: "+18.4% vs last period",
      icon: DollarSign,
      bar: "from-teal-500 to-emerald-600",
      badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Owner Overview</h1>
          <p className="text-sm text-slate-500">Fleet performance, bookings &amp; earnings at a glance.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search bookings..."
              className="pl-9 pr-3.5 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-56"
            />
          </div>
          <label className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm text-slate-700">
            <Calendar className="w-4 h-4 text-slate-400" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as RangeKey)}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="1y">Last 12 Months</option>
            </select>
          </label>
        </div>
      </div>

      {/* Redesigned Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map(({ label, value, sub, icon: Icon, bar, badge }) => (
          <div
            key={label}
            className="group relative overflow-hidden bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all"
          >
            <span className={`absolute inset-x-0 top-0 h-1 bg-linear-to-r ${bar}`} />
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                  {label}
                </p>
                <p className="mt-1 text-base font-bold tracking-tight text-slate-900 truncate">
                  {value}
                </p>
              </div>
              <div className={`shrink-0 p-2.5 rounded-xl ${badge}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <p className="mt-3 text-xs font-medium text-slate-500">{sub}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-slate-900">Monthly Revenue &amp; Days</h2>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <i className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Revenue
              </span>
              <span className="flex items-center gap-1.5">
                <i className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" /> Days
              </span>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={REVENUE_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#10B981" radius={[6, 6, 0, 0]} barSize={26} />
                <Line type="monotone" dataKey="rentalDays" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col">
          <h2 className="text-base font-semibold text-slate-900 mb-3">Booking Statistics</h2>
          <div className="h-52 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={BOOKING_STATS} dataKey="value" innerRadius={56} outerRadius={80} paddingAngle={3}>
                  {BOOKING_STATS.map((s) => (
                    <Cell key={s.name} fill={s.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-center pointer-events-none">
              <p className="text-2xl font-bold text-slate-900">142</p>
              <p className="text-xs text-slate-500">Total</p>
            </div>
          </div>
          <div className="mt-3 space-y-2">
            {BOOKING_STATS.map((s) => (
              <div key={s.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-600">
                  <i className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: s.color }} />
                  {s.name}
                </span>
                <span className="font-semibold text-slate-900">{s.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Booking Requests */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Recent Booking Requests</h2>
          <Link
            href="/owner/bookings/requests"
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50"
          >
            All ({stats.pendingRequests}) <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">Vehicle</th>
                <th className="px-6 py-3">Dates</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredBookings.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5">
                    <Link href={`/owner/bookings/${b.id}`} className="font-medium text-slate-900 hover:text-blue-600">
                      {b.customerName}
                    </Link>
                    <p className="text-xs text-slate-400">{b.customerPhone}</p>
                  </td>
                  <td className="px-6 py-3.5 text-slate-700">{b.vehicleName}</td>
                  <td className="px-6 py-3.5 text-slate-600 whitespace-nowrap">
                    {b.startDate} → {b.endDate}
                  </td>
                  <td className="px-6 py-3.5 font-semibold text-slate-900">${b.totalAmount.toFixed(2)}</td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        b.status === "Rejected"
                          ? "bg-red-50 text-red-700"
                          : b.status === "Pending Approval"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right space-x-2 whitespace-nowrap">
                    {b.status === "Pending Approval" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => decide(b.id, "Approved")}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500 text-white hover:bg-emerald-600"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => decide(b.id, "Rejected")}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-100"
                        >
                          Reject
                        </button>
                      </>
                    ) : (
                      <Link
                        href={`/owner/bookings/${b.id}`}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 text-slate-700 hover:bg-slate-100 inline-block"
                      >
                        Details
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    No matching bookings found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
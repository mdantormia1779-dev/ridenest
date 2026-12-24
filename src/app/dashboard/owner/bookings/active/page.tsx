"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  KeyRound,
  CheckCircle2,
  MapPin,
  Calendar,
  Phone,
  Mail,
  DollarSign,
  Eye,
} from "lucide-react";
import { initialBookings } from "@/Components/dashbaord/owner/data/ownerMockData";
import { Booking } from "@/Components/dashbaord/owner/types/owner";

const BASE = "/dashboard/owner";

export default function ActiveRentalsPage() {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [search, setSearch] = useState("");

  const activeRentals = useMemo(
    () => bookings.filter((b) => b.status === "Active"),
    [bookings]
  );

  const filteredRentals = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return activeRentals;
    return activeRentals.filter(
      (b) =>
        b.id.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.vehicleName.toLowerCase().includes(q) ||
        b.pickupLocation.toLowerCase().includes(q)
    );
  }, [activeRentals, search]);

  const totalActiveRevenue = useMemo(
    () => activeRentals.reduce((sum, b) => sum + b.totalAmount, 0),
    [activeRentals]
  );

  const handleMarkCompleted = (id: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: "Completed" } : b))
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Active Rentals
          </h1>
          <p className="text-sm text-slate-500">
            Monitor ongoing trips, customer contact details, and mark rentals as completed.
          </p>
        </div>

        <Link
          href={`${BASE}/bookings/history`}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          View Rental History
        </Link>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Active Trips</p>
            <p className="text-xl font-bold text-blue-600 mt-1">
              {activeRentals.length}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
            <KeyRound className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Active Revenue</p>
            <p className="text-xl font-bold text-emerald-600 mt-1">
              ${totalActiveRevenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Paid Bookings</p>
            <p className="text-xl font-bold text-slate-900 mt-1">
              {activeRentals.filter((b) => b.paymentStatus === "Paid").length} /{" "}
              {activeRentals.length}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-100 text-slate-700">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by booking ID, customer, vehicle, or location..."
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Active Rentals List */}
      {filteredRentals.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
          <div className="mx-auto w-11 h-11 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-slate-800">
            No active rentals right now
          </p>
          <p className="text-xs text-slate-500">
            Approved bookings that have started will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredRentals.map((rental) => (
            <div
              key={rental.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500">
                        {rental.id}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 ring-1 ring-blue-200/70">
                        Active
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          rental.paymentStatus === "Paid"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {rental.paymentStatus}
                      </span>
                    </div>
                    <h2 className="text-base font-semibold text-slate-900 mt-1.5">
                      {rental.vehicleName}
                    </h2>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-lg font-bold text-slate-900">
                      ${rental.totalAmount.toFixed(2)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {rental.durationDays} days
                    </p>
                  </div>
                </div>

                {/* Dates & Location */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-slate-100 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      {rental.startDate} → {rental.endDate}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{rental.pickupLocation}</span>
                  </div>
                </div>

                {/* Customer Info */}
                <div className="bg-slate-50 rounded-xl p-3 space-y-1.5 text-xs">
                  <p className="font-semibold text-slate-800">
                    {rental.customerName}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {rental.customerPhone}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      {rental.customerEmail}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <Link
                  href={`${BASE}/bookings/${rental.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Booking Details
                </Link>

                <button
                  type="button"
                  onClick={() => handleMarkCompleted(rental.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-xs font-medium text-white hover:bg-emerald-700 transition-colors"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Mark Rental as Completed
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
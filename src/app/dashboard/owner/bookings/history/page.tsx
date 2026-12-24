"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  History,
  CheckCircle2,
  XCircle,
  DollarSign,
  Download,
  Eye,
} from "lucide-react";
import { initialBookings } from "@/Components/dashbaord/owner/data/ownerMockData";
import { Booking, BookingStatus } from "@/Components/dashbaord/owner/types/owner";

const BASE = "/dashboard/owner";
type HistoryFilter = "ALL" | "Completed" | "Rejected";

const STATUS_STYLE: Partial<Record<BookingStatus, string>> = {
  Completed: "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-600/20",
  Rejected: "bg-rose-500/10 text-rose-700 ring-1 ring-rose-600/20",
};

const PAYMENT_STYLE: Record<Booking["paymentStatus"], string> = {
  Paid: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  Pending: "bg-amber-50 text-amber-700 border-amber-200/80",
  Refunded: "bg-slate-100 text-slate-600 border-slate-200",
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function RentalHistoryPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<HistoryFilter>("ALL");

  const historyBookings = useMemo(
    () =>
      initialBookings.filter(
        (b) => b.status === "Completed" || b.status === "Rejected"
      ),
    []
  );

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return historyBookings.filter((b) => {
      const okStatus = statusFilter === "ALL" || b.status === statusFilter;
      const okQuery =
        !q ||
        b.id.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.vehicleName.toLowerCase().includes(q) ||
        b.pickupLocation.toLowerCase().includes(q);
      return okStatus && okQuery;
    });
  }, [historyBookings, search, statusFilter]);

  const stats = useMemo(() => {
    const completed = historyBookings.filter((b) => b.status === "Completed");
    const rejected = historyBookings.filter((b) => b.status === "Rejected");
    const earned = completed
      .filter((b) => b.paymentStatus === "Paid")
      .reduce((sum, b) => sum + b.totalAmount, 0);

    return {
      total: historyBookings.length,
      completed: completed.length,
      rejected: rejected.length,
      earned,
    };
  }, [historyBookings]);

  const handleExportCSV = () => {
    const headers = [
      "ID",
      "Customer",
      "Vehicle",
      "Start",
      "End",
      "Days",
      "Amount",
      "Payment",
      "Status",
    ];
    const rows = filteredBookings.map((b: Booking) => [
      b.id,
      `"${b.customerName}"`,
      `"${b.vehicleName}"`,
      b.startDate,
      b.endDate,
      b.durationDays,
      b.totalAmount.toFixed(2),
      b.paymentStatus,
      b.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rental-history.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const summary = [
    {
      label: "Total Records",
      value: stats.total,
      icon: History,
      bar: "from-slate-500 to-slate-700",
      badge: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
    },
    {
      label: "Completed",
      value: stats.completed,
      icon: CheckCircle2,
      bar: "from-emerald-400 to-emerald-600",
      badge: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
    },
    {
      label: "Rejected",
      value: stats.rejected,
      icon: XCircle,
      bar: "from-rose-400 to-rose-600",
      badge: "bg-rose-50 text-rose-600 ring-1 ring-rose-200/70",
    },
    {
      label: "Earned Revenue",
      value: `$${stats.earned.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      icon: DollarSign,
      bar: "from-blue-500 to-indigo-600",
      badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
    },
  ];

  const filterTabs: { key: HistoryFilter; label: string }[] = [
    { key: "ALL", label: "All" },
    { key: "Completed", label: "Completed" },
    { key: "Rejected", label: "Rejected" },
  ];

  return (
    <div className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-slate-900 truncate">
              Rental History
            </h1>
            <span className="hidden sm:inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
              {filteredBookings.length} shown
            </span>
          </div>
          <p className="text-xs text-slate-500 truncate">
            Completed trips, rejected requests, and settled payouts.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          disabled={filteredBookings.length === 0}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 hover:border-slate-300 disabled:opacity-50 transition-all"
        >
          <Download className="w-3.5 h-3.5 text-slate-500" />
          Export CSV
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        {summary.map(({ label, value, icon: Icon, bar, badge }) => (
          <div
            key={label}
            className="relative overflow-hidden bg-white rounded-2xl border border-slate-200/90 px-4 py-3 shadow-2xs hover:shadow-sm transition-shadow"
          >
            <span className={`absolute inset-x-0 top-0 h-0.5 bg-linear-to-r ${bar}`} />
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                  {label}
                </p>
                <p className="mt-1 text-lg font-bold tracking-tight text-slate-900 tabular-nums truncate">
                  {value}
                </p>
              </div>
              <span className={`p-2 rounded-xl shrink-0 ${badge}`}>
                <Icon className="w-4 h-4" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar: Search + Segmented Pills */}
      <div className="bg-white/95 backdrop-blur-xs p-2.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="relative flex-1 min-w-50 max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, customer, vehicle, location..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50/70 border border-slate-200/80 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
          />
        </div>

        <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 gap-0.5">
          {filterTabs.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  active
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="overflow-auto flex-1">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50/90 text-[11px] font-semibold uppercase tracking-wider text-slate-500 sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">Booking</th>
                <th className="px-4 py-2.5">Customer</th>
                <th className="px-4 py-2.5">Vehicle</th>
                <th className="px-4 py-2.5 hidden md:table-cell">Period</th>
                <th className="px-4 py-2.5 text-right">Amount</th>
                <th className="px-4 py-2.5 hidden sm:table-cell">Payment</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBookings.map((b) => (
                <tr
                  key={b.id}
                  className="group hover:bg-blue-50/35 transition-colors"
                >
                  <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-slate-700 whitespace-nowrap">
                    {b.id}
                  </td>
                  <td className="px-4 py-2.5 max-w-45">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        {getInitials(b.customerName)}
                      </span>
                      <span className="font-medium text-slate-900 truncate">
                        {b.customerName}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-slate-700 font-medium max-w-52.5 truncate">
                    {b.vehicleName}
                  </td>
                  <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap hidden md:table-cell tabular-nums">
                    {b.startDate} → {b.endDate}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                    ${b.totalAmount.toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap hidden sm:table-cell">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-medium ${
                        PAYMENT_STYLE[b.paymentStatus]
                      }`}
                    >
                      {b.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        STATUS_STYLE[b.status] ?? "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                    <Link
                      href={`${BASE}/bookings/${b.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600 transition-colors"
                    >
                      <Eye className="w-3 h-3" />
                      Details
                    </Link>
                  </td>
                </tr>
              ))}

              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-slate-500">
                    No matching rental history found.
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
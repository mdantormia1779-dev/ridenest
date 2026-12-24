"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Search,
  CalendarRange,
  KeyRound,
  CheckCircle2,
  DollarSign,
  Download,
  Eye,
  Trash2,
  X,
  AlertTriangle,
  MapPin,
  Calendar,
  CreditCard,
  User,
  Car,
} from "lucide-react";

type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Active"
  | "Completed"
  | "Cancelled";
type StatusFilter = "ALL" | BookingStatus;

interface BookingRecord {
  id: string;
  customerName: string;
  customerEmail: string;
  vehicleName: string;
  vehicleImage: string;
  ownerName: string;
  pickupLocation: string;
  pickupDate: string;
  returnDate: string;
  days: number;
  dailyPrice: number;
  additionalFees: number;
  securityDeposit: number;
  totalAmount: number;
  paymentMethod: "SSLCommerz Sandbox" | "Card" | "Mobile Banking";
  paymentStatus: "Paid" | "Pending" | "Refunded";
  status: BookingStatus;
}

const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    id: "BKG-501",
    customerName: "Nadia Islam",
    customerEmail: "nadia.islam@mail.com",
    vehicleName: "Tesla Model 3 Long Range",
    vehicleImage:
      "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=600&q=80",
    ownerName: "Alex Mercer",
    pickupLocation: "Dhaka Airport Terminal 2",
    pickupDate: "2026-12-24",
    returnDate: "2026-12-27",
    days: 3,
    dailyPrice: 95,
    additionalFees: 36,
    securityDeposit: 150,
    totalAmount: 471,
    paymentMethod: "SSLCommerz Sandbox",
    paymentStatus: "Paid",
    status: "Active",
  },
  {
    id: "BKG-502",
    customerName: "Rafiq Ahmed",
    customerEmail: "rafiq.ahmed@mail.com",
    vehicleName: "Toyota Corolla Cross Hybrid",
    vehicleImage:
      "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=600&q=80",
    ownerName: "Mahmudul Hasan",
    pickupLocation: "Banani, Dhaka",
    pickupDate: "2026-12-26",
    returnDate: "2026-12-29",
    days: 3,
    dailyPrice: 65,
    additionalFees: 24,
    securityDeposit: 150,
    totalAmount: 369,
    paymentMethod: "Card",
    paymentStatus: "Paid",
    status: "Confirmed",
  },
  {
    id: "BKG-503",
    customerName: "Sadia Karim",
    customerEmail: "sadia.karim@mail.com",
    vehicleName: "BMW X5 xDrive40i",
    vehicleImage:
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=600&q=80",
    ownerName: "Nusrat Jahan",
    pickupLocation: "GEC Circle, Chattogram",
    pickupDate: "2026-12-28",
    returnDate: "2026-12-30",
    days: 2,
    dailyPrice: 120,
    additionalFees: 24,
    securityDeposit: 200,
    totalAmount: 464,
    paymentMethod: "SSLCommerz Sandbox",
    paymentStatus: "Pending",
    status: "Pending",
  },
  {
    id: "BKG-504",
    customerName: "Imran Chowdhury",
    customerEmail: "imran.c@mail.com",
    vehicleName: "Honda Civic RS Turbo",
    vehicleImage:
      "https://images.unsplash.com/photo-1590362891991-f776e747a588?w=600&q=80",
    ownerName: "Farhan Kabir",
    pickupLocation: "Zindabazar, Sylhet",
    pickupDate: "2026-12-10",
    returnDate: "2026-12-13",
    days: 3,
    dailyPrice: 55,
    additionalFees: 0,
    securityDeposit: 100,
    totalAmount: 265,
    paymentMethod: "Mobile Banking",
    paymentStatus: "Paid",
    status: "Completed",
  },
  {
    id: "BKG-505",
    customerName: "Tariq Hasan",
    customerEmail: "tariq.hasan@mail.com",
    vehicleName: "Hyundai Tucson 2024",
    vehicleImage:
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600&q=80",
    ownerName: "Kamrul Islam",
    pickupLocation: "Shaheb Bazar, Rajshahi",
    pickupDate: "2026-12-15",
    returnDate: "2026-12-17",
    days: 2,
    dailyPrice: 70,
    additionalFees: 16,
    securityDeposit: 100,
    totalAmount: 256,
    paymentMethod: "SSLCommerz Sandbox",
    paymentStatus: "Refunded",
    status: "Cancelled",
  },
];

const STATUS_STYLE: Record<BookingStatus, string> = {
  Active: "bg-blue-500/10 text-blue-700 ring-1 ring-blue-600/20",
  Confirmed: "bg-indigo-500/10 text-indigo-700 ring-1 ring-indigo-600/20",
  Pending: "bg-amber-500/10 text-amber-700 ring-1 ring-amber-600/20",
  Completed: "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-600/20",
  Cancelled: "bg-rose-500/10 text-rose-700 ring-1 ring-rose-600/20",
};

const PAYMENT_STYLE: Record<BookingRecord["paymentStatus"], string> = {
  Paid: "bg-emerald-50 text-emerald-700",
  Pending: "bg-amber-50 text-amber-700",
  Refunded: "bg-slate-100 text-slate-600",
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingRecord[]>(INITIAL_BOOKINGS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selected, setSelected] = useState<BookingRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BookingRecord | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDeleteTarget(null);
        setSelected(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      const okStatus = statusFilter === "ALL" || b.status === statusFilter;
      const okQuery =
        !q ||
        b.id.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.vehicleName.toLowerCase().includes(q) ||
        b.ownerName.toLowerCase().includes(q) ||
        b.pickupLocation.toLowerCase().includes(q);
      return okStatus && okQuery;
    });
  }, [bookings, search, statusFilter]);

  const stats = useMemo(() => {
    const total = bookings.length;
    const active = bookings.filter((b) => b.status === "Active").length;
    const completed = bookings.filter((b) => b.status === "Completed").length;
    const revenue = bookings
      .filter((b) => b.paymentStatus === "Paid")
      .reduce((sum, b) => sum + b.totalAmount, 0);
    return { total, active, completed, revenue };
  }, [bookings]);

  const updateStatus = (id: string, status: BookingStatus) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b))
    );
    if (selected?.id === id) {
      setSelected((prev) => (prev ? { ...prev, status } : null));
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    setBookings((prev) => prev.filter((b) => b.id !== targetId));
    if (selected?.id === targetId) {
      setSelected(null);
    }
    setDeleteTarget(null);
  };

  const handleExportCSV = () => {
    const headers = [
      "Booking ID",
      "Customer",
      "Vehicle",
      "Owner",
      "Pickup Date",
      "Return Date",
      "Days",
      "Total ($)",
      "Payment Method",
      "Payment Status",
      "Status",
    ];
    const rows = filteredBookings.map((b) => [
      b.id,
      `"${b.customerName}"`,
      `"${b.vehicleName}"`,
      `"${b.ownerName}"`,
      b.pickupDate,
      b.returnDate,
      b.days,
      b.totalAmount.toFixed(2),
      `"${b.paymentMethod}"`,
      b.paymentStatus,
      b.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "driveshare-bookings.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const summary = [
    {
      label: "Total Bookings",
      value: String(stats.total),
      icon: CalendarRange,
      bar: "from-blue-500 to-indigo-600",
      badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
    },
    {
      label: "Active Rentals",
      value: String(stats.active),
      icon: KeyRound,
      bar: "from-amber-400 to-orange-500",
      badge: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
    },
    {
      label: "Completed Trips",
      value: String(stats.completed),
      icon: CheckCircle2,
      bar: "from-emerald-400 to-emerald-600",
      badge: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
    },
    {
      label: "Booking Volume",
      value: `$${stats.revenue.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      icon: DollarSign,
      bar: "from-violet-500 to-purple-600",
      badge: "bg-violet-50 text-violet-600 ring-1 ring-violet-200/70",
    },
  ];

  const tabs: StatusFilter[] = [
    "ALL",
    "Pending",
    "Confirmed",
    "Active",
    "Completed",
    "Cancelled",
  ];

  return (
    <div className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              Booking Management
            </h1>
            <span className="hidden sm:inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
              {filteredBookings.length} shown
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Monitor active rentals, update booking statuses, and inspect payment records.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          disabled={filteredBookings.length === 0}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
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
            className="relative overflow-hidden bg-white rounded-2xl border border-slate-200/90 px-4 py-3 shadow-2xs"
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

      {/* Toolbar */}
      <div className="bg-white p-2.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="relative flex-1 min-w-50 max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking ID, customer, car, city..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50/70 border border-slate-200/80 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
        </div>

        <div className="inline-flex flex-wrap items-center rounded-xl bg-slate-100 p-1 gap-0.5">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === tab
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab === "ALL" ? "All" : tab}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="overflow-auto flex-1">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50/90 text-[11px] font-semibold uppercase tracking-wider text-slate-500 sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">Booking &amp; Vehicle</th>
                <th className="px-4 py-2.5 hidden md:table-cell">Customer</th>
                <th className="px-4 py-2.5 hidden lg:table-cell">Dates</th>
                <th className="px-4 py-2.5 text-right">Total</th>
                <th className="px-4 py-2.5 hidden sm:table-cell">Payment</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBookings.map((b) => (
                <tr key={b.id} className="hover:bg-blue-50/35 transition-colors">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-12 h-9 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                        <Image
                          src={b.vehicleImage}
                          alt={b.vehicleName}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">
                          {b.vehicleName}
                        </p>
                        <p className="text-[11px] text-slate-400 font-mono truncate">
                          {b.id} • {b.days}d
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 hidden md:table-cell">
                    <p className="font-medium text-slate-800 truncate">
                      {b.customerName}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {b.customerEmail}
                    </p>
                  </td>
                  <td className="px-4 py-2.5 hidden lg:table-cell whitespace-nowrap text-slate-600 tabular-nums">
                    <p>{b.pickupDate}</p>
                    <p className="text-[11px] text-slate-400">to {b.returnDate}</p>
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    ${b.totalAmount.toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 hidden sm:table-cell whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${
                        PAYMENT_STYLE[b.paymentStatus]
                      }`}
                    >
                      {b.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <select
                      value={b.status}
                      onChange={(e) =>
                        updateStatus(b.id, e.target.value as BookingStatus)
                      }
                      aria-label={`Change status for ${b.id}`}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold outline-none cursor-pointer ${
                        STATUS_STYLE[b.status]
                      }`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Active">Active</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelected(b)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(b)}
                        title="Delete booking"
                        aria-label={`Delete ${b.id}`}
                        className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredBookings.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    No bookings match your search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Details Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-2xs flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 w-full max-w-md overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-40 bg-slate-100">
              <Image
                src={selected.vehicleImage}
                alt={selected.vehicleName}
                fill
                sizes="(max-width: 768px) 100vw, 448px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-slate-950/60 text-white hover:bg-slate-950/80"
              >
                <X className="w-4 h-4" />
              </button>
              <span
                className={`absolute bottom-3 left-3 z-10 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/95 shadow-xs ${
                  STATUS_STYLE[selected.status]
                }`}
              >
                {selected.status}
              </span>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <p className="text-[11px] font-mono text-slate-400">
                  {selected.id}
                </p>
                <h2 className="text-base font-bold text-slate-900">
                  {selected.vehicleName}
                </h2>
              </div>

              <div className="space-y-2 text-xs text-slate-600">
                <p className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  Customer: <span className="font-medium text-slate-800">{selected.customerName}</span> ({selected.customerEmail})
                </p>
                <p className="flex items-center gap-2">
                  <Car className="w-3.5 h-3.5 text-slate-400" />
                  Owner: <span className="font-medium text-slate-800">{selected.ownerName}</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {selected.pickupLocation}
                </p>
                <p className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {selected.pickupDate} → {selected.returnDate} ({selected.days} days)
                </p>
                <p className="flex items-center gap-2">
                  <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                  {selected.paymentMethod} • {selected.paymentStatus}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3 text-xs space-y-1.5 tabular-nums">
                <div className="flex justify-between">
                  <span className="text-slate-500">
                    ${selected.dailyPrice} × {selected.days} days
                  </span>
                  <span className="font-medium">
                    ${(selected.dailyPrice * selected.days).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Additional Fees</span>
                  <span className="font-medium">
                    ${selected.additionalFees.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Security Deposit</span>
                  <span className="font-medium">
                    ${selected.securityDeposit.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-1.5 font-bold text-slate-900">
                  <span>Total Amount</span>
                  <span>${selected.totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(selected)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-60 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="relative overflow-hidden bg-white rounded-2xl border border-rose-200/80 w-full max-w-md shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="block h-1 w-full bg-linear-to-r from-rose-500 via-red-500 to-amber-500" />

            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200/80 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Delete Booking Record
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      This action cannot be undone.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  aria-label="Cancel delete"
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 flex items-center gap-3">
                <div className="relative w-14 h-11 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                  <Image
                    src={deleteTarget.vehicleImage}
                    alt={deleteTarget.vehicleName}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {deleteTarget.vehicleName}
                    </p>
                    <span className="text-[10px] font-mono font-semibold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                      {deleteTarget.id}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {deleteTarget.customerName} • ${deleteTarget.totalAmount.toFixed(2)}
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Removing this booking will permanently erase the reservation record from{" "}
                <span className="font-semibold text-slate-800">DriveShare</span>.
              </p>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-xs font-semibold text-white shadow-xs hover:bg-rose-700 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
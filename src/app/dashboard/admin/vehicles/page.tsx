"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Search,
  Car,
  CheckCircle2,
  Clock,
  XCircle,
  Download,
  Eye,
  Trash2,
  X,
  AlertTriangle,
  MapPin,
  Users,
  Fuel,
  Gauge,
  DollarSign,
} from "lucide-react";

type ApprovalStatus = "Pending" | "Approved" | "Rejected";
type StatusFilter = "ALL" | ApprovalStatus;

interface VehicleRecord {
  id: string;
  name: string;
  brand: string;
  category: "SUV" | "Sedan" | "EV" | "Hatchback";
  ownerName: string;
  plateNumber: string;
  city: string;
  dailyPrice: number;
  seats: number;
  transmission: "Automatic" | "Manual";
  fuel: "EV" | "Hybrid" | "Petrol";
  totalTrips: number;
  status: ApprovalStatus;
  image: string;
  submittedAt: string;
}

const INITIAL_VEHICLES: VehicleRecord[] = [
  {
    id: "VEH-301",
    name: "Tesla Model 3 Long Range",
    brand: "Tesla",
    category: "EV",
    ownerName: "Alex Mercer",
    plateNumber: "DHA-GA-44-1920",
    city: "Dhaka",
    dailyPrice: 95,
    seats: 5,
    transmission: "Automatic",
    fuel: "EV",
    totalTrips: 42,
    status: "Approved",
    image:
      "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=600&q=80",
    submittedAt: "2026-10-12",
  },
  {
    id: "VEH-302",
    name: "Toyota Corolla Cross Hybrid",
    brand: "Toyota",
    category: "SUV",
    ownerName: "Mahmudul Hasan",
    plateNumber: "DHA-GHA-21-8841",
    city: "Dhaka",
    dailyPrice: 65,
    seats: 5,
    transmission: "Automatic",
    fuel: "Hybrid",
    totalTrips: 0,
    status: "Pending",
    image:
      "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=600&q=80",
    submittedAt: "2026-12-21",
  },
  {
    id: "VEH-303",
    name: "BMW X5 xDrive40i",
    brand: "BMW",
    category: "SUV",
    ownerName: "Nusrat Jahan",
    plateNumber: "CTG-GA-11-3092",
    city: "Chattogram",
    dailyPrice: 120,
    seats: 7,
    transmission: "Automatic",
    fuel: "Petrol",
    totalTrips: 19,
    status: "Approved",
    image:
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=600&q=80",
    submittedAt: "2026-11-03",
  },
  {
    id: "VEH-304",
    name: "Honda Civic RS Turbo",
    brand: "Honda",
    category: "Sedan",
    ownerName: "Farhan Kabir",
    plateNumber: "SYL-KA-14-5521",
    city: "Sylhet",
    dailyPrice: 55,
    seats: 5,
    transmission: "Automatic",
    fuel: "Petrol",
    totalTrips: 0,
    status: "Pending",
    image:
      "https://images.unsplash.com/photo-1590362891991-f776e747a588?w=600&q=80",
    submittedAt: "2026-12-22",
  },
  {
    id: "VEH-305",
    name: "Hyundai Tucson 2024",
    brand: "Hyundai",
    category: "SUV",
    ownerName: "Kamrul Islam",
    plateNumber: "RAJ-GA-09-7731",
    city: "Rajshahi",
    dailyPrice: 70,
    seats: 5,
    transmission: "Automatic",
    fuel: "Petrol",
    totalTrips: 3,
    status: "Rejected",
    image:
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600&q=80",
    submittedAt: "2026-12-02",
  },
];

const STATUS_STYLE: Record<ApprovalStatus, string> = {
  Approved: "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-600/20",
  Pending: "bg-amber-500/10 text-amber-700 ring-1 ring-amber-600/20",
  Rejected: "bg-rose-500/10 text-rose-700 ring-1 ring-rose-600/20",
};

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState<VehicleRecord[]>(INITIAL_VEHICLES);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selected, setSelected] = useState<VehicleRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<VehicleRecord | null>(null);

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

  const filteredVehicles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vehicles.filter((v) => {
      const okStatus = statusFilter === "ALL" || v.status === statusFilter;
      const okQuery =
        !q ||
        v.id.toLowerCase().includes(q) ||
        v.name.toLowerCase().includes(q) ||
        v.ownerName.toLowerCase().includes(q) ||
        v.plateNumber.toLowerCase().includes(q) ||
        v.city.toLowerCase().includes(q);
      return okStatus && okQuery;
    });
  }, [vehicles, search, statusFilter]);

  const stats = useMemo(() => {
    const total = vehicles.length;
    const approved = vehicles.filter((v) => v.status === "Approved").length;
    const pending = vehicles.filter((v) => v.status === "Pending").length;
    const rejected = vehicles.filter((v) => v.status === "Rejected").length;
    return { total, approved, pending, rejected };
  }, [vehicles]);

  const updateStatus = (id: string, status: ApprovalStatus) => {
    setVehicles((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status } : v))
    );
    if (selected?.id === id) {
      setSelected((prev) => (prev ? { ...prev, status } : null));
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    setVehicles((prev) => prev.filter((v) => v.id !== targetId));
    if (selected?.id === targetId) {
      setSelected(null);
    }
    setDeleteTarget(null);
  };

  const handleExportCSV = () => {
    const headers = [
      "ID",
      "Vehicle Name",
      "Category",
      "Owner",
      "Plate Number",
      "City",
      "Daily Price ($)",
      "Fuel",
      "Trips",
      "Status",
      "Submitted",
    ];
    const rows = filteredVehicles.map((v) => [
      v.id,
      `"${v.name}"`,
      v.category,
      `"${v.ownerName}"`,
      v.plateNumber,
      v.city,
      v.dailyPrice.toFixed(2),
      v.fuel,
      v.totalTrips,
      v.status,
      v.submittedAt,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "driveshare-vehicles.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const summary = [
    {
      label: "Total Vehicles",
      value: String(stats.total),
      icon: Car,
      bar: "from-blue-500 to-indigo-600",
      badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
    },
    {
      label: "Approved Fleet",
      value: String(stats.approved),
      icon: CheckCircle2,
      bar: "from-emerald-400 to-emerald-600",
      badge: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
    },
    {
      label: "Pending Review",
      value: String(stats.pending),
      icon: Clock,
      bar: "from-amber-400 to-orange-500",
      badge: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
    },
    {
      label: "Rejected",
      value: String(stats.rejected),
      icon: XCircle,
      bar: "from-rose-400 to-rose-600",
      badge: "bg-rose-50 text-rose-600 ring-1 ring-rose-200/70",
    },
  ];

  return (
    <div className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              Vehicle Management
            </h1>
            <span className="hidden sm:inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
              {filteredVehicles.length} shown
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Review, approve, reject, or manage all listed vehicles across DriveShare.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          disabled={filteredVehicles.length === 0}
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
            placeholder="Search ID, car, owner, plate, city..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50/70 border border-slate-200/80 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
        </div>

        <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 gap-0.5">
          {(["ALL", "Pending", "Approved", "Rejected"] as StatusFilter[]).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  statusFilter === tab
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab === "ALL" ? "All" : tab}
              </button>
            )
          )}
        </div>
      </div>

      {/* Vehicles Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="overflow-auto flex-1">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50/90 text-[11px] font-semibold uppercase tracking-wider text-slate-500 sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">Vehicle</th>
                <th className="px-4 py-2.5 hidden md:table-cell">Owner</th>
                <th className="px-4 py-2.5 hidden lg:table-cell">Plate / City</th>
                <th className="px-4 py-2.5 text-right">Daily Rate</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredVehicles.map((v) => (
                <tr key={v.id} className="hover:bg-blue-50/35 transition-colors">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-12 h-9 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                        <Image
                          src={v.image}
                          alt={v.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">
                          {v.name}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {v.id} • {v.category} • {v.fuel}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-slate-700 font-medium hidden md:table-cell whitespace-nowrap">
                    {v.ownerName}
                  </td>
                  <td className="px-4 py-2.5 hidden lg:table-cell whitespace-nowrap">
                    <p className="font-mono text-[11px] text-slate-700">
                      {v.plateNumber}
                    </p>
                    <p className="text-[11px] text-slate-400">{v.city}</p>
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    ${v.dailyPrice}/day
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        STATUS_STYLE[v.status]
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {v.status}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelected(v)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        View
                      </button>

                      {v.status !== "Approved" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(v.id, "Approved")}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700 cursor-pointer"
                        >
                          Approve
                        </button>
                      )}

                      {v.status === "Pending" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(v.id, "Rejected")}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-[11px] font-semibold hover:bg-rose-100 cursor-pointer"
                        >
                          Reject
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(v)}
                        title="Delete vehicle"
                        aria-label={`Delete ${v.name}`}
                        className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredVehicles.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    No vehicles match your search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Vehicle Details Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-2xs flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 w-full max-w-md overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-44 bg-slate-100">
              <Image
                src={selected.image}
                alt={selected.name}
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
                className={`absolute bottom-3 left-3 z-10 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/95 shadow-xs ${
                  STATUS_STYLE[selected.status]
                }`}
              >
                {selected.status}
              </span>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {selected.name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Owner:{" "}
                    <span className="font-medium text-slate-700">
                      {selected.ownerName}
                    </span>{" "}
                    • <span className="font-mono">{selected.plateNumber}</span>
                  </p>
                </div>
                <p className="text-sm font-bold text-blue-600 tabular-nums shrink-0 inline-flex items-center">
                  <DollarSign className="w-3.5 h-3.5" />
                  {selected.dailyPrice}/day
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                <p className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  {selected.seats} Seats
                </p>
                <p className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
                  <Fuel className="w-3.5 h-3.5 text-slate-400" />
                  {selected.fuel}
                </p>
                <p className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
                  <Gauge className="w-3.5 h-3.5 text-slate-400" />
                  {selected.transmission}
                </p>
                <p className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {selected.city}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(selected)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>

                <div className="flex items-center gap-2">
                  {selected.status !== "Rejected" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(selected.id, "Rejected")}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Reject
                    </button>
                  )}
                  {selected.status !== "Approved" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(selected.id, "Approved")}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      Approve Vehicle
                    </button>
                  )}
                </div>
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
                      Delete Vehicle Listing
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
                    src={deleteTarget.image}
                    alt={deleteTarget.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {deleteTarget.name}
                    </p>
                    <span className="text-[10px] font-mono font-semibold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                      {deleteTarget.id}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {deleteTarget.ownerName} • {deleteTarget.plateNumber}
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Removing this vehicle will permanently delete the listing from{" "}
                <span className="font-semibold text-slate-800">DriveShare</span>{" "}
                search results and fleet records.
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
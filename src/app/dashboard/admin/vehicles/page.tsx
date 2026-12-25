"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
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
  Loader2,
  RefreshCw,
} from "lucide-react";
import { getStoredToken } from "@/lib/auth-storage";
import {
  fetchAdminVehicles,
  updateAdminVehicleStatusApi,
  deleteAdminVehicleApi,
} from "@/services/vehicles.service";

type ApprovalStatus = "Pending" | "Approved" | "Rejected";
type StatusFilter = "ALL" | ApprovalStatus;

interface RawAdminVehicle {
  id: string;
  title?: string;
  name?: string;
  brand?: string;
  model?: string;
  category?: string;
  registrationNo?: string;
  plateNumber?: string;
  location?: string;
  city?: string;
  dailyPrice?: number;
  seats?: number;
  transmission?: string;
  fuelType?: string;
  approvalStatus?: string;
  status?: string;
  images?: string[];
  image?: string;
  createdAt?: string;
  submittedAt?: string;
  totalTrips?: number;
  owner?: {
    id?: string;
    name?: string;
    email?: string;
  };
  ownerName?: string;
}

interface VehicleRecord {
  id: string;
  name: string;
  brand: string;
  category: string;
  ownerName: string;
  plateNumber: string;
  city: string;
  dailyPrice: number;
  seats: number;
  transmission: string;
  fuel: string;
  totalTrips: number;
  status: ApprovalStatus;
  image: string;
  submittedAt: string;
}

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=600&q=80";

const STATUS_STYLE: Record<ApprovalStatus, string> = {
  Approved: "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-600/20",
  Pending: "bg-amber-500/10 text-amber-700 ring-1 ring-amber-600/20",
  Rejected: "bg-rose-500/10 text-rose-700 ring-1 ring-rose-600/20",
};

function normalizeApprovalStatus(raw?: string): ApprovalStatus {
  const val = String(raw || "").toUpperCase();
  if (val === "APPROVED") return "Approved";
  if (val === "REJECTED") return "Rejected";
  return "Pending";
}

function toApiStatus(status: ApprovalStatus): "PENDING" | "APPROVED" | "REJECTED" {
  if (status === "Approved") return "APPROVED";
  if (status === "Rejected") return "REJECTED";
  return "PENDING";
}

function mapAdminVehicle(raw: RawAdminVehicle): VehicleRecord {
  const images = Array.isArray(raw.images) ? raw.images.filter(Boolean) : [];
  const submitted = raw.createdAt || raw.submittedAt || "";

  return {
    id: raw.id,
    name: raw.title || raw.name || "Untitled Vehicle",
    brand: raw.brand || "",
    category: raw.category || "SEDAN",
    ownerName: raw.owner?.name || raw.ownerName || "Unknown Owner",
    plateNumber: raw.registrationNo || raw.plateNumber || "—",
    city: raw.location || raw.city || "—",
    dailyPrice: Number(raw.dailyPrice ?? 0),
    seats: Number(raw.seats ?? 5),
    transmission: raw.transmission || "Automatic",
    fuel: raw.fuelType || "Petrol",
    totalTrips: Number(raw.totalTrips ?? 0),
    status: normalizeApprovalStatus(raw.approvalStatus ?? raw.status),
    image: images[0] || raw.image || FALLBACK_IMAGE,
    submittedAt: submitted ? submitted.slice(0, 10) : "—",
  };
}

export default function AdminVehiclesPage() {
  const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selected, setSelected] = useState<VehicleRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<VehicleRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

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

  useEffect(() => {
    let ignore = false;

    const loadInitial = async () => {
      const token = getStoredToken();
      if (!token) {
        if (!ignore) {
          setLoading(false);
          setFeedback({
            type: "error",
            text: "Admin session missing. Please sign in again.",
          });
        }
        return;
      }

      try {
        const list = (await fetchAdminVehicles(token)) as RawAdminVehicle[];
        if (!ignore) {
          setVehicles(list.map(mapAdminVehicle));
          setFeedback(null);
        }
      } catch (err) {
        if (!ignore) {
          setFeedback({
            type: "error",
            text:
              err instanceof Error ? err.message : "Failed to load vehicles.",
          });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    void loadInitial();

    return () => {
      ignore = true;
    };
  }, []);

  const handleRefresh = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setFeedback({
        type: "error",
        text: "Admin session missing. Please sign in again.",
      });
      return;
    }

    setRefreshing(true);
    try {
      const list = (await fetchAdminVehicles(token)) as RawAdminVehicle[];
      setVehicles(list.map(mapAdminVehicle));
      setFeedback(null);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error ? err.message : "Failed to refresh vehicles.",
      });
    } finally {
      setRefreshing(false);
    }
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

  const updateStatus = async (id: string, status: ApprovalStatus) => {
    const token = getStoredToken();
    if (!token) {
      setFeedback({
        type: "error",
        text: "Admin session missing. Please sign in again.",
      });
      return;
    }

    setBusyId(id);
    setFeedback(null);

    try {
      const updated = (await updateAdminVehicleStatusApi(
        token,
        id,
        toApiStatus(status)
      )) as RawAdminVehicle;

      const nextStatus = normalizeApprovalStatus(
        updated?.approvalStatus ?? updated?.status ?? toApiStatus(status)
      );

      setVehicles((prev) =>
        prev.map((v) => (v.id === id ? { ...v, status: nextStatus } : v))
      );
      if (selected?.id === id) {
        setSelected((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
      setFeedback({
        type: "success",
        text: `Vehicle marked as ${nextStatus}.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Failed to update vehicle status.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
  if (!deleteTarget) return;
  const token = getStoredToken();
  if (!token) {
    setFeedback({
      type: "error",
      text: "Admin session missing. Please sign in again.",
    });
    setDeleteTarget(null);
    return;
  }

  const targetId = deleteTarget.id;
  setDeleting(true);
  setBusyId(targetId);
  setFeedback(null);

  try {
    await deleteAdminVehicleApi(token, targetId);
    setVehicles((prev) => prev.filter((v) => v.id !== targetId));
    if (selected?.id === targetId) {
      setSelected(null);
    }
    setDeleteTarget(null);
    window.dispatchEvent(new Event("ridenest:vehicles-updated"));
    setFeedback({
      type: "success",
      text: "Vehicle deleted permanently.",
    });
  } catch (err) {
    setFeedback({
      type: "error",
      text:
        err instanceof Error ? err.message : "Failed to delete vehicle.",
    });
  } finally {
    setDeleting(false);
    setBusyId(null);
  }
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
    a.download = "ridenest-admin-vehicles.csv";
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
            Review, approve, reject, or manage all listed vehicles across RideNest.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-slate-500 ${
                refreshing ? "animate-spin" : ""
              }`}
            />
            Refresh
          </button>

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
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2 text-xs font-semibold shrink-0 ${
            feedback.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        {summary.map(({ label, value, icon: Icon, bar, badge }) => (
          <div
            key={label}
            className="relative overflow-hidden bg-white rounded-2xl border border-slate-200/90 px-4 py-3 shadow-2xs"
          >
            <span
              className={`absolute inset-x-0 top-0 h-0.5 bg-linear-to-r ${bar}`}
            />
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
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Loading vehicles...
                    </span>
                  </td>
                </tr>
              ) : (
                filteredVehicles.map((v) => {
                  const isBusy = busyId === v.id;
                  return (
                    <tr
                      key={v.id}
                      className="hover:bg-blue-50/35 transition-colors"
                    >
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative w-12 h-9 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                            <Image
                              src={v.image}
                              alt={v.name}
                              fill
                              sizes="48px"
                              unoptimized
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
                              disabled={isBusy}
                              onClick={() => void updateStatus(v.id, "Approved")}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                            >
                              {isBusy && <Loader2 className="w-3 h-3 animate-spin" />}
                              Approve
                            </button>
                          )}

                          {v.status === "Pending" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void updateStatus(v.id, "Rejected")}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-[11px] font-semibold hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                            >
                              Reject
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setDeleteTarget(v)}
                            title="Delete vehicle"
                            aria-label={`Delete ${v.name}`}
                            className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}

              {!loading && filteredVehicles.length === 0 && (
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
                unoptimized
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
                    - <span className="font-mono">{selected.plateNumber}</span>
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
                  disabled={busyId === selected.id}
                  onClick={() => setDeleteTarget(selected)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>

                <div className="flex items-center gap-2">
                  {selected.status !== "Rejected" && (
                    <button
                      type="button"
                      disabled={busyId === selected.id}
                      onClick={() => void updateStatus(selected.id, "Rejected")}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                    >
                      Reject
                    </button>
                  )}
                  {selected.status !== "Approved" && (
                    <button
                      type="button"
                      disabled={busyId === selected.id}
                      onClick={() => void updateStatus(selected.id, "Approved")}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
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
                    unoptimized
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
                <span className="font-semibold text-slate-800">RideNest</span>{" "}
                search results and fleet records.
              </p>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => void confirmDelete()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-xs font-semibold text-white shadow-xs hover:bg-rose-700 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <Trash2 className="w-3.5 h-3.5" />
                  {deleting ? "Deleting..." : "Yes, Delete"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, Plus, Car, Loader2, RefreshCw } from "lucide-react";
import { Vehicle, VehicleStatus } from "@/Components/dashbaord/owner/types/owner";
import OwnerVehicleCard from "@/Components/dashbaord/owner/OwnerVehicleCard";
import EditVehicleModal from "@/Components/dashbaord/owner/EditVehicleModal";
import { getStoredToken } from "@/lib/auth-storage";
import {
  fetchMyVehicles,
  updateVehicleApi,
  deleteVehicleApi,
} from "@/services/vehicles.service";

const BASE = "/dashboard/owner";

interface RawVehicle {
  id: string;
  title?: string;
  name?: string;
  brand?: string;
  model?: string;
  year?: number;
  category?: string;
  registrationNo?: string;
  registrationInfo?: string;
  description?: string;
  dailyPrice?: number;
  location?: string;
  transmission?: string;
  fuelType?: string;
  seats?: number;
  seatingCapacity?: number;
  features?: string[];
  images?: string[];
  isPublished?: boolean;
  approvalStatus?: string;
  status?: string;
  trips?: number;
  ratingAvg?: number;
  rating?: number;
  ratingCount?: number;
  reviewsCount?: number;
}

function normalizeFuelType(value?: string): Vehicle["fuelType"] {
  if (
    value === "Electric" ||
    value === "Hybrid" ||
    value === "Petrol" ||
    value === "Diesel"
  ) {
    return value;
  }
  if (value?.toUpperCase() === "EV") return "Electric";
  return "Petrol";
}

function normalizeStatus(raw: RawVehicle): VehicleStatus {
  if (raw.status === "Rented") return "Rented";
  if (raw.isPublished === false || raw.status === "Unpublished") {
    return "Unpublished";
  }
  return "Available";
}

function mapApiVehicle(raw: RawVehicle): Vehicle {
  return {
    id: raw.id,
    name: raw.title || raw.name || "Untitled Vehicle",
    brand: raw.brand || "",
    model: raw.model || "",
    year: raw.year ?? 2024,
    category: raw.category || "SEDAN",
    registrationInfo: raw.registrationNo || raw.registrationInfo || "",
    description: raw.description || "",
    dailyPrice: raw.dailyPrice ?? 0,
    location: raw.location || "—",
    transmission: raw.transmission === "Manual" ? "Manual" : "Automatic",
    fuelType: normalizeFuelType(raw.fuelType),
    seatingCapacity: raw.seats ?? raw.seatingCapacity ?? 5,
    features: Array.isArray(raw.features) ? raw.features : [],
    images: Array.isArray(raw.images) ? raw.images.filter(Boolean) : [],
    status: normalizeStatus(raw),
    trips: raw.trips ?? 0,
    rating: raw.ratingAvg ?? raw.rating ?? 0,
    reviewsCount: raw.ratingCount ?? raw.reviewsCount ?? 0,
  };
}

export default function MyVehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | VehicleStatus>("ALL");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let ignore = false;

    const loadInitial = async () => {
      const token = getStoredToken();
      if (!token) {
        if (!ignore) {
          setLoading(false);
          setFeedback({
            type: "error",
            text: "Please sign in again to view your vehicles.",
          });
        }
        return;
      }

      try {
        const list = (await fetchMyVehicles(token)) as RawVehicle[];
        if (!ignore) {
          setVehicles(list.map(mapApiVehicle));
          setFeedback(null);
        }
      } catch (err) {
        if (!ignore) {
          setFeedback({
            type: "error",
            text: err instanceof Error ? err.message : "Failed to load vehicles.",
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
        text: "Please sign in again to view your vehicles.",
      });
      return;
    }

    setRefreshing(true);
    try {
      const list = (await fetchMyVehicles(token)) as RawVehicle[];
      setVehicles(list.map(mapApiVehicle));
      setFeedback(null);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to refresh vehicles.",
      });
    } finally {
      setRefreshing(false);
    }
  }, []);

  const categories = useMemo(() => {
    const unique = new Set(vehicles.map((v) => v.category));
    return ["ALL", ...Array.from(unique)];
  }, [vehicles]);

  const counts = useMemo(
    () => ({
      total: vehicles.length,
      available: vehicles.filter((v) => v.status === "Available").length,
      rented: vehicles.filter((v) => v.status === "Rented").length,
      unpublished: vehicles.filter((v) => v.status === "Unpublished").length,
    }),
    [vehicles]
  );

  const filteredVehicles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vehicles.filter((v) => {
      const matchesQuery =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.brand.toLowerCase().includes(q) ||
        v.model.toLowerCase().includes(q) ||
        v.registrationInfo.toLowerCase().includes(q);

      const matchesCategory =
        categoryFilter === "ALL" || v.category === categoryFilter;

      const matchesStatus =
        statusFilter === "ALL" || v.status === statusFilter;

      return matchesQuery && matchesCategory && matchesStatus;
    });
  }, [vehicles, search, categoryFilter, statusFilter]);

  const handleTogglePublish = async (vehicle: Vehicle) => {
    const token = getStoredToken();
    if (!token) {
      setFeedback({ type: "error", text: "Session expired. Please sign in again." });
      return;
    }

    const nextPublished = vehicle.status === "Unpublished";
    const nextStatus: VehicleStatus = nextPublished ? "Available" : "Unpublished";
    const prevVehicles = vehicles;

    setBusyId(vehicle.id);
    setFeedback(null);
    setVehicles((prev) =>
      prev.map((v) => (v.id === vehicle.id ? { ...v, status: nextStatus } : v))
    );

    try {
      await updateVehicleApi(token, vehicle.id, { isPublished: nextPublished });
      window.dispatchEvent(new Event("ridenest:vehicles-updated"));
      setFeedback({
        type: "success",
        text: nextPublished ? "Vehicle published." : "Vehicle unpublished.",
      });
    } catch (err) {
      setVehicles(prevVehicles);
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Failed to update publish status.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (vehicle: Vehicle) => {
    const token = getStoredToken();
    if (!token) {
      setFeedback({ type: "error", text: "Session expired. Please sign in again." });
      return;
    }

    setBusyId(vehicle.id);
    setFeedback(null);

    try {
      await deleteVehicleApi(token, vehicle.id);
      setVehicles((prev) => prev.filter((v) => v.id !== vehicle.id));
      window.dispatchEvent(new Event("ridenest:vehicles-updated"));
      setFeedback({
        type: "success",
        text: `"${vehicle.name}" deleted.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to delete vehicle.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleSavedVehicle = (updated: Vehicle) => {
    setVehicles((prev) =>
      prev.map((v) => (v.id === updated.id ? updated : v))
    );
    setFeedback({
      type: "success",
      text: `"${updated.name}" updated.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Vehicles
          </h1>
          <p className="text-sm text-slate-500">
            Manage your fleet, availability, pricing, and listing status.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <Link
            href={`${BASE}/vehicles/add`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add New Vehicle
          </Link>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-semibold ${
            feedback.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Fleet", value: counts.total, tone: "text-slate-900" },
          { label: "Available", value: counts.available, tone: "text-emerald-600" },
          { label: "Rented", value: counts.rented, tone: "text-blue-600" },
          { label: "Unpublished", value: counts.unpublished, tone: "text-slate-600" },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-white rounded-xl border border-slate-200 px-4 py-3 flex items-center justify-between"
          >
            <span className="text-xs font-medium text-slate-500">{item.label}</span>
            <span className={`text-lg font-bold ${item.tone}`}>{item.value}</span>
          </div>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-55">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, brand, model, or plate..."
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "ALL" ? "Category: All" : cat}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "ALL" | VehicleStatus)
          }
          className="border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="ALL">Status: All</option>
          <option value="Available">Available</option>
          <option value="Rented">Rented</option>
          <option value="Unpublished">Unpublished</option>
        </select>
      </div>

      {/* Vehicles Grid */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
          <span className="inline-flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading your vehicles...
          </span>
        </div>
      ) : filteredVehicles.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <div className="mx-auto w-11 h-11 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center">
            <Car className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-slate-800">
            No vehicles match your filter
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategoryFilter("ALL");
              setStatusFilter("ALL");
            }}
            className="text-xs font-medium text-blue-600 hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredVehicles.map((vehicle) => (
            <OwnerVehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              isBusy={busyId === vehicle.id}
              imageBroken={Boolean(brokenImages[vehicle.id])}
              onImageError={(id) =>
                setBrokenImages((prev) => ({ ...prev, [id]: true }))
              }
              onEdit={(v) => setEditingVehicle(v)}
              onTogglePublish={(v) => void handleTogglePublish(v)}
              onDelete={(v) => void handleDelete(v)}
            />
          ))}
        </div>
      )}

      <EditVehicleModal
        vehicle={editingVehicle}
        onClose={() => setEditingVehicle(null)}
        onSaved={handleSavedVehicle}
      />
    </div>
  );
}
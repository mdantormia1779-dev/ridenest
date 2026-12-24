"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  Plus,
  Star,
  Trash2,
  Eye,
  Pencil,
  Globe,
  EyeOff,
  Car,
} from "lucide-react";
import { initialVehicles } from "@/Components/dashbaord/owner/data/ownerMockData";
import { Vehicle, VehicleStatus } from "@/Components/dashbaord/owner/types/owner";

const BASE = "/dashboard/owner";

const STATUS_STYLE: Record<VehicleStatus, string> = {
  Available: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
  Rented: "bg-blue-50 text-blue-700 ring-1 ring-blue-200/80",
  Unpublished: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
};

export default function MyVehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | VehicleStatus>("ALL");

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

  const handleTogglePublish = (id: string) => {
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === id
          ? {
              ...v,
              status: v.status === "Unpublished" ? "Available" : "Unpublished",
            }
          : v
      )
    );
  };

  const handleDelete = (id: string) => {
    setVehicles((prev) => prev.filter((v) => v.id !== id));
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

        <Link
          href={`${BASE}/vehicles/add`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add New Vehicle
        </Link>
      </div>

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
      {filteredVehicles.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <div className="mx-auto w-11 h-11 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center">
            <Car className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-slate-800">No vehicles match your filter</p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategoryFilter("ALL");
              setStatusFilter("ALL");
            }}
            className="text-xs font-medium text-blue-600 hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredVehicles.map((vehicle) => {
            const coverImage = vehicle.images[0];
            const isUnpublished = vehicle.status === "Unpublished";

            return (
              <div
                key={vehicle.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
              >
                <div className="relative h-48 w-full bg-slate-100">
                  {coverImage ? (
                    <Image
                      src={coverImage}
                      alt={vehicle.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-slate-400">
                      <Car className="w-8 h-8" />
                    </div>
                  )}
                  <span
                    className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold ${
                      STATUS_STYLE[vehicle.status]
                    }`}
                  >
                    {vehicle.status}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-semibold text-slate-900 leading-snug">
                        {vehicle.name}
                      </h2>
                      <span className="text-sm font-bold text-slate-900 shrink-0">
                        ${vehicle.dailyPrice}
                        <span className="text-xs font-normal text-slate-500">/day</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {vehicle.year} • {vehicle.category} • {vehicle.fuelType}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {vehicle.location}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-xs">
                    <div>
                      <span className="text-slate-400">Completed Trips</span>
                      <p className="font-semibold text-slate-800">{vehicle.trips}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Rating</span>
                      <p className="font-semibold text-slate-800 inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        {vehicle.rating > 0
                          ? `${vehicle.rating} (${vehicle.reviewsCount})`
                          : "New"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                    <Link
                      href={`${BASE}/vehicles/${vehicle.id}`}
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Details
                    </Link>

                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`${BASE}/vehicles/${vehicle.id}/edit`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </Link>

                      <button
                        type="button"
                        disabled={vehicle.status === "Rented"}
                        onClick={() => handleTogglePublish(vehicle.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed ${
                          isUnpublished
                            ? "bg-emerald-600 text-white hover:bg-emerald-700"
                            : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {isUnpublished ? (
                          <>
                            <Globe className="w-3.5 h-3.5" />
                            Publish
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            Unpublish
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(vehicle.id)}
                        aria-label={`Delete ${vehicle.name}`}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
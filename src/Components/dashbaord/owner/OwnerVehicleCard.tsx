"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Star,
  Trash2,
  Eye,
  Pencil,
  Globe,
  EyeOff,
  Car,
  Loader2,
} from "lucide-react";
import { Vehicle, VehicleStatus } from "@/Components/dashbaord/owner/types/owner";

const BASE = "/dashboard/owner";

const STATUS_STYLE: Record<VehicleStatus, string> = {
  Available: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
  Rented: "bg-blue-50 text-blue-700 ring-1 ring-blue-200/80",
  Unpublished: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
};

interface OwnerVehicleCardProps {
  vehicle: Vehicle;
  isBusy: boolean;
  imageBroken: boolean;
  onImageError: (id: string) => void;
  onEdit: (vehicle: Vehicle) => void;
  onTogglePublish: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
}

export default function OwnerVehicleCard({
  vehicle,
  isBusy,
  imageBroken,
  onImageError,
  onEdit,
  onTogglePublish,
  onDelete,
}: OwnerVehicleCardProps) {
  const coverImage = imageBroken ? undefined : vehicle.images[0];
  const isUnpublished = vehicle.status === "Unpublished";

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col">
      <div className="relative h-48 w-full bg-slate-100">
        {coverImage ? (
          <Image
            src={coverImage}
            alt={vehicle.name}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            unoptimized
            onError={() => onImageError(vehicle.id)}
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
          <p className="text-xs text-slate-400 truncate">{vehicle.location}</p>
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
          {vehicle.id ? (
            <Link
              href={`${BASE}/vehicles/${vehicle.id}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
            >
              <Eye className="w-3.5 h-3.5" />
              Details
            </Link>
          ) : (
            <span className="text-xs text-slate-400">Details</span>
          )}

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={isBusy}
              onClick={() => onEdit(vehicle)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit
            </button>

            <button
              type="button"
              disabled={vehicle.status === "Rented" || isBusy}
              onClick={() => onTogglePublish(vehicle)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                isUnpublished
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : "border border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {isBusy ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : isUnpublished ? (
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
              disabled={isBusy}
              onClick={() => onDelete(vehicle)}
              aria-label={`Delete ${vehicle.name}`}
              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
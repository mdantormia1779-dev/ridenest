"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Globe,
  EyeOff,
  MapPin,
  Users,
  Fuel,
  Gauge,
  ShieldCheck,
  Star,
  Car,
  Loader2,
  CheckCircle2,
  Clock,
  XCircle,
  Copy,
  Check,
  Calendar,
  Mail,
  Phone,
  AlertTriangle,
  X,
  RefreshCw,
} from "lucide-react";
import { getStoredToken } from "@/lib/auth-storage";
import {
  fetchVehicleById,
  fetchMyVehicles,
  updateVehicleApi,
  deleteVehicleApi,
} from "@/services/vehicles.service";

const BASE = "/dashboard/owner";

interface VehicleDetail {
  id: string;
  title: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  registrationNo: string;
  description: string;
  dailyPrice: number;
  securityDeposit: number;
  location: string;
  transmission: string;
  fuelType: string;
  seats: number;
  features: string[];
  images: string[];
  approvalStatus: "PENDING" | "APPROVED" | "REJECTED";
  isPublished: boolean;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  owner?: {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
  };
}

interface RawVehicleDetail {
  id?: string;
  _id?: string;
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
  securityDeposit?: number;
  location?: string;
  transmission?: string;
  fuelType?: string;
  seats?: number;
  seatingCapacity?: number;
  features?: string[];
  images?: string[];
  approvalStatus?: string;
  isPublished?: boolean;
  ratingAvg?: number;
  ratingCount?: number;
  createdAt?: string;
  owner?: {
    id: string;
    name: string;
    email: string;
    phone?: string | null;
  };
  vehicle?: RawVehicleDetail;
  data?: RawVehicleDetail;
}

function unwrapVehicle(raw: unknown): RawVehicleDetail | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as RawVehicleDetail;
  if (obj.vehicle && (obj.vehicle.id || obj.vehicle._id || obj.vehicle.title)) {
    return obj.vehicle;
  }
  if (obj.data && (obj.data.id || obj.data._id || obj.data.title)) {
    return obj.data;
  }
  return obj;
}

function normalizeApproval(raw?: string): VehicleDetail["approvalStatus"] {
  const val = String(raw || "").toUpperCase();
  if (val === "APPROVED") return "APPROVED";
  if (val === "REJECTED") return "REJECTED";
  return "PENDING";
}

function mapDetail(rawInput: unknown, fallbackId: string): VehicleDetail {
  const raw = unwrapVehicle(rawInput) || {};
  return {
    id: String(raw.id || raw._id || fallbackId),
    title: raw.title || raw.name || "Untitled Vehicle",
    brand: raw.brand || "—",
    model: raw.model || "—",
    year: raw.year ?? 2024,
    category: raw.category || "SEDAN",
    registrationNo: raw.registrationNo || raw.registrationInfo || "—",
    description: raw.description || "No description provided for this vehicle.",
    dailyPrice: Number(raw.dailyPrice ?? 0),
    securityDeposit: Number(raw.securityDeposit ?? 0),
    location: raw.location || "—",
    transmission: raw.transmission || "Automatic",
    fuelType: raw.fuelType || "Petrol",
    seats: Number(raw.seats ?? raw.seatingCapacity ?? 5),
    features: Array.isArray(raw.features) ? raw.features : [],
    images: Array.isArray(raw.images) ? raw.images.filter(Boolean) : [],
    approvalStatus: normalizeApproval(raw.approvalStatus),
    isPublished: Boolean(raw.isPublished),
    ratingAvg: Number(raw.ratingAvg ?? 0),
    ratingCount: Number(raw.ratingCount ?? 0),
    createdAt: raw.createdAt ? String(raw.createdAt).slice(0, 10) : "—",
    owner: raw.owner,
  };
}

function withTimeout<T>(promise: Promise<T>, ms = 12000): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("Request timed out while loading vehicle details."));
    }, ms);

    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

function resolveVehicleIdFromInput(vehicleId?: string): string {
  const fromProp = vehicleId?.trim();
  if (fromProp && fromProp !== "undefined") return fromProp;

  if (typeof window === "undefined") return "";
  const parts = window.location.pathname.split("/").filter(Boolean);
  const idx = parts.lastIndexOf("vehicles");
  const candidate = idx >= 0 ? parts[idx + 1]?.trim() : "";
  return candidate && candidate !== "undefined" ? candidate : "";
}

const APPROVAL_BADGE = {
  APPROVED: {
    label: "Approved",
    cls: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80",
    Icon: CheckCircle2,
  },
  PENDING: {
    label: "Pending Review",
    cls: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/80",
    Icon: Clock,
  },
  REJECTED: {
    label: "Rejected",
    cls: "bg-rose-50 text-rose-700 ring-1 ring-rose-200/80",
    Icon: XCircle,
  },
} as const;

export default function OwnerVehicleDetailsClient({
  vehicleId,
}: {
  vehicleId?: string;
}) {
  const router = useRouter();

  const [vehicle, setVehicle] = useState<VehicleDetail | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [brokenImages, setBrokenImages] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [copiedPlate, setCopiedPlate] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!confirmDeleteOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setConfirmDeleteOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmDeleteOpen]);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      const targetId = resolveVehicleIdFromInput(vehicleId);
      if (!targetId) {
        if (!ignore) {
          setLoading(false);
          setVehicle(null);
          setFeedback({ type: "error", text: "Invalid vehicle ID." });
        }
        return;
      }

      setLoading(true);
      const token = getStoredToken();

      if (!token) {
        if (!ignore) {
          setLoading(false);
          setFeedback({
            type: "error",
            text: "Please sign in again to view vehicle details.",
          });
        }
        return;
      }

      try {
        let raw: unknown;
        try {
          raw = await withTimeout(fetchVehicleById(token, targetId));
        } catch {
          const list = await withTimeout(fetchMyVehicles(token));
          const arr = Array.isArray(list) ? (list as RawVehicleDetail[]) : [];
          const found = arr.find(
            (item) => String(item?.id || item?._id) === String(targetId)
          );
          if (!found) {
            throw new Error("Vehicle not found in your fleet.");
          }
          raw = found;
        }

        if (!ignore) {
          setVehicle(mapDetail(raw, targetId));
          setActiveImageIdx(0);
          setBrokenImages({});
          setFeedback(null);
        }
      } catch (err) {
        if (!ignore) {
          setVehicle(null);
          setFeedback({
            type: "error",
            text:
              err instanceof Error
                ? err.message
                : "Failed to load vehicle details.",
          });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    void load();
    return () => {
      ignore = true;
    };
  }, [vehicleId, reloadTick]);

  const handleCopyPlate = async () => {
    if (!vehicle?.registrationNo || vehicle.registrationNo === "—") return;
    try {
      await navigator.clipboard.writeText(vehicle.registrationNo);
      setCopiedPlate(true);
      setTimeout(() => setCopiedPlate(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleTogglePublish = useCallback(async () => {
    if (!vehicle) return;
    const token = getStoredToken();
    if (!token) {
      setFeedback({ type: "error", text: "Session expired. Please sign in again." });
      return;
    }

    const nextPublished = !vehicle.isPublished;
    setBusy(true);
    setFeedback(null);

    try {
      const updated = (await updateVehicleApi(token, vehicle.id, {
        isPublished: nextPublished,
      })) as RawVehicleDetail;
      setVehicle((prev) =>
        prev
          ? {
              ...prev,
              isPublished:
                typeof updated?.isPublished === "boolean"
                  ? updated.isPublished
                  : nextPublished,
              approvalStatus: normalizeApproval(
                updated?.approvalStatus ?? prev.approvalStatus
              ),
            }
          : prev
      );
      window.dispatchEvent(new Event("ridenest:vehicles-updated"));
      setFeedback({
        type: "success",
        text: nextPublished
          ? "Vehicle is now published and visible."
          : "Vehicle unpublished from listings.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Failed to update publish status.",
      });
    } finally {
      setBusy(false);
    }
  }, [vehicle]);

  const handleDelete = useCallback(async () => {
    if (!vehicle) return;
    const token = getStoredToken();
    if (!token) {
      setFeedback({ type: "error", text: "Session expired. Please sign in again." });
      setConfirmDeleteOpen(false);
      return;
    }

    setBusy(true);
    setFeedback(null);

    try {
      await deleteVehicleApi(token, vehicle.id);
      window.dispatchEvent(new Event("ridenest:vehicles-updated"));
      router.replace(`${BASE}/vehicles`);
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to delete vehicle.",
      });
      setConfirmDeleteOpen(false);
      setBusy(false);
    }
  }, [vehicle, router]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200 p-5">
          <div className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-600">
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
            Loading vehicle details...
          </div>
          <Link
            href={`${BASE}/vehicles`}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            Back to list
          </Link>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          <div className="h-72 rounded-2xl bg-white border border-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="space-y-4">
        <Link
          href={`${BASE}/vehicles`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to My Vehicles
        </Link>
        <div className="bg-white rounded-2xl border border-rose-200 p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-rose-700">
            {feedback?.text || "Vehicle not found."}
          </p>
          <button
            type="button"
            onClick={() => setReloadTick((n) => n + 1)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const approval = APPROVAL_BADGE[vehicle.approvalStatus];
  const ApprovalIcon = approval.Icon;
  const currentImage =
    !brokenImages[activeImageIdx] && vehicle.images[activeImageIdx]
      ? vehicle.images[activeImageIdx]
      : undefined;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3.5 min-w-0">
          <Link
            href={`${BASE}/vehicles`}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 shrink-0 mt-0.5"
            aria-label="Back to My Vehicles"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 truncate">
                {vehicle.title}
              </h1>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${approval.cls}`}
              >
                <ApprovalIcon className="w-3.5 h-3.5" />
                {approval.label}
              </span>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  vehicle.isPublished
                    ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200/80"
                    : "bg-slate-100 text-slate-600 ring-1 ring-slate-200"
                }`}
              >
                {vehicle.isPublished ? "Published" : "Unpublished"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <button
                type="button"
                onClick={() => void handleCopyPlate()}
                className="inline-flex items-center gap-1.5 font-mono text-slate-700 bg-slate-100 hover:bg-slate-200/70 px-2 py-0.5 rounded-md transition-colors cursor-pointer"
                title="Copy registration number"
              >
                {vehicle.registrationNo}
                {copiedPlate ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Added {vehicle.createdAt}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {vehicle.location}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleTogglePublish()}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold disabled:opacity-50 cursor-pointer transition-colors ${
              vehicle.isPublished
                ? "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                : "bg-emerald-600 text-white hover:bg-emerald-700 shadow-2xs"
            }`}
          >
            {busy ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : vehicle.isPublished ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                Unpublish
              </>
            ) : (
              <>
                <Globe className="w-3.5 h-3.5" />
                Publish
              </>
            )}
          </button>

          <Link
            href={`${BASE}/vehicles/${vehicle.id}/edit`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit
          </Link>

          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirmDeleteOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          {/* Gallery */}
          <div className="space-y-3">
            <div className="relative h-72 sm:h-105 w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-2xs">
              {currentImage ? (
                <Image
                  src={currentImage}
                  alt={vehicle.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  unoptimized
                  onError={() =>
                    setBrokenImages((prev) => ({ ...prev, [activeImageIdx]: true }))
                  }
                  className="object-cover"
                />
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center gap-2 text-slate-400">
                  <Car className="w-12 h-12" />
                  <span className="text-xs font-medium">No photo available</span>
                </div>
              )}

              {vehicle.images.length > 0 && (
                <span className="absolute bottom-3 right-3 rounded-full bg-slate-950/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                  {activeImageIdx + 1} / {vehicle.images.length}
                </span>
              )}
            </div>

            {vehicle.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {vehicle.images.map((src, i) => (
                  <button
                    key={`${src.slice(0, 20)}-${i}`}
                    type="button"
                    onClick={() => setActiveImageIdx(i)}
                    className={`relative w-24 h-16 rounded-xl overflow-hidden border shrink-0 cursor-pointer transition-all ${
                      i === activeImageIdx
                        ? "border-blue-600 ring-2 ring-blue-500/30"
                        : "border-slate-200 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={src}
                      alt={`${vehicle.title} view ${i + 1}`}
                      fill
                      sizes="96px"
                      unoptimized
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description & Features */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-6">
            <div>
              <h2 className="text-sm font-bold text-slate-900 mb-2">
                About this Vehicle
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {vehicle.description}
              </p>
            </div>

            {vehicle.features.length > 0 && (
              <div className="pt-5 border-t border-slate-100">
                <h2 className="text-sm font-bold text-slate-900 mb-3">
                  Included Features
                </h2>
                <div className="flex flex-wrap gap-2">
                  {vehicle.features.map((feat) => (
                    <span
                      key={feat}
                      className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-700"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Column */}
        <div className="space-y-5 lg:sticky lg:top-6">
          <div className="relative overflow-hidden bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
            <span className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-blue-600 to-indigo-500" />

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Daily Rental Rate
              </p>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                  ${vehicle.dailyPrice}
                </span>
                <span className="text-sm text-slate-500">/ day</span>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-100 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 inline-flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-slate-400" />
                  Security Deposit
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  ${vehicle.securityDeposit}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 inline-flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  Rating
                </span>
                <span className="font-semibold text-slate-900">
                  {vehicle.ratingCount > 0
                    ? `${vehicle.ratingAvg.toFixed(1)} (${vehicle.ratingCount})`
                    : "New listing"}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Specifications</h2>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                <p className="text-slate-400">Brand / Model</p>
                <p className="font-semibold text-slate-800 mt-0.5 truncate">
                  {vehicle.brand} {vehicle.model}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
                <p className="text-slate-400">Year / Category</p>
                <p className="font-semibold text-slate-800 mt-0.5 truncate">
                  {vehicle.year} • {vehicle.category}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-100 flex items-center gap-2">
                <Users className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <p className="text-slate-400">Seats</p>
                  <p className="font-semibold text-slate-800">{vehicle.seats}</p>
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-100 flex items-center gap-2">
                <Gauge className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <p className="text-slate-400">Transmission</p>
                  <p className="font-semibold text-slate-800">
                    {vehicle.transmission}
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-100 flex items-center gap-2 col-span-2">
                <Fuel className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <p className="text-slate-400">Fuel Type</p>
                  <p className="font-semibold text-slate-800">
                    {vehicle.fuelType}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {vehicle.owner && (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-3">
              <h2 className="text-sm font-bold text-slate-900">Owner Info</h2>
              <div className="space-y-2 text-xs text-slate-600">
                <p className="font-semibold text-slate-900">
                  {vehicle.owner.name}
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {vehicle.owner.email}
                </p>
                {vehicle.owner.phone && (
                  <p className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    {vehicle.owner.phone}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDeleteOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-2xs flex items-center justify-center p-4"
          onClick={() => setConfirmDeleteOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-rose-200/80 w-full max-w-md overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="block h-1 w-full bg-linear-to-r from-rose-500 to-amber-500" />
            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200/80 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Delete Vehicle Listing
                    </h3>
                    <p className="text-xs text-slate-500">
                      This action cannot be undone.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteOpen(false)}
                  aria-label="Close modal"
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Are you sure you want to permanently remove{" "}
                <span className="font-semibold text-slate-900">
                  {vehicle.title}
                </span>{" "}
                ({vehicle.registrationNo})?
              </p>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmDeleteOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleDelete()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                >
                  {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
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
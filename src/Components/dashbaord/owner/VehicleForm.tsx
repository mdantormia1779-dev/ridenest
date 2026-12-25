"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Upload, X, Loader2 } from "lucide-react";
import { Vehicle, VehicleStatus } from "./types/owner";
import { getStoredToken } from "@/lib/auth-storage";
import {
  createVehicleApi,
  updateVehicleApi,
  VehicleApiPayload,
} from "@/services/vehicles.service";

const ALL_FEATURES = [
  "GPS Navigation",
  "Bluetooth Audio",
  "Air Conditioning (AC)",
  "Panoramic Sunroof",
  "Backup Camera",
  "Autopilot / ADAS",
  "Heated Seats",
  "All-Wheel Drive",
];

type FuelType = Vehicle["fuelType"];

interface VehicleFormProps {
  initialData?: Partial<Vehicle> & {
    id?: string;
    registrationNo?: string;
    seats?: number;
    securityDeposit?: number;
    isPublished?: boolean;
  };
  mode: "create" | "edit";
  redirectTo?: string;
  onSuccess?: (vehicle: unknown) => void;
  onSubmit?: (
    payload: Omit<Vehicle, "id" | "trips" | "rating" | "reviewsCount">
  ) => void;
  onDelete?: () => void;
  onTogglePublish?: () => void;
}

function normalizeFuelType(value?: string): FuelType {
  if (
    value === "Electric" ||
    value === "Hybrid" ||
    value === "Petrol" ||
    value === "Diesel"
  ) {
    return value;
  }
  return "Electric";
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}

export default function VehicleForm({
  initialData,
  mode,
  redirectTo = "/dashboard/owner/vehicles",
  onSuccess,
  onSubmit,
  onDelete,
  onTogglePublish,
}: VehicleFormProps) {
  const router = useRouter();

  const [name, setName] = useState(initialData?.name ?? "");
  const [brand, setBrand] = useState(initialData?.brand ?? "");
  const [model, setModel] = useState(initialData?.model ?? "");
  const [year, setYear] = useState<number>(initialData?.year ?? 2024);
  const [category, setCategory] = useState(initialData?.category ?? "SEDAN");
  const [registrationInfo, setRegistrationInfo] = useState(
    initialData?.registrationNo ?? initialData?.registrationInfo ?? ""
  );
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [dailyPrice, setDailyPrice] = useState<number>(
    initialData?.dailyPrice ?? 100
  );
  const [securityDeposit, setSecurityDeposit] = useState<number>(
    initialData?.securityDeposit ?? 0
  );
  const [location, setLocation] = useState(initialData?.location ?? "");
  const [transmission, setTransmission] = useState<"Automatic" | "Manual">(
    initialData?.transmission ?? "Automatic"
  );
  const [fuelType, setFuelType] = useState<FuelType>(
    normalizeFuelType(initialData?.fuelType)
  );
  const [seatingCapacity, setSeatingCapacity] = useState<number>(
    initialData?.seats ?? initialData?.seatingCapacity ?? 5
  );
  const [features, setFeatures] = useState<string[]>(
    initialData?.features ?? ["GPS Navigation"]
  );
  const [images, setImages] = useState<string[]>(initialData?.images ?? []);
  const [status, setStatus] = useState<VehicleStatus>(
    initialData?.status ?? "Available"
  );
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const toggleFeature = (feat: string) => {
    setFeatures((prev) =>
      prev.includes(feat) ? prev.filter((f) => f !== feat) : [...prev, feat]
    );
  };

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setFeedback(null);
    try {
      const converted = await Promise.all(
        Array.from(files).map((file) => fileToDataUrl(file))
      );
      setImages((prev) => [...prev, ...converted.filter(Boolean)]);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Image upload failed.",
      });
    } finally {
      e.target.value = "";
    }
  };

  const removeImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const token = getStoredToken();
    if (!token) {
      setFeedback({
        type: "error",
        text: "Session expired. Please sign in again.",
      });
      return;
    }

    const normalizedFuel: FuelType = normalizeFuelType(fuelType);

    const payload: VehicleApiPayload = {
      title: name.trim(),
      brand: brand.trim(),
      model: model.trim(),
      year: Number(year),
      category: category.trim().toUpperCase(),
      registrationNo: registrationInfo.trim().toUpperCase(),
      description: description.trim(),
      dailyPrice: Number(dailyPrice),
      securityDeposit: Number(securityDeposit) || 0,
      location: location.trim(),
      transmission,
      fuelType: normalizedFuel,
      seats: Number(seatingCapacity),
      features,
      images,
      isPublished: status !== "Unpublished",
    };

    setSubmitting(true);
    try {
      let savedVehicle: unknown;
      if (mode === "edit" && initialData?.id) {
        savedVehicle = await updateVehicleApi(token, initialData.id, payload);
      } else {
        savedVehicle = await createVehicleApi(token, payload);
      }

      setFeedback({
        type: "success",
        text:
          mode === "create"
            ? "Vehicle submitted for admin review."
            : "Vehicle changes saved.",
      });

      onSuccess?.(savedVehicle);
      onSubmit?.({
        name: payload.title,
        brand: payload.brand,
        model: payload.model,
        year: payload.year,
        category: payload.category,
        registrationInfo: payload.registrationNo,
        description: payload.description,
        dailyPrice: payload.dailyPrice,
        location: payload.location,
        transmission: payload.transmission,
        fuelType: normalizedFuel,
        seatingCapacity: payload.seats,
        features: payload.features,
        images: payload.images,
        status,
      });

      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save vehicle.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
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

      <div className="bg-white p-6 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Vehicle Name
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Brand
          </label>
          <input
            required
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Model
          </label>
          <input
            required
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Manufacturing Year
          </label>
          <input
            type="number"
            required
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          >
            <option value="SEDAN">SEDAN</option>
            <option value="SUV">SUV</option>
            <option value="EV">EV</option>
            <option value="HATCHBACK">HATCHBACK</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Registration No
          </label>
          <input
            required
            value={registrationInfo}
            onChange={(e) => setRegistrationInfo(e.target.value)}
            placeholder="DHA-GA-44-1920"
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Daily Rental Price ($)
          </label>
          <input
            type="number"
            required
            min={1}
            value={dailyPrice}
            onChange={(e) => setDailyPrice(Number(e.target.value))}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Security Deposit ($)
          </label>
          <input
            type="number"
            min={0}
            value={securityDeposit}
            onChange={(e) => setSecurityDeposit(Number(e.target.value))}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Location
          </label>
          <input
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Seating Capacity
          </label>
          <input
            type="number"
            required
            min={1}
            value={seatingCapacity}
            onChange={(e) => setSeatingCapacity(Number(e.target.value))}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Transmission
          </label>
          <select
            value={transmission}
            onChange={(e) =>
              setTransmission(e.target.value as "Automatic" | "Manual")
            }
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          >
            <option value="Automatic">Automatic</option>
            <option value="Manual">Manual</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Fuel Type
          </label>
          <select
            value={fuelType}
            onChange={(e) => setFuelType(normalizeFuelType(e.target.value))}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          >
            <option value="Electric">Electric</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Petrol">Petrol</option>
            <option value="Diesel">Diesel</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Availability Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as VehicleStatus)}
            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
          >
            <option value="Available">Available</option>
            <option value="Rented">Rented</option>
            <option value="Unpublished">Unpublished</option>
          </select>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-4">
        <div className="flex flex-wrap gap-2">
          {ALL_FEATURES.map((feat) => {
            const selected = features.includes(feat);
            return (
              <button
                key={feat}
                type="button"
                onClick={() => toggleFeature(feat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  selected
                    ? "bg-blue-50 border-blue-500 text-blue-700"
                    : "border-slate-200 text-slate-600"
                }`}
              >
                {feat}
              </button>
            );
          })}
        </div>

        <textarea
          rows={3}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Vehicle description..."
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
        />

        <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl p-6 cursor-pointer hover:bg-slate-50">
          <Upload className="w-5 h-5 text-slate-400 mb-1" />
          <span className="text-sm text-slate-600">
            Upload multiple vehicle images
          </span>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleFiles}
            className="hidden"
          />
        </label>

        {images.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {images.map((src, idx) => (
              <div
                key={`${src.slice(0, 24)}-${idx}`}
                className="relative w-28 h-20 rounded-lg overflow-hidden border"
              >
                <Image
                  src={src}
                  alt={`Vehicle preview ${idx + 1}`}
                  fill
                  sizes="112px"
                  unoptimized
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="absolute top-1 right-1 z-10 bg-black/60 text-white p-0.5 rounded cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div>
          {mode === "edit" && onDelete && (
            <button
              type="button"
              disabled={submitting}
              onClick={onDelete}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
            >
              Delete Vehicle
            </button>
          )}
        </div>
        <div className="flex items-center gap-3">
          {mode === "edit" && onTogglePublish && (
            <button
              type="button"
              disabled={submitting}
              onClick={onTogglePublish}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 text-slate-700 disabled:opacity-50 cursor-pointer"
            >
              {status === "Unpublished" ? "Publish" : "Unpublish"}
            </button>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting
              ? "Saving..."
              : mode === "create"
              ? "Publish Vehicle"
              : "Save Changes"}
          </button>
        </div>
      </div>
    </form>
  );
}
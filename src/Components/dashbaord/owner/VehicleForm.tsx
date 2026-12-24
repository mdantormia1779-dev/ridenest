"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Upload, X } from "lucide-react";
import { Vehicle, VehicleStatus } from "./types/owner";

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

interface VehicleFormProps {
  initialData?: Partial<Vehicle>;
  mode: "create" | "edit";
  onSubmit: (payload: Omit<Vehicle, "id" | "trips" | "rating" | "reviewsCount">) => void;
  onDelete?: () => void;
  onTogglePublish?: () => void;
}

export default function VehicleForm({
  initialData,
  mode,
  onSubmit,
  onDelete,
  onTogglePublish,
}: VehicleFormProps) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [brand, setBrand] = useState(initialData?.brand ?? "");
  const [model, setModel] = useState(initialData?.model ?? "");
  const [year, setYear] = useState<number>(initialData?.year ?? 2024);
  const [category, setCategory] = useState(initialData?.category ?? "Sedan");
  const [registrationInfo, setRegistrationInfo] = useState(initialData?.registrationInfo ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [dailyPrice, setDailyPrice] = useState<number>(initialData?.dailyPrice ?? 100);
  const [location, setLocation] = useState(initialData?.location ?? "");
  const [transmission, setTransmission] = useState<"Automatic" | "Manual">(
    initialData?.transmission ?? "Automatic"
  );
  const [fuelType, setFuelType] = useState<"Electric" | "Hybrid" | "Petrol" | "Diesel">(
    initialData?.fuelType ?? "Electric"
  );
  const [seatingCapacity, setSeatingCapacity] = useState<number>(initialData?.seatingCapacity ?? 5);
  const [features, setFeatures] = useState<string[]>(initialData?.features ?? ["GPS Navigation"]);
  const [images, setImages] = useState<string[]>(initialData?.images ?? []);
  const [status, setStatus] = useState<VehicleStatus>(initialData?.status ?? "Available");

  const toggleFeature = (feat: string) => {
    setFeatures((prev) =>
      prev.includes(feat) ? prev.filter((f) => f !== feat) : [...prev, feat]
    );
  };

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const urls = Array.from(files).map((file) => URL.createObjectURL(file));
    setImages((prev) => [...prev, ...urls]);
  };

  const removeImage = (idx: number) => {
    setImages((prev) => {
      const target = prev[idx];
      if (target?.startsWith("blob:")) {
        URL.revokeObjectURL(target);
      }
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      brand,
      model,
      year,
      category,
      registrationInfo,
      description,
      dailyPrice,
      location,
      transmission,
      fuelType,
      seatingCapacity,
      features,
      images,
      status,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-white p-6 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Vehicle Name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Brand</label>
          <input required value={brand} onChange={(e) => setBrand(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Model</label>
          <input required value={model} onChange={(e) => setModel(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Manufacturing Year</label>
          <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
          <input value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Registration Information</label>
          <input value={registrationInfo} onChange={(e) => setRegistrationInfo(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Daily Rental Price ($)</label>
          <input type="number" value={dailyPrice} onChange={(e) => setDailyPrice(Number(e.target.value))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Location</label>
          <input value={location} onChange={(e) => setLocation(e.target.value)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Seating Capacity</label>
          <input type="number" value={seatingCapacity} onChange={(e) => setSeatingCapacity(Number(e.target.value))} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Transmission</label>
          <select value={transmission} onChange={(e) => setTransmission(e.target.value as "Automatic" | "Manual")} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
            <option value="Automatic">Automatic</option>
            <option value="Manual">Manual</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Fuel Type</label>
          <select value={fuelType} onChange={(e) => setFuelType(e.target.value as Vehicle["fuelType"])} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
            <option value="Electric">Electric</option>
            <option value="Hybrid">Hybrid</option>
            <option value="Petrol">Petrol</option>
            <option value="Diesel">Diesel</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Availability Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value as VehicleStatus)} className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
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
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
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
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Vehicle description..."
          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm"
        />

        <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl p-6 cursor-pointer hover:bg-slate-50">
          <Upload className="w-5 h-5 text-slate-400 mb-1" />
          <span className="text-sm text-slate-600">Upload multiple vehicle images</span>
          <input type="file" multiple accept="image/*" onChange={handleFiles} className="hidden" />
        </label>

        {images.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {images.map((src, idx) => (
              <div key={`${src}-${idx}`} className="relative w-28 h-20 rounded-lg overflow-hidden border">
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
                  className="absolute top-1 right-1 z-10 bg-black/60 text-white p-0.5 rounded"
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
              onClick={onDelete}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-red-200 text-red-600 hover:bg-red-50"
            >
              Delete Vehicle
            </button>
          )}
        </div>
        <div className="flex items-center gap-3">
          {mode === "edit" && onTogglePublish && (
            <button
              type="button"
              onClick={onTogglePublish}
              className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 text-slate-700"
            >
              {status === "Unpublished" ? "Publish" : "Unpublish"}
            </button>
          )}
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700"
          >
            {mode === "create" ? "Publish Vehicle" : "Save Changes"}
          </button>
        </div>
      </div>
    </form>
  );
}
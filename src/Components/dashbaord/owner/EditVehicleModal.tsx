"use client";

import React, { useEffect, useState } from "react";
import { X, Loader2, Save } from "lucide-react";
import { Vehicle } from "@/Components/dashbaord/owner/types/owner";
import { getStoredToken } from "@/lib/auth-storage";
import { updateVehicleApi } from "@/services/vehicles.service";

interface EditVehicleModalProps {
  vehicle: Vehicle | null;
  onClose: () => void;
  onSaved: (updated: Vehicle) => void;
}

interface EditFormState {
  title: string;
  brand: string;
  model: string;
  year: string;
  category: string;
  registrationNo: string;
  dailyPrice: string;
  location: string;
  transmission: "Automatic" | "Manual";
  fuelType: Vehicle["fuelType"];
  seats: string;
  description: string;
  featuresText: string;
  isPublished: boolean;
}

function createInitialForm(vehicle: Vehicle): EditFormState {
  return {
    title: vehicle.name,
    brand: vehicle.brand,
    model: vehicle.model,
    year: String(vehicle.year || 2024),
    category: vehicle.category || "SEDAN",
    registrationNo: vehicle.registrationInfo || "",
    dailyPrice: String(vehicle.dailyPrice ?? 0),
    location: vehicle.location === "—" ? "" : vehicle.location,
    transmission: vehicle.transmission === "Manual" ? "Manual" : "Automatic",
    fuelType: vehicle.fuelType,
    seats: String(vehicle.seatingCapacity || 5),
    description: vehicle.description || "",
    featuresText: (vehicle.features || []).join(", "),
    isPublished: vehicle.status !== "Unpublished",
  };
}

export default function EditVehicleModal({
  vehicle,
  onClose,
  onSaved,
}: EditVehicleModalProps) {
  if (!vehicle) return null;

  return (
    <EditVehicleModalInner
      key={vehicle.id}
      vehicle={vehicle}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}

function EditVehicleModalInner({
  vehicle,
  onClose,
  onSaved,
}: {
  vehicle: Vehicle;
  onClose: () => void;
  onSaved: (updated: Vehicle) => void;
}) {
  const [form, setForm] = useState<EditFormState>(() =>
    createInitialForm(vehicle)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [saving, onClose]);

  const updateField = <K extends keyof EditFormState>(
    key: K,
    value: EditFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = getStoredToken();
    if (!token) {
      setError("Session expired. Please sign in again.");
      return;
    }

    const parsedPrice = Number(form.dailyPrice);
    const parsedYear = Number(form.year);
    const parsedSeats = Number(form.seats);

    if (!form.title.trim()) {
      setError("Vehicle title is required.");
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setError("Daily price must be greater than 0.");
      return;
    }

    setSaving(true);
    setError(null);

    const payload = {
      title: form.title.trim(),
      brand: form.brand.trim(),
      model: form.model.trim(),
      year: Number.isNaN(parsedYear) ? vehicle.year : parsedYear,
      category: form.category.trim() || "SEDAN",
      registrationNo: form.registrationNo.trim(),
      dailyPrice: parsedPrice,
      location: form.location.trim(),
      transmission: form.transmission,
      fuelType: form.fuelType,
      seats: Number.isNaN(parsedSeats) ? vehicle.seatingCapacity : parsedSeats,
      description: form.description.trim(),
      features: form.featuresText
        .split(",")
        .map((f) => f.trim())
        .filter(Boolean),
      isPublished: form.isPublished,
    };

    try {
      await updateVehicleApi(token, vehicle.id, payload);

      const updatedVehicle: Vehicle = {
        ...vehicle,
        name: payload.title,
        brand: payload.brand,
        model: payload.model,
        year: payload.year,
        category: payload.category,
        registrationInfo: payload.registrationNo,
        dailyPrice: payload.dailyPrice,
        location: payload.location || "—",
        transmission: payload.transmission,
        fuelType: payload.fuelType,
        seatingCapacity: payload.seats,
        description: payload.description,
        features: payload.features,
        status:
          vehicle.status === "Rented"
            ? "Rented"
            : form.isPublished
            ? "Available"
            : "Unpublished",
      };

      window.dispatchEvent(new Event("ridenest:vehicles-updated"));
      onSaved(updatedVehicle);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update vehicle."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-2xs flex items-center justify-center p-4"
      onClick={() => !saving && onClose()}
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 shrink-0">
          <div>
            <h2 className="text-base font-bold text-slate-900">Edit Vehicle</h2>
            <p className="text-xs text-slate-500">
              Update pricing, specifications, and listing visibility.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Vehicle Title
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Brand
              </label>
              <input
                type="text"
                value={form.brand}
                onChange={(e) => updateField("brand", e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Model
              </label>
              <input
                type="text"
                value={form.model}
                onChange={(e) => updateField("model", e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Year
              </label>
              <input
                type="number"
                value={form.year}
                onChange={(e) => updateField("year", e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category
              </label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => updateField("category", e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Registration / Plate No.
              </label>
              <input
                type="text"
                value={form.registrationNo}
                onChange={(e) => updateField("registrationNo", e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Daily Price ($)
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                value={form.dailyPrice}
                onChange={(e) => updateField("dailyPrice", e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Location
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => updateField("location", e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Seats
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={form.seats}
                onChange={(e) => updateField("seats", e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Transmission
              </label>
              <select
                value={form.transmission}
                onChange={(e) =>
                  updateField(
                    "transmission",
                    e.target.value === "Manual" ? "Manual" : "Automatic"
                  )
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Automatic">Automatic</option>
                <option value="Manual">Manual</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Fuel Type
              </label>
              <select
                value={form.fuelType}
                onChange={(e) =>
                  updateField("fuelType", e.target.value as Vehicle["fuelType"])
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Electric">Electric</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Features (comma separated)
              </label>
              <input
                type="text"
                value={form.featuresText}
                onChange={(e) => updateField("featuresText", e.target.value)}
                placeholder="GPS, AC, Bluetooth, Backup Camera"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Description
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {vehicle.status !== "Rented" && (
              <div className="sm:col-span-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => updateField("isPublished", e.target.checked)}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Publish listing immediately
                </label>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
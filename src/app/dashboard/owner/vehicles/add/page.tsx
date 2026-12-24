"use client";
import VehicleForm from "@/Components/dashbaord/owner/VehicleForm";
import { useRouter } from "next/navigation";

export default function AddVehiclePage() {
  const router = useRouter();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Add New Vehicle</h1>
        <p className="text-sm text-slate-500">List a new vehicle to your fleet.</p>
      </div>
      <VehicleForm
        mode="create"
        onSubmit={(data) => {
          console.log("Created vehicle:", data);
          router.push("/owner/vehicles");
        }}
      />
    </div>
  );
}
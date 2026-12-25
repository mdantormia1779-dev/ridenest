import type { Vehicle } from "@/Components/dashbaord/owner/types/owner";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000";

export type VehicleRecord = Vehicle & { id?: string; _id?: string };

export interface VehicleApiPayload {
  title: string;
  brand: string;
  model: string;
  year: number;
  category: string;
  registrationNo: string;
  description: string;
  dailyPrice: number;
  securityDeposit?: number;
  location: string;
  transmission: "Automatic" | "Manual";
  fuelType: string;
  seats: number;
  features: string[];
  images: string[];
  isPublished?: boolean;
}

interface VehicleApiResponse {
  success?: boolean;
  message?: string;
  vehicle?: VehicleRecord | null;
  data?:
    | (VehicleRecord & {
        vehicle?: VehicleRecord | null;
        vehicles?: unknown[];
      })
    | unknown[]
    | null;
  vehicles?: unknown[];
}

async function parseJsonSafe(res: Response): Promise<VehicleApiResponse> {
  try {
    return (await res.json()) as VehicleApiResponse;
  } catch {
    return {};
  }
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 12000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error(
        "Request timed out. Please check if the API server is running."
      );
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function extractVehicleRecord(data: VehicleApiResponse): unknown {
  if (data.vehicle && typeof data.vehicle === "object") {
    return data.vehicle;
  }
  if (data.data && !Array.isArray(data.data) && typeof data.data === "object") {
    if (data.data.vehicle && typeof data.data.vehicle === "object") {
      return data.data.vehicle;
    }
    return data.data;
  }
  return data;
}

function extractVehicleList(data: VehicleApiResponse): unknown[] {
  if (Array.isArray(data.vehicles)) return data.vehicles;
  if (Array.isArray(data.data)) return data.data;
  if (
    data.data &&
    !Array.isArray(data.data) &&
    typeof data.data === "object" &&
    Array.isArray(data.data.vehicles)
  ) {
    return data.data.vehicles;
  }
  return [];
}

export async function createVehicleApi(
  token: string,
  payload: VehicleApiPayload
): Promise<unknown> {
  const res = await fetchWithTimeout(`${API_BASE}/api/vehicles`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.message || "Failed to create vehicle.");
  }
  return extractVehicleRecord(data);
}

export async function updateVehicleApi(
  token: string,
  vehicleId: string,
  payload: Partial<VehicleApiPayload>
): Promise<unknown> {
  const res = await fetchWithTimeout(`${API_BASE}/api/vehicles/${vehicleId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.message || "Failed to update vehicle.");
  }
  return extractVehicleRecord(data);
}

export async function fetchMyVehicles(token: string): Promise<unknown[]> {
  const res = await fetchWithTimeout(`${API_BASE}/api/vehicles/mine`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.message || "Failed to load vehicles.");
  }

  return extractVehicleList(data);
}

export async function deleteVehicleApi(
  token: string,
  vehicleId: string
): Promise<VehicleApiResponse> {
  const res = await fetchWithTimeout(`${API_BASE}/api/vehicles/${vehicleId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.message || "Failed to delete vehicle.");
  }
  return data;
}

export async function fetchAdminVehicles(
  token: string,
  params?: { status?: string; search?: string }
): Promise<unknown[]> {
  const qs = new URLSearchParams();
  if (params?.status && params.status !== "ALL") {
    qs.set("status", params.status.toUpperCase());
  }
  if (params?.search?.trim()) {
    qs.set("search", params.search.trim());
  }

  const query = qs.toString();
  const res = await fetchWithTimeout(
    `${API_BASE}/api/admin/vehicles${query ? `?${query}` : ""}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    }
  );

  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.message || "Failed to load admin vehicles.");
  }

  return extractVehicleList(data);
}

export async function updateAdminVehicleStatusApi(
  token: string,
  vehicleId: string,
  status: "PENDING" | "APPROVED" | "REJECTED"
): Promise<unknown> {
  const res = await fetchWithTimeout(
    `${API_BASE}/api/admin/vehicles/${vehicleId}/status`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    }
  );

  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.message || "Failed to update vehicle status.");
  }
  return extractVehicleRecord(data);
}

export async function deleteAdminVehicleApi(
  token: string,
  vehicleId: string
): Promise<VehicleApiResponse> {
  const res = await fetchWithTimeout(
    `${API_BASE}/api/admin/vehicles/${vehicleId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.message || "Failed to delete vehicle.");
  }
  return data;
}

export async function fetchVehicleById(
  token: string,
  vehicleId: string
): Promise<unknown> {
  const res = await fetchWithTimeout(`${API_BASE}/api/vehicles/${vehicleId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(data.message || "Failed to load vehicle details.");
  }

  return extractVehicleRecord(data);
}
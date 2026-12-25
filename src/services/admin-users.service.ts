import { AdminUser, UserRole } from "@/Components/dashbaord/admin/types/driveshare";

const RAW_API_BASE = process.env.NEXT_PUBLIC_API_URL || "";
const API_BASE = RAW_API_BASE.replace(/\/+$/, "");

function buildAdminUsersUrl(path = ""): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (!API_BASE) {
    return `/api/admin/users${path ? normalizedPath : ""}`;
  }
  if (API_BASE.endsWith("/api/admin")) {
    return `${API_BASE}/users${path ? normalizedPath : ""}`;
  }
  return `${API_BASE}/api/admin/users${path ? normalizedPath : ""}`;
}

async function parseError(res: Response, fallback: string): Promise<string> {
  const text = await res.text().catch(() => "");
  if (!text) return fallback;

  try {
    const data = JSON.parse(text) as { message?: string; error?: string };
    return data?.message || data?.error || fallback;
  } catch {
    return text.trim() || fallback;
  }
}

export async function fetchAdminUsers(
  token: string,
  params?: { role?: UserRole; search?: string }
): Promise<AdminUser[]> {
  const qs = new URLSearchParams();
  if (params?.role) qs.set("role", params.role);
  if (params?.search) qs.set("search", params.search);

  const queryString = qs.toString();
  const res = await fetch(
    `${buildAdminUsersUrl()}${queryString ? `?${queryString}` : ""}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    throw new Error(await parseError(res, "Failed to load users."));
  }

  const data = await res.json();
  return Array.isArray(data) ? data : data.users ?? data.data ?? [];
}

export async function updateAdminUserRole(
  token: string,
  userId: string,
  role: UserRole
): Promise<AdminUser | void> {
  const res = await fetch(buildAdminUsersUrl(`/${encodeURIComponent(userId)}/role`), {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ role }),
  });

  if (!res.ok) {
    throw new Error(await parseError(res, "Failed to update user role."));
  }

  const data = await res.json().catch(() => null);
  return data?.user ?? data?.data ?? undefined;
}

export async function updateAdminUserStatus(
  token: string,
  userId: string,
  status: "Active" | "Blocked"
): Promise<AdminUser | void> {
  const res = await fetch(buildAdminUsersUrl(`/${encodeURIComponent(userId)}/status`), {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  });

  if (!res.ok) {
    throw new Error(await parseError(res, "Failed to update user status."));
  }

  const data = await res.json().catch(() => null);
  return data?.user ?? data?.data ?? undefined;
}

export async function deleteAdminUser(token: string, id: string): Promise<void> {
  const res = await fetch(buildAdminUsersUrl(`/${encodeURIComponent(id)}`), {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    throw new Error(await parseError(res, "Failed to delete user."));
  }
}
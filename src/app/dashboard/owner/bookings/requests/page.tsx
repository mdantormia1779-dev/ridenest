"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000";

type BookingStatusApi =
  | "PENDING"
  | "PAID"
  | "APPROVED"
  | "ACTIVE"
  | "COMPLETED"
  | "CANCELLED"
  | "REJECTED";

type PaymentStatusApi = "UNPAID" | "PAID" | "FAILED" | "REFUNDED";

interface ApiBookingItem {
  id: string;
  status: string;
  paymentStatus: string;
  pickupDate: string;
  returnDate: string;
  pickupLocation?: string | null;
  days?: number | null;
  dailyPrice?: number | null;
  subtotal?: number | null;
  fees?: number | null;
  deposit?: number | null;
  totalAmount?: number | null;
  transactionId?: string | null;
  customer?: { name?: string | null; email?: string | null; phone?: string | null } | null;
  vehicle?: {
    title?: string | null;
    name?: string | null;
    registrationNo?: string | null;
    location?: string | null;
  } | null;
  customerName?: string;
  vehicleName?: string;
  startDate?: string;
  endDate?: string;
}

function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;

  const keys = ["token", "accessToken", "authToken", "ridenest_token"];
  for (const key of keys) {
    const localVal = window.localStorage.getItem(key);
    if (localVal && localVal.trim() && localVal !== "null" && localVal !== "undefined") {
      return localVal.trim();
    }
    const sessionVal = window.sessionStorage.getItem(key);
    if (sessionVal && sessionVal.trim() && sessionVal !== "null" && sessionVal !== "undefined") {
      return sessionVal.trim();
    }
  }

  for (const storage of [window.localStorage, window.sessionStorage]) {
    for (const key of ["user", "currentUser", "authUser"]) {
      const raw = storage.getItem(key);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw) as Record<string, unknown> | null;
        if (parsed && typeof parsed.token === "string" && parsed.token.trim()) {
          return parsed.token.trim();
        }
        if (parsed && (parsed.id || parsed._id || parsed.email)) {
          return "cookie-session";
        }
      } catch {
        // Ignore malformed JSON
      }
    }
  }

  return null;
}

function formatDate(value?: string, includeYear = false): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(includeYear ? { year: "numeric" } : {}),
  });
}

function formatMoney(amount?: number | null): string {
  if (typeof amount !== "number" || Number.isNaN(amount)) return "—";
  return `৳${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function normalizeStatus(status?: string): BookingStatusApi {
  const upper = String(status || "PENDING").toUpperCase();
  const valid: BookingStatusApi[] = [
    "PENDING",
    "PAID",
    "APPROVED",
    "ACTIVE",
    "COMPLETED",
    "CANCELLED",
    "REJECTED",
  ];
  return valid.includes(upper as BookingStatusApi) ? (upper as BookingStatusApi) : "PENDING";
}

function normalizePaymentStatus(status?: string): PaymentStatusApi {
  const upper = String(status || "UNPAID").toUpperCase();
  const valid: PaymentStatusApi[] = ["UNPAID", "PAID", "FAILED", "REFUNDED"];
  return valid.includes(upper as PaymentStatusApi) ? (upper as PaymentStatusApi) : "UNPAID";
}

function statusBadgeClass(status: BookingStatusApi): string {
  switch (status) {
    case "APPROVED":
    case "PAID":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "ACTIVE":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "COMPLETED":
      return "bg-slate-100 text-slate-700 border-slate-200";
    case "REJECTED":
    case "CANCELLED":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

export default function BookingRequestsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<ApiBookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<ApiBookingItem | null>(null);

  const buildHeaders = useCallback((): HeadersInit | null => {
    const token = getAuthToken();
    if (!token) return null;
    const headers: HeadersInit = { "Content-Type": "application/json" };
    if (token !== "cookie-session") {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  }, []);

  const fetchBookings = useCallback(
    async (signal?: AbortSignal) => {
      const headers = buildHeaders();
      if (!headers) {
        router.push("/login?callbackUrl=/owner/bookings");
        return;
      }

      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/bookings?scope=owned`, {
          headers,
          credentials: "include",
          cache: "no-store",
          signal,
        });

        if (signal?.aborted) return;

        if (res.status === 401) {
          router.push("/login?callbackUrl=/owner/bookings");
          return;
        }

        const data = (await res.json().catch(() => ({}))) as {
          success?: boolean;
          message?: string;
          bookings?: ApiBookingItem[];
        };

        if (!res.ok) {
          throw new Error(data.message || "Failed to load booking requests.");
        }

        setError(null);
        setBookings(Array.isArray(data.bookings) ? data.bookings : []);
      } catch (err) {
        if (signal?.aborted || (err instanceof DOMException && err.name === "AbortError")) {
          return;
        }
        setError(err instanceof Error ? err.message : "Unable to load bookings.");
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [buildHeaders, router]
  );

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const run = async () => {
      const headers = buildHeaders();
      if (!headers) {
        router.push("/login?callbackUrl=/owner/bookings");
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/api/bookings?scope=owned`, {
          headers,
          credentials: "include",
          cache: "no-store",
          signal: controller.signal,
        });

        if (!active) return;

        if (res.status === 401) {
          router.push("/login?callbackUrl=/owner/bookings");
          return;
        }

        const data = (await res.json().catch(() => ({}))) as {
          success?: boolean;
          message?: string;
          bookings?: ApiBookingItem[];
        };

        if (!res.ok) {
          throw new Error(data.message || "Failed to load booking requests.");
        }

        setError(null);
        setBookings(Array.isArray(data.bookings) ? data.bookings : []);
      } catch (err) {
        if (!active || (err instanceof DOMException && err.name === "AbortError")) {
          return;
        }
        setError(err instanceof Error ? err.message : "Unable to load bookings.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void run();

    return () => {
      active = false;
      controller.abort();
    };
  }, [buildHeaders, router]);

  useEffect(() => {
    if (!selectedBooking) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedBooking(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedBooking]);

  const updateStatus = async (id: string, status: BookingStatusApi) => {
    const headers = buildHeaders();
    if (!headers) {
      router.push("/login?callbackUrl=/owner/bookings");
      return;
    }

    setError(null);
    setUpdatingId(id);
    try {
      const res = await fetch(`${API_BASE}/api/bookings/${encodeURIComponent(id)}/status`, {
        method: "PATCH",
        headers,
        credentials: "include",
        body: JSON.stringify({ status }),
      });

      if (res.status === 401) {
        router.push("/login?callbackUrl=/owner/bookings");
        return;
      }

      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
        booking?: ApiBookingItem;
      };

      if (!res.ok) {
        throw new Error(data.message || "Failed to update booking status.");
      }

      setBookings((prev) =>
        prev.map((b) => {
          if (b.id !== id) return b;
          const merged = {
            ...b,
            ...(data.booking || {}),
            status: data.booking?.status || status,
          };
          setSelectedBooking((curr) => (curr && curr.id === id ? merged : curr));
          return merged;
        })
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const modalStatus = selectedBooking ? normalizeStatus(selectedBooking.status) : null;
  const modalPayment = selectedBooking
    ? normalizePaymentStatus(selectedBooking.paymentStatus)
    : null;
  const modalBusy = selectedBooking ? updatingId === selectedBooking.id : false;

  return (
    <div className="w-full max-w-full space-y-4 overflow-x-clip">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate">Booking Requests</h1>
        <button
          type="button"
          onClick={() => void fetchBookings()}
          disabled={loading}
          className="px-2.5 py-1 rounded-md border border-slate-200 bg-white text-[11px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer shrink-0"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Mobile / Tablet Card View (prevents horizontal scroller) */}
      <div className="space-y-2.5 md:hidden">
        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
            Loading booking requests...
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
            No booking requests found for your vehicles.
          </div>
        ) : (
          bookings.map((b) => {
            const status = normalizeStatus(b.status);
            const paymentStatus = normalizePaymentStatus(b.paymentStatus);
            const customerName =
              b.customer?.name || b.customerName || b.customer?.email || "Customer";
            const vehicleName =
              b.vehicle?.title || b.vehicle?.name || b.vehicleName || "Vehicle";
            const startLabel = formatDate(b.pickupDate || b.startDate);
            const endLabel = formatDate(b.returnDate || b.endDate);
            const isBusy = updatingId === b.id;

            return (
              <div
                key={b.id}
                className="bg-white rounded-xl border border-slate-200 p-3 space-y-2.5 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{customerName}</p>
                    <p className="text-[11px] text-slate-500 truncate">{vehicleName}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-700">
                      {paymentStatus}
                    </span>
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusBadgeClass(
                        status
                      )}`}
                    >
                      {status}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-600">
                  {startLabel} → {endLabel}
                </p>

                <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSelectedBooking(b)}
                    className="text-blue-600 hover:underline text-[11px] font-medium px-1.5 py-1 cursor-pointer"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    disabled={isBusy || status === "APPROVED" || status === "COMPLETED"}
                    onClick={() => void updateStatus(b.id, "APPROVED")}
                    className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-[11px] cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={isBusy || status === "REJECTED" || status === "COMPLETED"}
                    onClick={() => void updateStatus(b.id, "REJECTED")}
                    className="px-2 py-1 rounded border border-slate-200 hover:bg-slate-50 disabled:opacity-50 text-[11px] cursor-pointer"
                  >
                    Reject
                  </button>
                  {(status === "ACTIVE" || status === "PAID" || status === "APPROVED") && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void updateStatus(b.id, "COMPLETED")}
                      className="px-2 py-1 rounded bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[11px] cursor-pointer"
                    >
                      Complete
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table View (compact, no horizontal scrollbar) */}
      <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full table-fixed text-xs text-left">
          <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase tracking-wider">
            <tr>
              <th className="w-[16%] px-3 py-2.5">Customer</th>
              <th className="w-[18%] px-3 py-2.5">Vehicle</th>
              <th className="w-[14%] px-2.5 py-2.5">Dates</th>
              <th className="w-[10%] px-2 py-2.5">Payment</th>
              <th className="w-[11%] px-2 py-2.5">Status</th>
              <th className="w-[31%] px-3 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-xs text-slate-500">
                  Loading booking requests...
                </td>
              </tr>
            ) : bookings.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-xs text-slate-500">
                  No booking requests found for your vehicles.
                </td>
              </tr>
            ) : (
              bookings.map((b) => {
                const status = normalizeStatus(b.status);
                const paymentStatus = normalizePaymentStatus(b.paymentStatus);
                const customerName =
                  b.customer?.name || b.customerName || b.customer?.email || "Customer";
                const vehicleName =
                  b.vehicle?.title || b.vehicle?.name || b.vehicleName || "Vehicle";
                const startLabel = formatDate(b.pickupDate || b.startDate);
                const endLabel = formatDate(b.returnDate || b.endDate);
                const isBusy = updatingId === b.id;

                return (
                  <tr key={b.id} className="hover:bg-slate-50/60">
                    <td className="px-3 py-2.5 font-medium text-slate-900 truncate" title={customerName}>
                      {customerName}
                    </td>
                    <td className="px-3 py-2.5 text-slate-600 truncate" title={vehicleName}>
                      {vehicleName}
                    </td>
                    <td className="px-2.5 py-2.5 text-slate-600 text-[11px] truncate">
                      {startLabel} → {endLabel}
                    </td>
                    <td className="px-2 py-2.5">
                      <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-700">
                        {paymentStatus}
                      </span>
                    </td>
                    <td className="px-2 py-2.5">
                      <span
                        className={`inline-flex rounded-full border px-1.5 py-0.5 text-[10px] font-medium ${statusBadgeClass(
                          status
                        )}`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedBooking(b)}
                          className="text-blue-600 hover:underline text-[11px] font-medium px-1 cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          disabled={isBusy || status === "APPROVED" || status === "COMPLETED"}
                          onClick={() => void updateStatus(b.id, "APPROVED")}
                          className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-[10px] font-medium cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={isBusy || status === "REJECTED" || status === "COMPLETED"}
                          onClick={() => void updateStatus(b.id, "REJECTED")}
                          className="px-2 py-0.5 rounded border border-slate-200 hover:bg-slate-50 disabled:opacity-50 text-[10px] font-medium cursor-pointer"
                        >
                          Reject
                        </button>
                        {(status === "ACTIVE" || status === "PAID" || status === "APPROVED") && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void updateStatus(b.id, "COMPLETED")}
                            className="px-2 py-0.5 rounded bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[10px] font-medium cursor-pointer"
                          >
                            Complete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && modalStatus && modalPayment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-4"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-100 bg-slate-50/70">
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-slate-900 truncate">Booking Details</h2>
                <p className="text-[10px] text-slate-500 truncate">ID: {selectedBooking.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="rounded-lg px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-200/70 cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="p-4 space-y-3 max-h-[75vh] overflow-y-auto">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-700">
                  Payment: {modalPayment}
                </span>
                <span
                  className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusBadgeClass(
                    modalStatus
                  )}`}
                >
                  Status: {modalStatus}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase">Customer</p>
                  <p className="font-semibold text-slate-900">
                    {selectedBooking.customer?.name || selectedBooking.customerName || "Customer"}
                  </p>
                  <p className="text-[11px] text-slate-500 break-all">
                    {selectedBooking.customer?.email || "—"}
                  </p>
                  {selectedBooking.customer?.phone && (
                    <p className="text-[11px] text-slate-500">{selectedBooking.customer.phone}</p>
                  )}
                </div>

                <div>
                  <p className="text-[10px] text-slate-400 uppercase">Vehicle</p>
                  <p className="font-semibold text-slate-900">
                    {selectedBooking.vehicle?.title ||
                      selectedBooking.vehicle?.name ||
                      selectedBooking.vehicleName ||
                      "Vehicle"}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Reg: {selectedBooking.vehicle?.registrationNo || "—"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-[11px]">
                <div className="rounded-lg border border-slate-100 p-2.5">
                  <p className="text-[10px] text-slate-400">Pickup</p>
                  <p className="font-medium text-slate-800">
                    {formatDate(selectedBooking.pickupDate || selectedBooking.startDate, true)}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-100 p-2.5">
                  <p className="text-[10px] text-slate-400">Return</p>
                  <p className="font-medium text-slate-800">
                    {formatDate(selectedBooking.returnDate || selectedBooking.endDate, true)}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-100 p-3 space-y-1.5 text-[11px]">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Pickup Location</span>
                  <span className="font-medium text-slate-800 text-right">
                    {selectedBooking.pickupLocation || selectedBooking.vehicle?.location || "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Duration</span>
                  <span className="font-medium text-slate-800">
                    {selectedBooking.days ? `${selectedBooking.days} days` : "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-medium text-slate-800">
                    {formatMoney(selectedBooking.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Fees / Deposit</span>
                  <span className="font-medium text-slate-800">
                    {formatMoney(selectedBooking.fees)} / {formatMoney(selectedBooking.deposit)}
                  </span>
                </div>
                <div className="flex justify-between gap-2 pt-1.5 border-t border-slate-100">
                  <span className="font-semibold text-slate-900">Total Amount</span>
                  <span className="font-bold text-slate-900">
                    {formatMoney(selectedBooking.totalAmount)}
                  </span>
                </div>
                {selectedBooking.transactionId && (
                  <div className="flex justify-between gap-2 pt-1">
                    <span className="text-slate-500">Transaction ID</span>
                    <span className="font-mono text-[10px] text-slate-700 break-all">
                      {selectedBooking.transactionId}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-1.5 px-4 py-3 border-t border-slate-100 bg-slate-50/70">
              <button
                type="button"
                disabled={modalBusy || modalStatus === "APPROVED" || modalStatus === "COMPLETED"}
                onClick={() => void updateStatus(selectedBooking.id, "APPROVED")}
                className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-[11px] font-medium cursor-pointer"
              >
                Approve
              </button>
              <button
                type="button"
                disabled={modalBusy || modalStatus === "REJECTED" || modalStatus === "COMPLETED"}
                onClick={() => void updateStatus(selectedBooking.id, "REJECTED")}
                className="px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-[11px] font-medium cursor-pointer"
              >
                Reject
              </button>
              {(modalStatus === "ACTIVE" ||
                modalStatus === "PAID" ||
                modalStatus === "APPROVED") && (
                <button
                  type="button"
                  disabled={modalBusy}
                  onClick={() => void updateStatus(selectedBooking.id, "COMPLETED")}
                  className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[11px] font-medium cursor-pointer"
                >
                  Complete
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
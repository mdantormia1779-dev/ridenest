'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useState } from 'react';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:5000';

const FALLBACK_THUMBNAIL =
  'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=400&q=80';

interface ApiBookingRecord {
  id: string;
  vehicleId: string;
  pickupDate?: string;
  returnDate?: string;
  pickupLocation?: string;
  totalAmount?: number;
  status?: string;
  paymentStatus?: string;
  vehicle?: {
    title?: string | null;
    name?: string | null;
    category?: string | null;
    images?: string[] | null;
  } | null;
}

interface NormalizedHistoryBooking {
  id: string;
  vehicleId: string;
  vehicleName: string;
  vehicleType: string;
  thumbnail: string;
  rentalDates: string;
  pickupLocation: string;
  totalAmount: number;
  bookingStatus: 'Completed' | 'Cancelled';
  paymentStatus: 'Paid' | 'Refunded' | 'Pending';
}

const HISTORY_STATUS_STYLE: Record<string, string> = {
  Completed: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/20',
  Cancelled: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
};

const PAYMENT_BADGE_STYLE: Record<string, string> = {
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Refunded: 'bg-amber-50 text-amber-700 border-amber-200',
  Pending: 'bg-slate-100 text-slate-600 border-slate-200',
};

function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;

  const keys = ['token', 'accessToken', 'authToken', 'ridenest_token'];
  for (const key of keys) {
    const localVal = window.localStorage.getItem(key);
    if (localVal && localVal.trim() && localVal !== 'null' && localVal !== 'undefined') {
      return localVal.trim();
    }
    const sessionVal = window.sessionStorage.getItem(key);
    if (sessionVal && sessionVal.trim() && sessionVal !== 'null' && sessionVal !== 'undefined') {
      return sessionVal.trim();
    }
  }

  for (const storage of [window.localStorage, window.sessionStorage]) {
    for (const key of ['user', 'currentUser', 'authUser']) {
      const raw = storage.getItem(key);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw) as Record<string, unknown> | null;
        if (parsed && typeof parsed.token === 'string' && parsed.token.trim()) {
          return parsed.token.trim();
        }
        if (parsed && (parsed.id || parsed._id || parsed.email)) {
          return 'cookie-session';
        }
      } catch {
        // Ignore malformed JSON
      }
    }
  }

  return null;
}

function formatDateRange(pickupDate?: string, returnDate?: string): string {
  if (!pickupDate || !returnDate) return 'Dates unavailable';
  const start = new Date(pickupDate);
  const end = new Date(returnDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return `${pickupDate} - ${returnDate}`;
  }
  const opts: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  };
  return `${start.toLocaleDateString('en-US', opts)} - ${end.toLocaleDateString('en-US', opts)}`;
}

function normalizeHistoryItem(item: ApiBookingRecord): NormalizedHistoryBooking | null {
  const statusUpper = String(item.status || '').toUpperCase();
  if (
    statusUpper !== 'COMPLETED' &&
    statusUpper !== 'CANCELLED' &&
    statusUpper !== 'REJECTED'
  ) {
    return null;
  }

  const paymentUpper = String(item.paymentStatus || 'UNPAID').toUpperCase();
  const paymentStatus: NormalizedHistoryBooking['paymentStatus'] =
    paymentUpper === 'PAID'
      ? 'Paid'
      : paymentUpper === 'REFUNDED'
      ? 'Refunded'
      : 'Pending';

  const images = Array.isArray(item.vehicle?.images)
    ? item.vehicle.images.filter((img): img is string => typeof img === 'string' && img.trim().length > 0)
    : [];

  return {
    id: item.id,
    vehicleId: item.vehicleId,
    vehicleName: item.vehicle?.title || item.vehicle?.name || 'Vehicle Rental',
    vehicleType: item.vehicle?.category || 'Rental',
    thumbnail: images[0] || FALLBACK_THUMBNAIL,
    rentalDates: formatDateRange(item.pickupDate, item.returnDate),
    pickupLocation: item.pickupLocation || 'Pickup Station',
    totalAmount: Number(item.totalAmount || 0),
    bookingStatus: statusUpper === 'COMPLETED' ? 'Completed' : 'Cancelled',
    paymentStatus,
  };
}

export default function BookingHistoryPage() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<'All' | 'Completed' | 'Cancelled'>('All');
  const [search, setSearch] = useState('');
  const [historyItems, setHistoryItems] = useState<NormalizedHistoryBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const buildHeaders = useCallback((): HeadersInit | null => {
    const token = getAuthToken();
    if (!token) return null;
    const headers: HeadersInit = { 'Content-Type': 'application/json' };
    if (token !== 'cookie-session') {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  }, []);

  const fetchHistory = useCallback(
    async (signal?: AbortSignal) => {
      const headers = buildHeaders();
      if (!headers) {
        router.push('/login?callbackUrl=/dashboard/customer/bookings/history');
        return;
      }

      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/bookings`, {
          headers,
          credentials: 'include',
          cache: 'no-store',
          signal,
        });

        if (signal?.aborted) return;

        if (res.status === 401) {
          router.push('/login?callbackUrl=/dashboard/customer/bookings/history');
          return;
        }

        const data = (await res.json().catch(() => ({}))) as {
          success?: boolean;
          message?: string;
          bookings?: ApiBookingRecord[];
        };

        if (!res.ok) {
          throw new Error(data.message || 'Failed to load booking history.');
        }

        const records = Array.isArray(data.bookings) ? data.bookings : [];
        const normalized = records
          .map(normalizeHistoryItem)
          .filter((item): item is NormalizedHistoryBooking => item !== null);

        setError(null);
        setHistoryItems(normalized);
      } catch (err) {
        if (signal?.aborted || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }
        setError(err instanceof Error ? err.message : 'Unable to load booking history.');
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
        router.push('/login?callbackUrl=/dashboard/customer/bookings/history');
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/api/bookings`, {
          headers,
          credentials: 'include',
          cache: 'no-store',
          signal: controller.signal,
        });

        if (!active) return;

        if (res.status === 401) {
          router.push('/login?callbackUrl=/dashboard/customer/bookings/history');
          return;
        }

        const data = (await res.json().catch(() => ({}))) as {
          success?: boolean;
          message?: string;
          bookings?: ApiBookingRecord[];
        };

        if (!res.ok) {
          throw new Error(data.message || 'Failed to load booking history.');
        }

        const records = Array.isArray(data.bookings) ? data.bookings : [];
        const normalized = records
          .map(normalizeHistoryItem)
          .filter((item): item is NormalizedHistoryBooking => item !== null);

        setError(null);
        setHistoryItems(normalized);
      } catch (err) {
        if (!active || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }
        setError(err instanceof Error ? err.message : 'Unable to load booking history.');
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

  const filteredItems = useMemo(() => {
    return historyItems.filter((item) => {
      const matchesStatus =
        statusFilter === 'All' || item.bookingStatus === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.vehicleName.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.pickupLocation.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [historyItems, statusFilter, search]);

  const totalCompletedSpend = useMemo(
    () =>
      historyItems
        .filter((item) => item.bookingStatus === 'Completed')
        .reduce((sum, item) => sum + item.totalAmount, 0),
    [historyItems]
  );

  const handleExportCsv = () => {
    const headers = [
      'Booking ID',
      'Vehicle',
      'Type',
      'Rental Dates',
      'Location',
      'Status',
      'Payment',
      'Amount',
    ];
    const rows = filteredItems.map((item) => [
      item.id,
      `"${item.vehicleName}"`,
      `"${item.vehicleType}"`,
      `"${item.rentalDates}"`,
      `"${item.pickupLocation}"`,
      item.bookingStatus,
      item.paymentStatus,
      item.totalAmount,
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ridenest-booking-history.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Booking History
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review past trips, refunded cancellations, receipts, and rebook favorite rides.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void fetchHistory()}
            disabled={loading}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-60 px-3.5 py-2.5 text-xs font-semibold text-slate-700 shadow-xs transition-colors cursor-pointer"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredItems.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs transition-colors cursor-pointer"
          >
            <svg
              className="w-4 h-4 text-slate-500"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Past Records</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {historyItems.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Completed Spend</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            ${totalCompletedSpend.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Refunded Cancellations</p>
          <p className="mt-1 text-2xl font-bold text-amber-700">
            {historyItems.filter((i) => i.paymentStatus === 'Refunded').length}
          </p>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {(['All', 'Completed', 'Cancelled'] as const).map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#09111f] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        <div className="w-full md:w-72">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, vehicle, station..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />
        </div>
      </div>

      {/* History Table */}
      {loading ? (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-12 text-center shadow-xs">
          <p className="text-sm font-medium text-slate-600">Loading booking history...</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-12 text-center shadow-xs">
          <p className="text-sm font-semibold text-slate-900">No matching history</p>
          <p className="text-xs text-slate-500 mt-1">
            Try clearing your search query or switching the status tab.
          </p>
        </div>
      ) : (
        <section className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-190">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 pl-6 pr-3">Vehicle</th>
                  <th className="py-3.5 px-3">Rental Dates</th>
                  <th className="py-3.5 px-3">Booking Status</th>
                  <th className="py-3.5 px-3">Payment</th>
                  <th className="py-3.5 px-3">Total</th>
                  <th className="py-3.5 pl-3 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-4 pl-6 pr-3">
                      <div className="flex items-center gap-3.5">
                        <div className="relative h-12 w-18 rounded-xl overflow-hidden bg-slate-100 shrink-0 ring-1 ring-slate-200/70">
                          <Image
                            src={item.thumbnail}
                            alt={item.vehicleName}
                            fill
                            sizes="72px"
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {item.vehicleName}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {item.id} &bull; {item.pickupLocation}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-3">
                      <p className="font-medium text-slate-700">{item.rentalDates}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {item.vehicleType}
                      </p>
                    </td>

                    <td className="py-4 px-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                          HISTORY_STATUS_STYLE[item.bookingStatus] ??
                          'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {item.bookingStatus}
                      </span>
                    </td>

                    <td className="py-4 px-3">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          PAYMENT_BADGE_STYLE[item.paymentStatus] ??
                          'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {item.paymentStatus}
                      </span>
                    </td>

                    <td className="py-4 px-3 font-bold text-slate-900">
                      ${item.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>

                    <td className="py-4 pl-3 pr-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href="/dashboard/payments"
                          className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors"
                        >
                          Receipt
                        </Link>
                        <Link
                          href={`/booking/${item.vehicleId}`}
                          className="rounded-lg bg-blue-600 hover:bg-blue-700 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors"
                        >
                          Rebook
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  UserCheck,
  Users,
  ShieldBan,
  DollarSign,
  Download,
  Eye,
  CheckCircle2,
  X,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Trash2,
  AlertTriangle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { AdminUser } from "@/Components/dashbaord/admin/types/driveshare";
import { getStoredToken } from "@/lib/auth-storage";
import {
  fetchAdminUsers,
  updateAdminUserStatus,
  deleteAdminUser,
} from "@/services/admin-users.service";

type AccountStatus = "Active" | "Blocked" | "Pending";
type StatusFilter = "ALL" | AccountStatus;

interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  totalBookings: number;
  totalSpent: number;
  status: AccountStatus;
  verifiedLicense: boolean;
  joinedAt: string;
  lastBooking: string;
}

type RawCustomerUser = AdminUser & {
  phone?: string | null;
  city?: string | null;
  address?: string | null;
  totalBookings?: number;
  bookingsCount?: number;
  totalSpent?: number;
  spentTotal?: number;
  verifiedLicense?: boolean;
  licenseVerified?: boolean;
  createdAt?: string;
  joinedAt?: string;
  lastBooking?: string | null;
};

const STATUS_STYLE: Record<AccountStatus, string> = {
  Active: "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-600/20",
  Blocked: "bg-rose-500/10 text-rose-700 ring-1 ring-rose-600/20",
  Pending: "bg-amber-500/10 text-amber-700 ring-1 ring-amber-600/20",
};

function normalizeStatus(status?: string): AccountStatus {
  const normalized = (status || "").toUpperCase();
  if (normalized === "BLOCKED" || normalized === "SUSPENDED") return "Blocked";
  if (normalized === "PENDING") return "Pending";
  return "Active";
}

function formatDate(value?: string | null): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toISOString().slice(0, 10);
}

function mapUserToCustomer(u: RawCustomerUser): CustomerRecord {
  const tripsValue =
    typeof u.totalBookings === "number"
      ? u.totalBookings
      : typeof u.bookingsCount === "number"
      ? u.bookingsCount
      : typeof u.tripsOrFleet === "number"
      ? u.tripsOrFleet
      : 0;

  const spentValue =
    typeof u.totalSpent === "number"
      ? u.totalSpent
      : typeof u.spentTotal === "number"
      ? u.spentTotal
      : 0;

  return {
    id: u.id,
    name: u.name || "Unnamed Customer",
    email: u.email || "—",
    phone: u.phone || "—",
    city: u.city || u.address || "—",
    totalBookings: tripsValue,
    totalSpent: spentValue,
    status: normalizeStatus(u.status),
    verifiedLicense: Boolean(u.verifiedLicense ?? u.licenseVerified),
    joinedAt: formatDate(u.joinedAt ?? u.createdAt),
    lastBooking: formatDate(u.lastBooking),
  };
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function CustomerManagementPage() {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selected, setSelected] = useState<CustomerRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CustomerRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let ignore = false;

    const loadCustomers = async () => {
      const token = getStoredToken();
      if (!token) {
        if (!ignore) {
          setLoading(false);
          setFeedback({
            type: "error",
            text: "Please sign in again to view customers.",
          });
        }
        return;
      }

      try {
        const list = await fetchAdminUsers(token, {
          role: "CUSTOMER",
          search: debouncedSearch || undefined,
        });
        if (!ignore) {
          const onlyCustomers = (list as RawCustomerUser[])
            .filter((u) => (u.role || "").toUpperCase() === "CUSTOMER")
            .map(mapUserToCustomer);
          setCustomers(onlyCustomers);
          setFeedback(null);
        }
      } catch (err) {
        if (!ignore) {
          setFeedback({
            type: "error",
            text: err instanceof Error ? err.message : "Failed to load customers.",
          });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    void loadCustomers();

    return () => {
      ignore = true;
    };
  }, [debouncedSearch]);

  const handleRefresh = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setFeedback({
        type: "error",
        text: "Please sign in again to view customers.",
      });
      return;
    }

    setRefreshing(true);
    setFeedback(null);

    try {
      const list = await fetchAdminUsers(token, {
        role: "CUSTOMER",
        search: debouncedSearch || undefined,
      });
      const onlyCustomers = (list as RawCustomerUser[])
        .filter((u) => (u.role || "").toUpperCase() === "CUSTOMER")
        .map(mapUserToCustomer);
      setCustomers(onlyCustomers);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to refresh customers.",
      });
    } finally {
      setRefreshing(false);
    }
  }, [debouncedSearch]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !deleting) {
        setDeleteTarget(null);
        setSelected(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleting]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      const okStatus = statusFilter === "ALL" || c.status === statusFilter;
      const okQuery =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q);
      return okStatus && okQuery;
    });
  }, [customers, search, statusFilter]);

  const stats = useMemo(() => {
    const total = customers.length;
    const active = customers.filter((c) => c.status === "Active").length;
    const blocked = customers.filter((c) => c.status === "Blocked").length;
    const totalSpent = customers.reduce((sum, c) => sum + c.totalSpent, 0);
    return { total, active, blocked, totalSpent };
  }, [customers]);

  const toggleBlock = async (customer: CustomerRecord) => {
    const token = getStoredToken();
    if (!token) {
      setFeedback({
        type: "error",
        text: "Session expired. Please sign in again.",
      });
      return;
    }

    const nextStatus: "Active" | "Blocked" =
      customer.status === "Blocked" ? "Active" : "Blocked";
    const prevCustomers = customers;

    setBusyId(customer.id);
    setFeedback(null);
    setCustomers((prev) =>
      prev.map((c) => (c.id === customer.id ? { ...c, status: nextStatus } : c))
    );

    try {
      const updated = await updateAdminUserStatus(token, customer.id, nextStatus);
      const finalStatus = updated?.status
        ? normalizeStatus(updated.status)
        : nextStatus;

      setCustomers((prev) =>
        prev.map((c) => (c.id === customer.id ? { ...c, status: finalStatus } : c))
      );
      setSelected((prev) =>
        prev && prev.id === customer.id ? { ...prev, status: finalStatus } : prev
      );
      setFeedback({
        type: "success",
        text: `Customer ${nextStatus === "Blocked" ? "blocked" : "unblocked"}.`,
      });
    } catch (err) {
      setCustomers(prevCustomers);
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update status.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    const token = getStoredToken();
    if (!token) {
      setFeedback({
        type: "error",
        text: "Session expired. Please sign in again.",
      });
      setDeleteTarget(null);
      return;
    }

    const target = deleteTarget;
    setDeleting(true);
    setBusyId(target.id);
    setFeedback(null);

    try {
      await deleteAdminUser(token, target.id);
      setCustomers((prev) => prev.filter((c) => c.id !== target.id));
      if (selected?.id === target.id) {
        setSelected(null);
      }
      setDeleteTarget(null);
      setFeedback({
        type: "success",
        text: `"${target.name}" has been deleted.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to delete customer.",
      });
    } finally {
      setDeleting(false);
      setBusyId(null);
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "ID",
      "Name",
      "Email",
      "Phone",
      "City",
      "Bookings",
      "Total Spent ($)",
      "Status",
      "Joined",
    ];
    const rows = filteredCustomers.map((c) => [
      c.id,
      `"${c.name}"`,
      c.email,
      c.phone,
      c.city,
      c.totalBookings,
      c.totalSpent.toFixed(2),
      c.status,
      c.joinedAt,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "driveshare-customers.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const summary = [
    {
      label: "Total Customers",
      value: String(stats.total),
      icon: Users,
      bar: "from-blue-500 to-indigo-600",
      badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
    },
    {
      label: "Active Accounts",
      value: String(stats.active),
      icon: UserCheck,
      bar: "from-emerald-400 to-emerald-600",
      badge: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
    },
    {
      label: "Blocked",
      value: String(stats.blocked),
      icon: ShieldBan,
      bar: "from-rose-400 to-rose-600",
      badge: "bg-rose-50 text-rose-600 ring-1 ring-rose-200/70",
    },
    {
      label: "Customer Spend",
      value: `$${stats.totalSpent.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      icon: DollarSign,
      bar: "from-amber-400 to-orange-500",
      badge: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
    },
  ];

  return (
    <div className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              Customer Management
            </h1>
            <span className="hidden sm:inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
              {filteredCustomers.length} shown
            </span>
          </div>
          <p className="text-xs text-slate-500">
            View registered renters, booking volume, license verification, and account access.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filteredCustomers.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            Export CSV
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold shrink-0 ${
            feedback.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        {summary.map(({ label, value, icon: Icon, bar, badge }) => (
          <div
            key={label}
            className="relative overflow-hidden bg-white rounded-2xl border border-slate-200/90 px-4 py-3 shadow-2xs"
          >
            <span className={`absolute inset-x-0 top-0 h-0.5 bg-linear-to-r ${bar}`} />
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                  {label}
                </p>
                <p className="mt-1 text-lg font-bold tracking-tight text-slate-900 tabular-nums truncate">
                  {value}
                </p>
              </div>
              <span className={`p-2 rounded-xl shrink-0 ${badge}`}>
                <Icon className="w-4 h-4" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="bg-white p-2.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="relative flex-1 min-w-50 max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              const next = e.target.value;
              setSearch(next);
              if (next.trim() !== debouncedSearch) {
                setLoading(true);
              }
            }}
            placeholder="Search ID, name, email, city..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50/70 border border-slate-200/80 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
        </div>

        <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 gap-0.5">
          {(["ALL", "Active", "Pending", "Blocked"] as StatusFilter[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === tab
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab === "ALL" ? "All" : tab}
            </button>
          ))}
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="overflow-auto flex-1">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50/90 text-[11px] font-semibold uppercase tracking-wider text-slate-500 sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">Customer</th>
                <th className="px-4 py-2.5 hidden md:table-cell">City</th>
                <th className="px-4 py-2.5 text-right">Bookings</th>
                <th className="px-4 py-2.5 text-right">Total Spent</th>
                <th className="px-4 py-2.5 hidden sm:table-cell">License</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Loading customers...
                    </span>
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                    No customers match your search or filter.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => {
                  const isBusy = busyId === c.id;
                  return (
                    <tr key={c.id} className="hover:bg-blue-50/35 transition-colors">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-7 h-7 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                            {getInitials(c.name)}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate">
                              {c.name}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate">
                              {c.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-slate-600 hidden md:table-cell whitespace-nowrap">
                        {c.city}
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                        {c.totalBookings}
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        ${c.totalSpent.toFixed(2)}
                      </td>
                      <td className="px-4 py-2.5 hidden sm:table-cell whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${
                            c.verifiedLicense
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {c.verifiedLicense ? "Verified" : "Unverified"}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            STATUS_STYLE[c.status]
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {c.status}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelected(c)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            View
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => toggleBlock(c)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                          >
                            {isBusy ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : c.status === "Blocked" ? (
                              <>
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                Unblock
                              </>
                            ) : (
                              <>
                                <ShieldBan className="w-3 h-3 text-rose-600" />
                                Block
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setDeleteTarget(c)}
                            title="Delete customer"
                            aria-label={`Delete ${c.name}`}
                            className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Details Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-2xs flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#0B1120] text-white text-xs font-bold flex items-center justify-center">
                  {getInitials(selected.name)}
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">{selected.name}</h2>
                  <p className="text-[11px] text-slate-500 font-mono">{selected.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400" /> {selected.email}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400" /> {selected.phone}
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400" /> {selected.city}
              </p>
              <p className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Joined {selected.joinedAt} • Last booking {selected.lastBooking}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-400">Bookings</p>
                <p className="text-base font-bold text-slate-900 tabular-nums">
                  {selected.totalBookings}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-400">Total Spent</p>
                <p className="text-base font-bold text-slate-900 tabular-nums">
                  ${selected.totalSpent.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteTarget(selected)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busyId === selected.id}
                  onClick={() => toggleBlock(selected)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                >
                  {selected.status === "Blocked" ? "Unblock Account" : "Block Account"}
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-60 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="relative overflow-hidden bg-white rounded-2xl border border-rose-200/80 w-full max-w-md shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="block h-1 w-full bg-linear-to-r from-rose-500 via-red-500 to-amber-500" />

            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200/80 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Delete Customer Account
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      This action cannot be undone.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  aria-label="Cancel delete"
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-[#0B1120] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {getInitials(deleteTarget.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {deleteTarget.name}
                    </p>
                    <span className="text-[10px] font-mono font-semibold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                      {deleteTarget.id}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {deleteTarget.email} • {deleteTarget.totalBookings} bookings
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Removing this customer will permanently erase their profile record and
                access from the <span className="font-semibold text-slate-800">DriveShare</span>{" "}
                admin workspace.
              </p>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={confirmDelete}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-xs font-semibold text-white shadow-xs hover:bg-rose-700 disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {deleting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      Yes, Delete
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
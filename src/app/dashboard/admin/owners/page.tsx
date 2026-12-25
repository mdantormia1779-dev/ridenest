"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Car,
  CheckCircle2,
  ShieldBan,
  XCircle,
  Download,
  Eye,
  Trash2,
  X,
  AlertTriangle,
  Mail,
  Phone,
  Calendar,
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

interface OwnerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  fleetCount: number;
  status: AccountStatus;
  joinedAt: string;
}

interface NestedProfile {
  phone?: string | null;
  phoneNumber?: string | null;
  mobile?: string | null;
}

type RawOwnerUser = AdminUser & {
  phone?: string | null;
  phoneNumber?: string | null;
  mobile?: string | null;
  profile?: NestedProfile | null;
  ownerProfile?: NestedProfile | null;
  userProfile?: NestedProfile | null;
  fleetCount?: number;
  vehiclesCount?: number;
  createdAt?: string;
  joinedAt?: string;
};

const STATUS_STYLE: Record<AccountStatus, string> = {
  Active: "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-600/20",
  Pending: "bg-amber-500/10 text-amber-700 ring-1 ring-amber-600/20",
  Blocked: "bg-rose-500/10 text-rose-700 ring-1 ring-rose-600/20",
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

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function firstNonEmpty(...values: Array<string | null | undefined>): string {
  for (const val of values) {
    if (typeof val === "string" && val.trim().length > 0) {
      return val.trim();
    }
  }
  return "—";
}

function mapUserToOwner(u: RawOwnerUser): OwnerRecord {
  const fleetValue =
    typeof u.fleetCount === "number"
      ? u.fleetCount
      : typeof u.vehiclesCount === "number"
      ? u.vehiclesCount
      : typeof u.tripsOrFleet === "number"
      ? u.tripsOrFleet
      : 0;

  const phone = firstNonEmpty(
    u.phone,
    u.phoneNumber,
    u.mobile,
    u.profile?.phone,
    u.profile?.phoneNumber,
    u.profile?.mobile,
    u.ownerProfile?.phone,
    u.ownerProfile?.phoneNumber,
    u.userProfile?.phone,
    u.userProfile?.phoneNumber
  );

  return {
    id: u.id,
    name: u.name || "Unnamed Owner",
    email: u.email || "—",
    phone,
    fleetCount: fleetValue,
    status: normalizeStatus(u.status),
    joinedAt: formatDate(u.joinedAt ?? u.createdAt),
  };
}

export default function AdminOwnersPage() {
  const [owners, setOwners] = useState<OwnerRecord[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selected, setSelected] = useState<OwnerRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<OwnerRecord | null>(null);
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

    const loadOwners = async () => {
      const token = getStoredToken();
      if (!token) {
        if (!ignore) {
          setLoading(false);
          setFeedback({
            type: "error",
            text: "Please sign in again to view vehicle owners.",
          });
        }
        return;
      }

      try {
        const list = await fetchAdminUsers(token, {
          role: "OWNER",
          search: debouncedSearch || undefined,
        });
        if (!ignore) {
          const onlyOwners = (list as RawOwnerUser[])
            .filter((u) => (u.role || "").toUpperCase() === "OWNER")
            .map(mapUserToOwner);
          setOwners(onlyOwners);
          setFeedback(null);
        }
      } catch (err) {
        if (!ignore) {
          setFeedback({
            type: "error",
            text: err instanceof Error ? err.message : "Failed to load owners.",
          });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    void loadOwners();

    return () => {
      ignore = true;
    };
  }, [debouncedSearch]);

  const handleRefresh = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setFeedback({
        type: "error",
        text: "Please sign in again to view vehicle owners.",
      });
      return;
    }

    setRefreshing(true);
    setFeedback(null);

    try {
      const list = await fetchAdminUsers(token, {
        role: "OWNER",
        search: debouncedSearch || undefined,
      });
      const onlyOwners = (list as RawOwnerUser[])
        .filter((u) => (u.role || "").toUpperCase() === "OWNER")
        .map(mapUserToOwner);
      setOwners(onlyOwners);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to refresh owners.",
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

  const filteredOwners = useMemo(() => {
    const q = search.trim().toLowerCase();
    return owners.filter((o) => {
      const okStatus = statusFilter === "ALL" || o.status === statusFilter;
      const okQuery =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.name.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q);
      return okStatus && okQuery;
    });
  }, [owners, search, statusFilter]);

  const stats = useMemo(() => {
    const total = owners.length;
    const active = owners.filter((o) => o.status === "Active").length;
    const pending = owners.filter((o) => o.status === "Pending").length;
    const blocked = owners.filter((o) => o.status === "Blocked").length;
    return { total, active, pending, blocked };
  }, [owners]);

  const toggleBlock = async (owner: OwnerRecord) => {
    const token = getStoredToken();
    if (!token) {
      setFeedback({
        type: "error",
        text: "Session expired. Please sign in again.",
      });
      return;
    }

    const nextStatus: "Active" | "Blocked" =
      owner.status === "Blocked" ? "Active" : "Blocked";
    const prevOwners = owners;

    setBusyId(owner.id);
    setFeedback(null);
    setOwners((prev) =>
      prev.map((o) => (o.id === owner.id ? { ...o, status: nextStatus } : o))
    );

    try {
      const updated = await updateAdminUserStatus(token, owner.id, nextStatus);
      const finalStatus = updated?.status
        ? normalizeStatus(updated.status)
        : nextStatus;

      setOwners((prev) =>
        prev.map((o) => (o.id === owner.id ? { ...o, status: finalStatus } : o))
      );
      setSelected((prev) =>
        prev && prev.id === owner.id ? { ...prev, status: finalStatus } : prev
      );
      setFeedback({
        type: "success",
        text: `Owner ${nextStatus === "Blocked" ? "blocked" : "unblocked"}.`,
      });
    } catch (err) {
      setOwners(prevOwners);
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
      setOwners((prev) => prev.filter((o) => o.id !== target.id));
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
        text: err instanceof Error ? err.message : "Failed to delete owner.",
      });
    } finally {
      setDeleting(false);
      setBusyId(null);
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "ID",
      "Owner Name",
      "Email",
      "Phone",
      "Fleet Count",
      "Status",
      "Joined",
    ];
    const rows = filteredOwners.map((o) => [
      o.id,
      `"${o.name}"`,
      o.email,
      `"${o.phone}"`,
      o.fleetCount,
      o.status,
      o.joinedAt,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "driveshare-vehicle-owners.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const summary = [
    {
      label: "Total Owners",
      value: String(stats.total),
      icon: Car,
      bar: "from-blue-500 to-indigo-600",
      badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
    },
    {
      label: "Active Owners",
      value: String(stats.active),
      icon: CheckCircle2,
      bar: "from-emerald-400 to-emerald-600",
      badge: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
    },
    {
      label: "Pending",
      value: String(stats.pending),
      icon: ShieldBan,
      bar: "from-amber-400 to-orange-500",
      badge: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
    },
    {
      label: "Blocked",
      value: String(stats.blocked),
      icon: XCircle,
      bar: "from-rose-400 to-rose-600",
      badge: "bg-rose-50 text-rose-600 ring-1 ring-rose-200/70",
    },
  ];

  return (
    <div className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              Vehicle Owner Management
            </h1>
            <span className="hidden sm:inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
              {filteredOwners.length} shown
            </span>
          </div>
          <p className="text-xs text-slate-500">
            View, manage, block, or remove registered vehicle owners across DriveShare.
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
            disabled={filteredOwners.length === 0}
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
            placeholder="Search ID, owner, email, phone..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50/70 border border-slate-200/80 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
        </div>

        <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 gap-0.5">
          {(["ALL", "Active", "Pending", "Blocked"] as StatusFilter[]).map(
            (tab) => (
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
            )
          )}
        </div>
      </div>

      {/* Owners Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="overflow-auto flex-1">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50/90 text-[11px] font-semibold uppercase tracking-wider text-slate-500 sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">Owner</th>
                <th className="px-4 py-2.5 hidden md:table-cell">Contact</th>
                <th className="px-4 py-2.5 text-right">Fleet</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Loading vehicle owners...
                    </span>
                  </td>
                </tr>
              ) : filteredOwners.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    No vehicle owners match your search or filter.
                  </td>
                </tr>
              ) : (
                filteredOwners.map((o) => {
                  const isBusy = busyId === o.id;
                  return (
                    <tr key={o.id} className="hover:bg-blue-50/35 transition-colors">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-8 h-8 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                            {getInitials(o.name)}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate">
                              {o.name}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate">
                              {o.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-slate-600 hidden md:table-cell whitespace-nowrap">
                        {o.phone}
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {o.fleetCount}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            STATUS_STYLE[o.status]
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {o.status}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelected(o)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            View
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => toggleBlock(o)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
                          >
                            {isBusy ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : o.status === "Blocked" ? (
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
                            onClick={() => setDeleteTarget(o)}
                            title="Delete owner"
                            aria-label={`Delete ${o.name}`}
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

      {/* Owner Details Modal */}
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
                  <h2 className="text-sm font-bold text-slate-900">
                    {selected.name}
                  </h2>
                  <p className="text-[11px] text-slate-500 font-mono">
                    {selected.id}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {selected.email}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                {selected.phone}
              </p>
              <p className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Joined {selected.joinedAt} • {selected.fleetCount} vehicles
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteTarget(selected)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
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
                  {selected.status === "Blocked" ? "Unblock Owner" : "Block Owner"}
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
                      Delete Vehicle Owner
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
                    {deleteTarget.email} • {deleteTarget.fleetCount} vehicles
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Removing this owner will permanently delete their account and access
                from <span className="font-semibold text-slate-800">DriveShare</span>.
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
  )
}
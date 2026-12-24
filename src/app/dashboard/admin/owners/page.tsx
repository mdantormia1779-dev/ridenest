"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Briefcase,
  Car,
  ShieldCheck,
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
  Star,
  Trash2,
  AlertTriangle,
} from "lucide-react";

type AccountStatus = "Active" | "Blocked" | "Pending";
type StatusFilter = "ALL" | AccountStatus;

interface OwnerRecord {
  id: string;
  name: string;
  businessName: string;
  email: string;
  phone: string;
  city: string;
  totalVehicles: number;
  totalTrips: number;
  totalEarnings: number;
  rating: number;
  kycVerified: boolean;
  status: AccountStatus;
  joinedAt: string;
}

const INITIAL_OWNERS: OwnerRecord[] = [
  {
    id: "OWN-201",
    name: "Alex Mercer",
    businessName: "Mercer Mobility LLC",
    email: "alex.mercer@driveshare.io",
    phone: "+880 1711-009988",
    city: "Dhaka",
    totalVehicles: 18,
    totalTrips: 245,
    totalEarnings: 18420.5,
    rating: 4.9,
    kycVerified: true,
    status: "Active",
    joinedAt: "2025-11-04",
  },
  {
    id: "OWN-202",
    name: "Mahmudul Hasan",
    businessName: "Metro Drive Fleet",
    email: "mahmudul@metrodrive.bd",
    phone: "+880 1812-334455",
    city: "Chattogram",
    totalVehicles: 11,
    totalTrips: 132,
    totalEarnings: 9840.0,
    rating: 4.8,
    kycVerified: true,
    status: "Active",
    joinedAt: "2026-01-18",
  },
  {
    id: "OWN-203",
    name: "Farhan Kabir",
    businessName: "Sylhet Wheels Co.",
    email: "farhan@sylhetwheels.com",
    phone: "+880 1913-667788",
    city: "Sylhet",
    totalVehicles: 4,
    totalTrips: 29,
    totalEarnings: 2150.0,
    rating: 4.5,
    kycVerified: false,
    status: "Pending",
    joinedAt: "2026-12-10",
  },
  {
    id: "OWN-204",
    name: "Kamrul Islam",
    businessName: "Apex Auto Rentals",
    email: "kamrul@apexauto.bd",
    phone: "+880 1614-554433",
    city: "Rajshahi",
    totalVehicles: 6,
    totalTrips: 18,
    totalEarnings: 1420.0,
    rating: 3.9,
    kycVerified: true,
    status: "Blocked",
    joinedAt: "2026-03-22",
  },
  {
    id: "OWN-205",
    name: "Nusrat Jahan",
    businessName: "GreenEV Fleet BD",
    email: "nusrat@greenev.bd",
    phone: "+880 1755-221199",
    city: "Dhaka",
    totalVehicles: 9,
    totalTrips: 96,
    totalEarnings: 7890.0,
    rating: 4.9,
    kycVerified: true,
    status: "Active",
    joinedAt: "2026-05-14",
  },
];

const STATUS_STYLE: Record<AccountStatus, string> = {
  Active: "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-600/20",
  Blocked: "bg-rose-500/10 text-rose-700 ring-1 ring-rose-600/20",
  Pending: "bg-amber-500/10 text-amber-700 ring-1 ring-amber-600/20",
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function VehicleOwnerManagementPage() {
  const [owners, setOwners] = useState<OwnerRecord[]>(INITIAL_OWNERS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selected, setSelected] = useState<OwnerRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<OwnerRecord | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDeleteTarget(null);
        setSelected(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredOwners = useMemo(() => {
    const q = search.trim().toLowerCase();
    return owners.filter((o) => {
      const okStatus = statusFilter === "ALL" || o.status === statusFilter;
      const okQuery =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.name.toLowerCase().includes(q) ||
        o.businessName.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q);
      return okStatus && okQuery;
    });
  }, [owners, search, statusFilter]);

  const stats = useMemo(() => {
    const total = owners.length;
    const totalVehicles = owners.reduce((sum, o) => sum + o.totalVehicles, 0);
    const blocked = owners.filter((o) => o.status === "Blocked").length;
    const totalEarnings = owners.reduce((sum, o) => sum + o.totalEarnings, 0);
    return { total, totalVehicles, blocked, totalEarnings };
  }, [owners]);

  const toggleBlock = (id: string) => {
    setOwners((prev) =>
      prev.map((o) =>
        o.id === id
          ? { ...o, status: o.status === "Blocked" ? "Active" : "Blocked" }
          : o
      )
    );
    if (selected?.id === id) {
      setSelected((prev) =>
        prev
          ? { ...prev, status: prev.status === "Blocked" ? "Active" : "Blocked" }
          : null
      );
    }
  };

  const toggleKyc = (id: string) => {
    setOwners((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              kycVerified: !o.kycVerified,
              status: !o.kycVerified && o.status === "Pending" ? "Active" : o.status,
            }
          : o
      )
    );
    if (selected?.id === id) {
      setSelected((prev) =>
        prev
          ? {
              ...prev,
              kycVerified: !prev.kycVerified,
              status:
                !prev.kycVerified && prev.status === "Pending"
                  ? "Active"
                  : prev.status,
            }
          : null
      );
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    setOwners((prev) => prev.filter((o) => o.id !== targetId));
    if (selected?.id === targetId) {
      setSelected(null);
    }
    setDeleteTarget(null);
  };

  const handleExportCSV = () => {
    const headers = [
      "ID",
      "Owner Name",
      "Business Name",
      "Email",
      "Phone",
      "City",
      "Vehicles",
      "Trips",
      "Earnings ($)",
      "Rating",
      "KYC",
      "Status",
      "Joined",
    ];
    const rows = filteredOwners.map((o) => [
      o.id,
      `"${o.name}"`,
      `"${o.businessName}"`,
      o.email,
      o.phone,
      o.city,
      o.totalVehicles,
      o.totalTrips,
      o.totalEarnings.toFixed(2),
      o.rating.toFixed(1),
      o.kycVerified ? "Verified" : "Pending",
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
      icon: Briefcase,
      bar: "from-violet-500 to-purple-600",
      badge: "bg-violet-50 text-violet-600 ring-1 ring-violet-200/70",
    },
    {
      label: "Managed Fleet",
      value: String(stats.totalVehicles),
      icon: Car,
      bar: "from-blue-500 to-indigo-600",
      badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
    },
    {
      label: "Blocked Owners",
      value: String(stats.blocked),
      icon: ShieldBan,
      bar: "from-rose-400 to-rose-600",
      badge: "bg-rose-50 text-rose-600 ring-1 ring-rose-200/70",
    },
    {
      label: "Owner Earnings",
      value: `$${stats.totalEarnings.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      icon: DollarSign,
      bar: "from-emerald-400 to-emerald-600",
      badge: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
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
            Verify host KYC status, monitor fleet size, earnings, and account access.
          </p>
        </div>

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
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, owner, business, email, city..."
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

      {/* Owners Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="overflow-auto flex-1">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50/90 text-[11px] font-semibold uppercase tracking-wider text-slate-500 sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">Owner &amp; Business</th>
                <th className="px-4 py-2.5 hidden md:table-cell">City</th>
                <th className="px-4 py-2.5 text-right">Fleet</th>
                <th className="px-4 py-2.5 text-right">Earnings</th>
                <th className="px-4 py-2.5 hidden sm:table-cell">KYC</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOwners.map((o) => (
                <tr key={o.id} className="hover:bg-blue-50/35 transition-colors">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 h-7 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        {getInitials(o.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">
                          {o.name}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {o.businessName} • {o.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-slate-600 hidden md:table-cell whitespace-nowrap">
                    {o.city}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-slate-800 tabular-nums whitespace-nowrap">
                    {o.totalVehicles} cars
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    ${o.totalEarnings.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="px-4 py-2.5 hidden sm:table-cell whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium ${
                        o.kycVerified
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {o.kycVerified && <ShieldCheck className="w-3 h-3" />}
                      {o.kycVerified ? "Verified" : "Pending"}
                    </span>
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
                        onClick={() => toggleBlock(o.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold hover:bg-slate-50 cursor-pointer"
                      >
                        {o.status === "Blocked" ? (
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
                        onClick={() => setDeleteTarget(o)}
                        title="Delete owner"
                        aria-label={`Delete ${o.name}`}
                        className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredOwners.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                    No vehicle owners match your search or filter.
                  </td>
                </tr>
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
                  <h2 className="text-sm font-bold text-slate-900">{selected.name}</h2>
                  <p className="text-[11px] text-slate-500">
                    {selected.businessName} •{" "}
                    <span className="font-mono">{selected.id}</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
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
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Joined{" "}
                {selected.joinedAt} •{" "}
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />{" "}
                {selected.rating.toFixed(1)} rating
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-400">Fleet</p>
                <p className="text-base font-bold text-slate-900 tabular-nums">
                  {selected.totalVehicles}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-400">Trips</p>
                <p className="text-base font-bold text-slate-900 tabular-nums">
                  {selected.totalTrips}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-400">Earnings</p>
                <p className="text-base font-bold text-slate-900 tabular-nums">
                  ${selected.totalEarnings.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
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
                  onClick={() => toggleKyc(selected.id)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {selected.kycVerified ? "Revoke KYC" : "Verify KYC"}
                </button>
                <button
                  type="button"
                  onClick={() => toggleBlock(selected.id)}
                  className="px-3 py-2 rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
                >
                  {selected.status === "Blocked" ? "Unblock" : "Block"}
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
          onClick={() => setDeleteTarget(null)}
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
                  onClick={() => setDeleteTarget(null)}
                  aria-label="Cancel delete"
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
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
                    {deleteTarget.businessName} • {deleteTarget.totalVehicles} vehicles
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Removing this owner will permanently remove their host account and
                fleet management access from{" "}
                <span className="font-semibold text-slate-800">DriveShare</span>.
              </p>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-xs font-semibold text-white shadow-xs hover:bg-rose-700 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
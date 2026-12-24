"use client";

import React, { useEffect, useMemo, useState } from "react";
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
} from "lucide-react";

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

const INITIAL_CUSTOMERS: CustomerRecord[] = [
  {
    id: "CUS-101",
    name: "Nadia Islam",
    email: "nadia.islam@mail.com",
    phone: "+880 1711-234567",
    city: "Dhaka",
    totalBookings: 12,
    totalSpent: 1480.0,
    status: "Active",
    verifiedLicense: true,
    joinedAt: "2026-01-10",
    lastBooking: "2026-12-18",
  },
  {
    id: "CUS-102",
    name: "Rafiq Ahmed",
    email: "rafiq.ahmed@mail.com",
    phone: "+880 1812-987654",
    city: "Chattogram",
    totalBookings: 8,
    totalSpent: 1120.5,
    status: "Active",
    verifiedLicense: true,
    joinedAt: "2026-02-22",
    lastBooking: "2026-12-15",
  },
  {
    id: "CUS-103",
    name: "Tariq Hasan",
    email: "tariq.hasan@mail.com",
    phone: "+880 1913-456789",
    city: "Sylhet",
    totalBookings: 2,
    totalSpent: 210.0,
    status: "Blocked",
    verifiedLicense: false,
    joinedAt: "2026-04-19",
    lastBooking: "2026-09-04",
  },
  {
    id: "CUS-104",
    name: "Sadia Karim",
    email: "sadia.karim@mail.com",
    phone: "+880 1614-112233",
    city: "Dhaka",
    totalBookings: 5,
    totalSpent: 645.0,
    status: "Active",
    verifiedLicense: true,
    joinedAt: "2026-06-05",
    lastBooking: "2026-12-11",
  },
  {
    id: "CUS-105",
    name: "Imran Chowdhury",
    email: "imran.c@mail.com",
    phone: "+880 1755-889900",
    city: "Rajshahi",
    totalBookings: 0,
    totalSpent: 0,
    status: "Pending",
    verifiedLicense: false,
    joinedAt: "2026-12-20",
    lastBooking: "—",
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

export default function CustomerManagementPage() {
  const [customers, setCustomers] = useState<CustomerRecord[]>(INITIAL_CUSTOMERS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selected, setSelected] = useState<CustomerRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CustomerRecord | null>(null);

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

  const toggleBlock = (id: string) => {
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, status: c.status === "Blocked" ? "Active" : "Blocked" }
          : c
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

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    setCustomers((prev) => prev.filter((c) => c.id !== targetId));
    if (selected?.id === targetId) {
      setSelected(null);
    }
    setDeleteTarget(null);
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

        <button
          type="button"
          onClick={handleExportCSV}
          disabled={filteredCustomers.length === 0}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-50"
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
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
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
              {filteredCustomers.map((c) => (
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
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600"
                      >
                        <Eye className="w-3 h-3" />
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleBlock(c.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold hover:bg-slate-50"
                      >
                        {c.status === "Blocked" ? (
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
                        onClick={() => setDeleteTarget(c)}
                        title="Delete customer"
                        aria-label={`Delete ${c.name}`}
                        className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                    No customers match your search or filter.
                  </td>
                </tr>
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
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-slate-400" /> {selected.email}</p>
              <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-slate-400" /> {selected.phone}</p>
              <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-slate-400" /> {selected.city}</p>
              <p className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5 text-slate-400" /> Joined {selected.joinedAt} • Last booking {selected.lastBooking}</p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-400">Bookings</p>
                <p className="text-base font-bold text-slate-900 tabular-nums">{selected.totalBookings}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-400">Total Spent</p>
                <p className="text-base font-bold text-slate-900 tabular-nums">${selected.totalSpent.toFixed(2)}</p>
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
                  onClick={() => toggleBlock(selected.id)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {selected.status === "Blocked" ? "Unblock Account" : "Block Account"}
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700"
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
                      Delete Customer Account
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
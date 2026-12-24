"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  DollarSign,
  CheckCircle2,
  Clock,
  XCircle,
  Download,
  Eye,
  RotateCcw,
  Trash2,
  X,
  AlertTriangle,
  ShieldCheck,
  CreditCard,
  Receipt,
} from "lucide-react";

type PaymentStatus = "Paid" | "Processing" | "Failed" | "Refunded";
type StatusFilter = "ALL" | PaymentStatus;
type GatewayType = "SSLCommerz Sandbox" | "Card" | "Mobile Banking";

interface PaymentRecord {
  id: string;
  bookingId: string;
  customerName: string;
  customerEmail: string;
  ownerName: string;
  gateway: GatewayType;
  txRef: string;
  amount: number;
  platformFee: number;
  ownerNet: number;
  status: PaymentStatus;
  date: string;
}

const INITIAL_PAYMENTS: PaymentRecord[] = [
  {
    id: "PAY-801",
    bookingId: "BKG-501",
    customerName: "Nadia Islam",
    customerEmail: "nadia.islam@mail.com",
    ownerName: "Alex Mercer",
    gateway: "SSLCommerz Sandbox",
    txRef: "SSL-SBX-904112",
    amount: 471.0,
    platformFee: 47.1,
    ownerNet: 423.9,
    status: "Paid",
    date: "2026-12-24",
  },
  {
    id: "PAY-802",
    bookingId: "BKG-502",
    customerName: "Rafiq Ahmed",
    customerEmail: "rafiq.ahmed@mail.com",
    ownerName: "Mahmudul Hasan",
    gateway: "Card",
    txRef: "CRD-448120",
    amount: 369.0,
    platformFee: 36.9,
    ownerNet: 332.1,
    status: "Paid",
    date: "2026-12-23",
  },
  {
    id: "PAY-803",
    bookingId: "BKG-503",
    customerName: "Sadia Karim",
    customerEmail: "sadia.karim@mail.com",
    ownerName: "Nusrat Jahan",
    gateway: "SSLCommerz Sandbox",
    txRef: "SSL-SBX-904109",
    amount: 464.0,
    platformFee: 46.4,
    ownerNet: 417.6,
    status: "Processing",
    date: "2026-12-22",
  },
  {
    id: "PAY-804",
    bookingId: "BKG-506",
    customerName: "Tanvir Hossain",
    customerEmail: "tanvir.h@mail.com",
    ownerName: "Alex Mercer",
    gateway: "SSLCommerz Sandbox",
    txRef: "SSL-SBX-904088",
    amount: 190.0,
    platformFee: 0,
    ownerNet: 0,
    status: "Failed",
    date: "2026-12-21",
  },
  {
    id: "PAY-805",
    bookingId: "BKG-505",
    customerName: "Tariq Hasan",
    customerEmail: "tariq.hasan@mail.com",
    ownerName: "Kamrul Islam",
    gateway: "Mobile Banking",
    txRef: "MBL-773190",
    amount: 256.0,
    platformFee: 0,
    ownerNet: 0,
    status: "Refunded",
    date: "2026-12-16",
  },
];

const STATUS_STYLE: Record<PaymentStatus, string> = {
  Paid: "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-600/20",
  Processing: "bg-amber-500/10 text-amber-700 ring-1 ring-amber-600/20",
  Failed: "bg-rose-500/10 text-rose-700 ring-1 ring-rose-600/20",
  Refunded: "bg-slate-200/70 text-slate-700 ring-1 ring-slate-300",
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [gatewayFilter, setGatewayFilter] = useState<"ALL" | GatewayType>("ALL");
  const [selected, setSelected] = useState<PaymentRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PaymentRecord | null>(null);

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

  const filteredPayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      const okStatus = statusFilter === "ALL" || p.status === statusFilter;
      const okGateway = gatewayFilter === "ALL" || p.gateway === gatewayFilter;
      const okQuery =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.bookingId.toLowerCase().includes(q) ||
        p.txRef.toLowerCase().includes(q) ||
        p.customerName.toLowerCase().includes(q) ||
        p.ownerName.toLowerCase().includes(q);
      return okStatus && okGateway && okQuery;
    });
  }, [payments, search, statusFilter, gatewayFilter]);

  const stats = useMemo(() => {
    const settled = payments
      .filter((p) => p.status === "Paid")
      .reduce((sum, p) => sum + p.amount, 0);
    const processing = payments
      .filter((p) => p.status === "Processing")
      .reduce((sum, p) => sum + p.amount, 0);
    const platformFees = payments
      .filter((p) => p.status === "Paid")
      .reduce((sum, p) => sum + p.platformFee, 0);
    const failedOrRefunded = payments.filter(
      (p) => p.status === "Failed" || p.status === "Refunded"
    ).length;
    return { settled, processing, platformFees, failedOrRefunded };
  }, [payments]);

  const updateStatus = (id: string, status: PaymentStatus) => {
    setPayments((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const platformFee =
          status === "Paid" ? Number((p.amount * 0.1).toFixed(2)) : 0;
        const ownerNet =
          status === "Paid" ? Number((p.amount - platformFee).toFixed(2)) : 0;
        return { ...p, status, platformFee, ownerNet };
      })
    );
    if (selected?.id === id) {
      setSelected((prev) => {
        if (!prev) return null;
        const platformFee =
          status === "Paid" ? Number((prev.amount * 0.1).toFixed(2)) : 0;
        const ownerNet =
          status === "Paid" ? Number((prev.amount - platformFee).toFixed(2)) : 0;
        return { ...prev, status, platformFee, ownerNet };
      });
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    setPayments((prev) => prev.filter((p) => p.id !== targetId));
    if (selected?.id === targetId) {
      setSelected(null);
    }
    setDeleteTarget(null);
  };

  const handleExportCSV = () => {
    const headers = [
      "Payment ID",
      "Booking ID",
      "Tx Ref",
      "Customer",
      "Owner",
      "Gateway",
      "Amount ($)",
      "Platform Fee ($)",
      "Owner Net ($)",
      "Status",
      "Date",
    ];
    const rows = filteredPayments.map((p) => [
      p.id,
      p.bookingId,
      p.txRef,
      `"${p.customerName}"`,
      `"${p.ownerName}"`,
      `"${p.gateway}"`,
      p.amount.toFixed(2),
      p.platformFee.toFixed(2),
      p.ownerNet.toFixed(2),
      p.status,
      p.date,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "driveshare-payments.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const summary = [
    {
      label: "Settled Revenue",
      value: `$${stats.settled.toFixed(2)}`,
      icon: CheckCircle2,
      bar: "from-emerald-400 to-emerald-600",
      badge: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
    },
    {
      label: "Platform Commission",
      value: `$${stats.platformFees.toFixed(2)}`,
      icon: DollarSign,
      bar: "from-blue-500 to-indigo-600",
      badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
    },
    {
      label: "Processing",
      value: `$${stats.processing.toFixed(2)}`,
      icon: Clock,
      bar: "from-amber-400 to-orange-500",
      badge: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
    },
    {
      label: "Failed / Refunded",
      value: String(stats.failedOrRefunded),
      icon: XCircle,
      bar: "from-rose-400 to-rose-600",
      badge: "bg-rose-50 text-rose-600 ring-1 ring-rose-200/70",
    },
  ];

  const tabs: StatusFilter[] = ["ALL", "Paid", "Processing", "Failed", "Refunded"];

  return (
    <div className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              Payment Management
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-blue-200/80">
              <ShieldCheck className="w-3 h-3" />
              SSLCommerz Sandbox
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Audit checkout transactions, commission splits, refunds, and gateway references.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          disabled={filteredPayments.length === 0}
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
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-56">
          <div className="relative flex-1 min-w-44 max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, booking, tx ref, customer..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50/70 border border-slate-200/80 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>

          <select
            value={gatewayFilter}
            onChange={(e) =>
              setGatewayFilter(e.target.value as "ALL" | GatewayType)
            }
            aria-label="Filter by payment gateway"
            className="px-3 py-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 text-xs font-medium text-slate-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Gateways</option>
            <option value="SSLCommerz Sandbox">SSLCommerz Sandbox</option>
            <option value="Card">Card</option>
            <option value="Mobile Banking">Mobile Banking</option>
          </select>
        </div>

        <div className="inline-flex flex-wrap items-center rounded-xl bg-slate-100 p-1 gap-0.5">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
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

      {/* Payments Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="overflow-auto flex-1">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50/90 text-[11px] font-semibold uppercase tracking-wider text-slate-500 sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">Payment &amp; Ref</th>
                <th className="px-4 py-2.5 hidden md:table-cell">Customer</th>
                <th className="px-4 py-2.5 hidden lg:table-cell">Gateway</th>
                <th className="px-4 py-2.5 text-right">Fee (10%)</th>
                <th className="px-4 py-2.5 text-right">Amount</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPayments.map((p) => (
                <tr key={p.id} className="hover:bg-blue-50/35 transition-colors">
                  <td className="px-4 py-2.5">
                    <p className="font-mono text-[11px] font-semibold text-slate-900">
                      {p.id} • {p.bookingId}
                    </p>
                    <p className="font-mono text-[10px] text-slate-400">
                      {p.txRef} • {p.date}
                    </p>
                  </td>
                  <td className="px-4 py-2.5 hidden md:table-cell">
                    <p className="font-medium text-slate-800">{p.customerName}</p>
                    <p className="text-[11px] text-slate-400">
                      Owner: {p.ownerName}
                    </p>
                  </td>
                  <td className="px-4 py-2.5 hidden lg:table-cell whitespace-nowrap text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                      {p.gateway}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-600 tabular-nums whitespace-nowrap">
                    ${p.platformFee.toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    ${p.amount.toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        STATUS_STYLE[p.status]
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelected(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        View
                      </button>

                      {p.status === "Paid" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(p.id, "Refunded")}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 text-[11px] font-semibold hover:bg-amber-100 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Refund
                        </button>
                      )}

                      {p.status === "Processing" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(p.id, "Paid")}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700 cursor-pointer"
                        >
                          Verify
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        title="Delete record"
                        aria-label={`Delete ${p.id}`}
                        className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredPayments.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    No payment records match your search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Details Modal */}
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
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    {selected.id} • {selected.bookingId}
                  </h2>
                  <p className="text-[11px] font-mono text-slate-400">
                    {selected.txRef}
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

            <div className="space-y-1.5 text-xs text-slate-600">
              <p>
                <span className="font-semibold text-slate-800">Customer:</span>{" "}
                {selected.customerName} ({selected.customerEmail})
              </p>
              <p>
                <span className="font-semibold text-slate-800">Owner:</span>{" "}
                {selected.ownerName}
              </p>
              <p>
                <span className="font-semibold text-slate-800">Gateway:</span>{" "}
                {selected.gateway} • {selected.date}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 text-xs space-y-2 tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-500">Gross Amount</span>
                <span className="font-semibold text-slate-900">
                  ${selected.amount.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Platform Commission</span>
                <span className="font-medium text-blue-600">
                  ${selected.platformFee.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                <span>Owner Net Payout</span>
                <span>${selected.ownerNet.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteTarget(selected)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
              <div className="flex items-center gap-2">
                {selected.status === "Paid" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(selected.id, "Refunded")}
                    className="px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-xs font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
                  >
                    Issue Refund
                  </button>
                )}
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
                      Delete Payment Record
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

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-900">
                    {deleteTarget.customerName}
                  </p>
                  <span className="text-[10px] font-mono font-semibold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                    {deleteTarget.id}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-mono">
                  {deleteTarget.txRef} • ${deleteTarget.amount.toFixed(2)} •{" "}
                  {deleteTarget.status}
                </p>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Removing this record will delete the transaction entry from the{" "}
                <span className="font-semibold text-slate-800">DriveShare</span>{" "}
                payment ledger.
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
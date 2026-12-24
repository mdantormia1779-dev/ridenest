"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Wallet,
  Building2,
  Clock,
  CheckCircle2,
  Download,
  Search,
  ArrowUpRight,
  Send,
  X,
} from "lucide-react";
import { payoutHistory } from "@/Components/dashbaord/owner/data/ownerMockData";

const BASE = "/dashboard/owner";

type PayoutStatus = "Paid" | "Processing" | "Failed";
type FilterKey = "ALL" | PayoutStatus;

interface PayoutItem {
  id: string;
  date: string;
  amount: number;
  method: string;
  reference: string;
  status: PayoutStatus;
}

const STATUS_STYLE: Record<PayoutStatus, string> = {
  Paid: "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-600/20",
  Processing: "bg-amber-500/10 text-amber-700 ring-1 ring-amber-600/20",
  Failed: "bg-rose-500/10 text-rose-700 ring-1 ring-rose-600/20",
};

export default function OwnerPaymentsPage() {
  const [payouts, setPayouts] = useState<PayoutItem[]>(
    payoutHistory as PayoutItem[]
  );
  const [availableBalance, setAvailableBalance] = useState<number>(3420.5);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterKey>("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [payoutMethod, setPayoutMethod] = useState("Bank •••• 4821");
  const [error, setError] = useState("");

  const filteredPayouts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payouts.filter((p) => {
      const okStatus = statusFilter === "ALL" || p.status === statusFilter;
      const okQuery =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.reference.toLowerCase().includes(q) ||
        p.method.toLowerCase().includes(q);
      return okStatus && okQuery;
    });
  }, [payouts, search, statusFilter]);

  const metrics = useMemo(() => {
    const totalPaid = payouts
      .filter((p) => p.status === "Paid")
      .reduce((sum, p) => sum + p.amount, 0);
    const processing = payouts
      .filter((p) => p.status === "Processing")
      .reduce((sum, p) => sum + p.amount, 0);
    return { totalPaid, processing };
  }, [payouts]);

  const handleRequestPayout = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(withdrawAmount);

    if (!Number.isFinite(numeric) || numeric < 50) {
      setError("Minimum payout amount is $50.00.");
      return;
    }
    if (numeric > availableBalance) {
      setError("Amount exceeds your available balance.");
      return;
    }

    const nextId = `PO-${Math.floor(1000 + Math.random() * 9000)}`;
    const newItem: PayoutItem = {
      id: nextId,
      date: new Date().toISOString().slice(0, 10),
      amount: numeric,
      method: payoutMethod,
      reference: `REF-${Date.now().toString().slice(-6)}`,
      status: "Processing",
    };

    setPayouts((prev) => [newItem, ...prev]);
    setAvailableBalance((prev) => Number((prev - numeric).toFixed(2)));
    setWithdrawAmount("");
    setError("");
    setModalOpen(false);
  };

  const handleExportCSV = () => {
    const headers = ["Payout ID", "Date", "Amount ($)", "Method", "Reference", "Status"];
    const rows = filteredPayouts.map((p) => [
      p.id,
      p.date,
      p.amount.toFixed(2),
      `"${p.method}"`,
      p.reference,
      p.status,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "payout-history.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const cards = [
    {
      label: "Available Balance",
      value: `$${availableBalance.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      sub: "Ready to withdraw",
      icon: Wallet,
      bar: "from-emerald-400 to-emerald-600",
      badge: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
    },
    {
      label: "Processing",
      value: `$${metrics.processing.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      sub: "1–3 business days",
      icon: Clock,
      bar: "from-amber-400 to-orange-500",
      badge: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
    },
    {
      label: "Total Settled",
      value: `$${metrics.totalPaid.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      sub: "Lifetime payouts",
      icon: CheckCircle2,
      bar: "from-blue-500 to-indigo-600",
      badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
    },
    {
      label: "Primary Method",
      value: payoutMethod,
      sub: "Verified account",
      icon: Building2,
      bar: "from-slate-500 to-slate-700",
      badge: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
    },
  ];

  return (
    <div className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            Payments &amp; Payouts
          </h1>
          <p className="text-xs text-slate-500">
            Withdraw available balances, manage payout methods, and track transfers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filteredPayouts.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            CSV
          </button>

          <Link
            href={`${BASE}/earnings`}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Earnings <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={() => {
              setError("");
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            Request Payout
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        {cards.map(({ label, value, sub, icon: Icon, bar, badge }) => (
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
                <p className="mt-1 text-base lg:text-lg font-bold tracking-tight text-slate-900 tabular-nums truncate">
                  {value}
                </p>
              </div>
              <span className={`p-2 rounded-xl shrink-0 ${badge}`}>
                <Icon className="w-4 h-4" />
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500 truncate">{sub}</p>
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
            placeholder="Search payout ID, reference, method..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50/70 border border-slate-200/80 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
        </div>

        <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 gap-0.5">
          {(["ALL", "Paid", "Processing", "Failed"] as FilterKey[]).map((tab) => (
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

      {/* Payout Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="overflow-auto flex-1">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50/90 text-[11px] font-semibold uppercase tracking-wider text-slate-500 sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">Payout ID</th>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5">Method</th>
                <th className="px-4 py-2.5 hidden md:table-cell">Reference</th>
                <th className="px-4 py-2.5 text-right">Amount</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPayouts.map((p) => (
                <tr key={p.id} className="hover:bg-blue-50/35 transition-colors">
                  <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-slate-800 whitespace-nowrap">
                    {p.id}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600 whitespace-nowrap tabular-nums">
                    {p.date}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-slate-800 whitespace-nowrap">
                    {p.method}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500 whitespace-nowrap hidden md:table-cell">
                    {p.reference}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-slate-900 whitespace-nowrap tabular-nums">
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
                </tr>
              ))}

              {filteredPayouts.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    No payout transactions match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Request Payout Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-2xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Request Payout
                </h2>
                <p className="text-xs text-slate-500">
                  Available: ${availableBalance.toFixed(2)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRequestPayout} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Amount (USD)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="50"
                  max={availableBalance}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="e.g. 500.00"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Payout Account
                </label>
                <select
                  value={payoutMethod}
                  onChange={(e) => setPayoutMethod(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Bank •••• 4821">Bank •••• 4821</option>
                  <option value="Stripe Express •••• 9012">Stripe Express •••• 9012</option>
                </select>
              </div>

              {error && (
                <p className="text-xs font-medium text-rose-600 bg-rose-50 px-3 py-2 rounded-lg">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
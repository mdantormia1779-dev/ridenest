"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  DollarSign,
  TrendingUp,
  Wallet,
  Clock,
  ArrowUpRight,
  Download,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { initialVehicles, payoutHistory } from "@/Components/dashbaord/owner/data/ownerMockData";

const BASE = "/dashboard/owner";
type PeriodKey = "6m" | "1y" | "all";

const EARNINGS_SERIES = [
  { month: "May", gross: 5600, net: 4928, fee: 672 },
  { month: "Jun", gross: 7400, net: 6512, fee: 888 },
  { month: "Jul", gross: 9600, net: 8448, fee: 1152 },
  { month: "Aug", gross: 10800, net: 9504, fee: 1296 },
  { month: "Sep", gross: 12100, net: 10648, fee: 1452 },
  { month: "Oct", gross: 14280, net: 12566, fee: 1714 },
];

const PERIOD_FACTOR: Record<PeriodKey, number> = {
  "6m": 1,
  "1y": 1.85,
  all: 2.6,
};

export default function EarningsDashboardPage() {
  const [period, setPeriod] = useState<PeriodKey>("6m");

  const metrics = useMemo(() => {
    const f = PERIOD_FACTOR[period];
    const grossRevenue = 64780 * f;
    const platformFee = grossRevenue * 0.12;
    const netEarnings = grossRevenue - platformFee;
    const pendingPayout = payoutHistory
      .filter((p) => p.status === "Processing")
      .reduce((sum, p) => sum + p.amount, 0);

    return { grossRevenue, platformFee, netEarnings, pendingPayout };
  }, [period]);

  const vehicleEarnings = useMemo(() => {
    const f = PERIOD_FACTOR[period];
    return initialVehicles.map((v, idx) => {
      const gross = Math.max(v.trips, 6) * v.dailyPrice * 0.32 * f;
      const net = gross * 0.88;
      return {
        id: v.id,
        name: v.name,
        trips: v.trips,
        gross,
        net,
        share: Math.min(95, 38 + idx * 17),
      };
    });
  }, [period]);

  const handleExport = () => {
    const headers = ["Month", "Gross ($)", "Net ($)", "Platform Fee ($)"];
    const rows = EARNINGS_SERIES.map((r) => [
      r.month,
      r.gross.toFixed(2),
      r.net.toFixed(2),
      r.fee.toFixed(2),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `earnings-${period}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const cards = [
    {
      label: "Net Earnings",
      value: `$${metrics.netEarnings.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      sub: "After 12% service fee",
      icon: DollarSign,
      bar: "from-emerald-400 to-emerald-600",
      badge: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
    },
    {
      label: "Gross Revenue",
      value: `$${metrics.grossRevenue.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      sub: "+18.4% vs prior window",
      icon: TrendingUp,
      bar: "from-blue-500 to-indigo-600",
      badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
    },
    {
      label: "Platform Fees",
      value: `$${metrics.platformFee.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      sub: "Insurance & support",
      icon: Wallet,
      bar: "from-slate-500 to-slate-700",
      badge: "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
    },
    {
      label: "Pending Payout",
      value: `$${metrics.pendingPayout.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`,
      sub: "In bank transfer",
      icon: Clock,
      bar: "from-amber-400 to-orange-500",
      badge: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
    },
  ];

  return (
    <div className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            Earnings Dashboard
          </h1>
          <p className="text-xs text-slate-500">
            Net fleet income, fee breakdown, and vehicle-level performance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {(
              [
                { key: "6m", label: "6M" },
                { key: "1y", label: "1Y" },
                { key: "all", label: "All" },
              ] as { key: PeriodKey; label: string }[]
            ).map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setPeriod(item.key)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  period === item.key
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            CSV
          </button>

          <Link
            href={`${BASE}/payments`}
            className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Payments <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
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
                <p className="mt-1 text-lg font-bold tracking-tight text-slate-900 tabular-nums truncate">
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

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 flex-1 min-h-0">
        {/* Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs flex flex-col min-h-60">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <h2 className="text-sm font-semibold text-slate-900">
              Net Earnings vs Platform Fee
            </h2>
            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5">
                <i className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                Net
              </span>
              <span className="flex items-center gap-1.5">
                <i className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" />
                Fee
              </span>
            </div>
          </div>

          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={EARNINGS_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip />
                <Bar dataKey="net" stackId="a" fill="#10B981" radius={[0, 0, 0, 0]} />
                <Bar dataKey="fee" stackId="a" fill="#CBD5E1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Vehicle Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs flex flex-col min-h-0 overflow-hidden">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <h2 className="text-sm font-semibold text-slate-900">
              By Vehicle
            </h2>
            <Link
              href={`${BASE}/vehicles`}
              className="text-[11px] font-semibold text-blue-600 hover:underline"
            >
              Fleet
            </Link>
          </div>

          <div className="space-y-3 overflow-y-auto flex-1 pr-1">
            {vehicleEarnings.map((item) => (
              <div key={item.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-800 truncate">
                    {item.name}
                  </span>
                  <span className="font-semibold text-slate-900 tabular-nums shrink-0">
                    ${item.net.toFixed(0)}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${item.share}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{item.trips} trips</span>
                  <span className="tabular-nums">Gross ${item.gross.toFixed(0)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
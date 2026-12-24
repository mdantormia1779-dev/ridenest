"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Users,
  Briefcase,
  Car,
  CalendarCheck,
  KeyRound,
  DollarSign,
  ArrowUpRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const BASE = "/dashboard/admin";

const GROWTH_DATA = [
  { month: "May", revenue: 42000, bookings: 310, users: 1120 },
  { month: "Jun", revenue: 51400, bookings: 385, users: 1340 },
  { month: "Jul", revenue: 63800, bookings: 462, users: 1620 },
  { month: "Aug", revenue: 72100, bookings: 518, users: 1940 },
  { month: "Sep", revenue: 84600, bookings: 604, users: 2290 },
  { month: "Oct", revenue: 98450, bookings: 712, users: 2680 },
];

const KPIS = [
  { label: "Total Users", value: "2,680", icon: Users, bar: "from-blue-500 to-indigo-600" },
  { label: "Vehicle Owners", value: "312", icon: Briefcase, bar: "from-violet-500 to-purple-600" },
  { label: "Total Vehicles", value: "846", icon: Car, bar: "from-cyan-500 to-blue-600" },
  { label: "Total Bookings", value: "4,920", icon: CalendarCheck, bar: "from-slate-600 to-slate-800" },
  { label: "Active Rentals", value: "128", icon: KeyRound, bar: "from-amber-400 to-orange-500" },
  { label: "Total Revenue", value: "$384,920", icon: DollarSign, bar: "from-emerald-400 to-emerald-600" },
];

const RECENT_TX = [
  { id: "TX-9041", user: "Nadia Islam", amount: "$240.00", method: "SSLCommerz", status: "Paid" },
  { id: "TX-9040", user: "Rafiq Ahmed", amount: "$510.00", method: "Card", status: "Paid" },
  { id: "TX-9039", user: "Sadia Karim", amount: "$165.00", method: "SSLCommerz", status: "Failed" },
];

export default function AdminOverviewPage() {
  const [metric, setMetric] = useState<"revenue" | "bookings" | "users">("revenue");

  return (
    <div className="flex flex-col gap-3.5 min-h-[calc(100vh-3rem)] lg:h-[calc(100vh-3rem)] lg:overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">Admin Overview</h1>
          <p className="text-xs text-slate-500">Enterprise fleet governance, revenue, and live activity.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`${BASE}/vehicles/approvals`}
            className="rounded-xl bg-amber-500/15 text-amber-800 ring-1 ring-amber-500/30 px-3 py-1.5 text-xs font-semibold"
          >
            3 Pending Approvals
          </Link>
          <Link
            href={`${BASE}/analytics`}
            className="inline-flex items-center gap-1 rounded-xl bg-blue-600 text-white px-3 py-1.5 text-xs font-semibold hover:bg-blue-700"
          >
            Analytics <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5 shrink-0">
        {KPIS.map(({ label, value, icon: Icon, bar }) => (
          <div
            key={label}
            className="relative overflow-hidden bg-white rounded-2xl border border-slate-200/90 px-3.5 py-2.5 shadow-2xs"
          >
            <span className={`absolute inset-x-0 top-0 h-0.5 bg-linear-to-r ${bar}`} />
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                {label}
              </p>
              <Icon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </div>
            <p className="mt-1 text-base font-bold text-slate-900 tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      {/* Chart + Recent Transactions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-3.5 flex-1 min-h-0">
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs flex flex-col min-h-60">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <h2 className="text-sm font-semibold text-slate-900">Platform Growth</h2>
            <div className="inline-flex rounded-xl bg-slate-100 p-0.5">
              {(["revenue", "bookings", "users"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMetric(key)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize ${
                    metric === key ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={GROWTH_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey={metric}
                  stroke="#2563EB"
                  fill="#3B82F6"
                  fillOpacity={0.14}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Recent Transactions</h2>
              <Link href={`${BASE}/transactions`} className="text-[11px] font-semibold text-blue-600">
                All
              </Link>
            </div>
            {RECENT_TX.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">{tx.user}</p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    {tx.id} • {tx.method}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-slate-900 tabular-nums">{tx.amount}</p>
                  <span
                    className={`text-[10px] font-semibold ${
                      tx.status === "Paid" ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {tx.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200/80 p-3 text-xs space-y-1">
            <p className="font-semibold text-slate-900">Live Booking Activity</p>
            <p className="text-[11px] text-slate-500">
              18 check-ins today • 9 returns scheduled • 99.2% SLA
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
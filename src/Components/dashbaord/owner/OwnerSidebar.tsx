"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Car,
  PlusCircle,
  CalendarClock,
  KeyRound,
  History,
  DollarSign,
  CreditCard,
  Star,
  Bell,
  User,
  Settings,
  LogOut,
} from "lucide-react";

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  count?: number;
}

const BASE = "/dashboard/owner";

const mainLinks: NavItem[] = [
  { name: "Overview", href: BASE, icon: LayoutDashboard },
  { name: "My Vehicles", href: `${BASE}/vehicles`, icon: Car },
  { name: "Add Vehicle", href: `${BASE}/vehicles/add`, icon: PlusCircle, badge: "+ Add" },
  { name: "Booking Requests", href: `${BASE}/bookings/requests`, icon: CalendarClock, count: 4 },
  { name: "Active Rentals", href: `${BASE}/bookings/active`, icon: KeyRound },
  { name: "Rental History", href: `${BASE}/bookings/history`, icon: History },
  { name: "Earnings", href: `${BASE}/earnings`, icon: DollarSign },
  { name: "Payments", href: `${BASE}/payments`, icon: CreditCard },
  { name: "Reviews", href: `${BASE}/reviews`, icon: Star },
  { name: "Notifications", href: `${BASE}/notifications`, icon: Bell },
];

const bottomLinks: NavItem[] = [
  { name: "Profile", href: `${BASE}/profile`, icon: User },
  { name: "Settings", href: `${BASE}/settings`, icon: Settings },
];

export default function OwnerSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    // Clear auth data if stored locally
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.clear();

    // Redirect to login page
    router.replace("/login");
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-40 w-64 bg-[#0B1120] text-slate-300 border-r border-slate-800 flex flex-col justify-between overflow-hidden">
      <div className="flex flex-col min-h-0 flex-1">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-800/80 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-bold flex items-center justify-center">
            D
          </div>
          <div>
            <p className="text-white font-semibold text-base leading-tight">DriveShare</p>
            <p className="text-xs text-slate-400">Vehicle Owner</p>
          </div>
        </div>

        <nav className="px-3 py-4 space-y-1 overflow-y-auto flex-1 [scrollbar-none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {mainLinks.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-600/15 text-blue-400 border border-blue-500/25"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  {item.name}
                </span>
                {item.badge && (
                  <span className="text-[11px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
                {typeof item.count === "number" && (
                  <span className="text-[11px] bg-emerald-500 text-white font-semibold px-2 py-0.5 rounded-full">
                    {item.count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-slate-800/80 space-y-1.5 shrink-0">
        {bottomLinks.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium ${
                active
                  ? "bg-blue-600/15 text-blue-400"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.name}
            </Link>
          );
        })}

        <div className="mt-2 flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-linear-to-tr from-blue-500 to-emerald-500 text-white text-xs font-bold flex items-center justify-center">
              AM
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Alex Mercer</p>
              <p className="text-[11px] text-slate-400">Pro Host</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
            aria-label="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
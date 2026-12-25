"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Briefcase,
  Car,
  CalendarRange,
  CreditCard,
  Star,
  FileBarChart2,
  LineChart,
  Settings,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { clearAuthSession, getStoredToken } from "@/lib/auth-storage";
import { fetchAdminVehicles } from "@/services/vehicles.service";

const BASE = "/dashboard/admin";

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [vehiclesCount, setVehiclesCount] = useState<number | null>(null);

  useEffect(() => {
    let ignore = false;

    const loadVehiclesCount = async () => {
      const token = getStoredToken();
      if (!token) return;

      try {
        const list = await fetchAdminVehicles(token);
        if (ignore) return;
        setVehiclesCount(Array.isArray(list) ? list.length : 0);
      } catch {
        // Sidebar badge should fail silently without blocking navigation
      }
    };

    void loadVehiclesCount();

    const onVehiclesUpdated = () => {
      void loadVehiclesCount();
    };
    window.addEventListener("ridenest:vehicles-updated", onVehiclesUpdated);

    return () => {
      ignore = true;
      window.removeEventListener("ridenest:vehicles-updated", onVehiclesUpdated);
    };
  }, [pathname]);

  const navLinks = useMemo<NavItem[]>(
    () => [
      { name: "Overview", href: BASE, icon: LayoutDashboard },
      { name: "Users", href: `${BASE}/users`, icon: Users },
      { name: "Customers", href: `${BASE}/customers`, icon: UserCheck },
      { name: "Vehicle Owners", href: `${BASE}/owners`, icon: Briefcase },
      {
        name: "Vehicles",
        href: `${BASE}/vehicles`,
        icon: Car,
        badge: vehiclesCount !== null ? String(vehiclesCount) : undefined,
      },
      { name: "Bookings", href: `${BASE}/bookings`, icon: CalendarRange },
      { name: "Payments", href: `${BASE}/payments`, icon: CreditCard },
      { name: "Reviews", href: `${BASE}/reviews`, icon: Star },
      { name: "Reports", href: `${BASE}/reports`, icon: FileBarChart2 },
      { name: "Analytics", href: `${BASE}/analytics`, icon: LineChart },
      { name: "Settings", href: `${BASE}/settings`, icon: Settings },
    ],
    [vehiclesCount]
  );

  const handleLogout = () => {
    clearAuthSession();
    sessionStorage.clear();
    router.replace("/login");
    router.refresh();
  };

  return (
    <aside className="fixed inset-y-0 left-0 z-40 w-64 bg-[#0B1120] text-slate-300 border-r border-slate-800 flex flex-col justify-between overflow-hidden">
      <div className="flex flex-col min-h-0 flex-1">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-800/80 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-tight">
              RideNest
            </p>
            <p className="text-[11px] text-slate-400">Admin Console</p>
          </div>
        </div>

        <nav className="px-3 py-3 space-y-0.5 overflow-y-auto flex-1 [scrollbar-none] [&::-webkit-scrollbar]:hidden">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === BASE
                ? pathname === BASE
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? "bg-blue-600/15 text-blue-400 border border-blue-500/25"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.name}
                </span>
                {item.badge && (
                  <span className="text-[10px] font-semibold bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded-full tabular-nums">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-3 border-t border-slate-800/80 shrink-0">
        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-full bg-linear-to-tr from-blue-500 to-indigo-500 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              AD
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                System Admin
              </p>
              <p className="text-[10px] text-slate-400 truncate">Superuser</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Logout"
            className="text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
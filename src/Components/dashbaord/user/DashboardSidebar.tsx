'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useState, useSyncExternalStore } from 'react';
import { clearAuthSession, getStoredUser } from '@/lib/auth-storage';

const DASHBOARD_BASE = '/dashboard/customer';

const NAV_ITEMS = [
  { label: 'Overview', href: DASHBOARD_BASE, icon: '⊞' },
  { label: 'Browse Vehicles', href: '/rentcar', icon: '🚗' },
  { label: 'My Bookings', href: `${DASHBOARD_BASE}/bookings`, icon: '📅' },
  { label: 'Active Rentals', href: `${DASHBOARD_BASE}/active`, icon: '⏱' },
  { label: 'Booking History', href: `${DASHBOARD_BASE}/history`, icon: '↺' },
  { label: 'Payments', href: `${DASHBOARD_BASE}/payments`, icon: '💳' },
  { label: 'Reviews', href: `${DASHBOARD_BASE}/reviews`, icon: '☆' },
  { label: 'Notifications', href: `${DASHBOARD_BASE}/notifications`, icon: '🔔' },
  { label: 'Profile', href: `${DASHBOARD_BASE}/profile`, icon: '👤' },
  { label: 'Settings', href: `${DASHBOARD_BASE}/settings`, icon: '⚙' },
];

const FALLBACK_USER = { name: 'Alex Rivera' };
let cachedUserKey = '';
let cachedUserSnapshot: { name?: string } | null = null;

function getClientUserSnapshot() {
  const stored = getStoredUser();
  const nextName = stored?.name?.trim() || '';
  if (nextName === cachedUserKey && cachedUserSnapshot) {
    return cachedUserSnapshot;
  }
  cachedUserKey = nextName;
  cachedUserSnapshot = stored ?? FALLBACK_USER;
  return cachedUserSnapshot;
}

function getServerUserSnapshot() {
  return FALLBACK_USER;
}

function subscribeStoredUser(onStoreChange: () => void) {
  if (typeof window === 'undefined') return () => {};

  const handleStorage = () => {
    cachedUserKey = '';
    cachedUserSnapshot = null;
    onStoreChange();
  };

  window.addEventListener('storage', handleStorage);
  window.addEventListener('ridenest-auth-change', handleStorage);
  return () => {
    window.removeEventListener('storage', handleStorage);
    window.removeEventListener('ridenest-auth-change', handleStorage);
  };
}

export default function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const storedUser = useSyncExternalStore(
    subscribeStoredUser,
    getClientUserSnapshot,
    getServerUserSnapshot
  );

  const displayName = storedUser?.name?.trim() || 'Alex Rivera';
  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'AR';

  const isActive = (href: string) => {
    if (href === DASHBOARD_BASE) {
      return pathname === DASHBOARD_BASE || pathname === `${DASHBOARD_BASE}/`;
    }
    if (href === '/rentcar') {
      return pathname === '/rentcar' || pathname.startsWith('/rentcar/');
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = () => {
    clearAuthSession();
    sessionStorage.clear();
    window.dispatchEvent(new Event('ridenest-auth-change'));
    setMobileOpen(false);
    router.replace('/login');
    router.refresh();
  };

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between bg-[#09111f] text-white px-4 h-14 sticky top-0 z-40">
        <Link href="/" className="text-lg font-bold tracking-tight">
          Ride<span className="text-blue-500">Nest</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="p-2 rounded-lg bg-white/10 text-sm cursor-pointer"
          aria-label="Toggle sidebar"
        >
          {mobileOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 bg-[#09111f] text-white flex flex-col justify-between transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 overflow-y-auto no-scrollbar">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 mb-4">
            <span className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-sm">
              R
            </span>
            <span className="text-xl font-bold tracking-tight">
              Ride<span className="text-blue-400">Nest</span>
            </span>
          </Link>

          {/* User Profile Mini Card */}
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5 border border-white/10 mb-4">
            <div className="h-9 w-9 rounded-full bg-blue-500/30 border border-blue-400/40 flex items-center justify-center text-xs font-bold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{displayName}</p>
              <p className="text-[11px] text-slate-400">Customer</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="space-y-0.5">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="w-5 text-center text-xs">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Logout */}
        <div className="p-3 border-t border-white/10">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium text-slate-300 hover:bg-rose-500/15 hover:text-rose-300 transition-colors cursor-pointer"
          >
            <span className="w-5 text-center text-xs">⏻</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
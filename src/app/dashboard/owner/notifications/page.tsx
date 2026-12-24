"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CalendarClock,
  DollarSign,
  Star,
  ShieldAlert,
  CheckCheck,
  Trash2,
  Search,
  ArrowUpRight,
} from "lucide-react";

const BASE = "/dashboard/owner";

type NotificationCategory = "booking" | "payment" | "review" | "system";
type FilterKey = "ALL" | "UNREAD" | NotificationCategory;

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  time: string;
  read: boolean;
  href?: string;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "NTF-101",
    title: "New Booking Request",
    message: "Sarah Jenkins requested Tesla Model 3 Long Range (Oct 25 → Oct 28).",
    category: "booking",
    time: "10 min ago",
    read: false,
    href: `${BASE}/bookings/requests`,
  },
  {
    id: "NTF-102",
    title: "Payout Completed",
    message: "Your payout of $1,840.00 to Bank •••• 4821 has been settled.",
    category: "payment",
    time: "2 hours ago",
    read: false,
    href: `${BASE}/payments`,
  },
  {
    id: "NTF-103",
    title: "New 5-Star Review",
    message: "Marcus Vance left a 5-star review on BMW X5 xDrive40i.",
    category: "review",
    time: "5 hours ago",
    read: false,
    href: `${BASE}/reviews`,
  },
  {
    id: "NTF-104",
    title: "Rental Started",
    message: "David Kim checked in and started the trip for Porsche Macan S.",
    category: "booking",
    time: "1 day ago",
    read: true,
    href: `${BASE}/bookings/active`,
  },
  {
    id: "NTF-105",
    title: "Insurance Document Reminder",
    message: "Your Audi Q7 Quattro insurance policy expires in 14 days.",
    category: "system",
    time: "2 days ago",
    read: true,
    href: `${BASE}/vehicles`,
  },
];

const CATEGORY_META: Record<
  NotificationCategory,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge: string;
  }
> = {
  booking: {
    label: "Booking",
    icon: CalendarClock,
    badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
  },
  payment: {
    label: "Payment",
    icon: DollarSign,
    badge: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
  },
  review: {
    label: "Review",
    icon: Star,
    badge: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
  },
  system: {
    label: "System",
    icon: ShieldAlert,
    badge: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
  },
};

export default function OwnerNotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [filter, setFilter] = useState<FilterKey>("ALL");
  const [search, setSearch] = useState("");

  const unreadCount = useMemo(
    () => items.filter((n) => !n.read).length,
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((n) => {
      const okFilter =
        filter === "ALL"
          ? true
          : filter === "UNREAD"
          ? !n.read
          : n.category === filter;

      const okSearch =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.message.toLowerCase().includes(q);

      return okFilter && okSearch;
    });
  }, [items, filter, search]);

  const markAllAsRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearRead = () => {
    setItems((prev) => prev.filter((n) => !n.read));
  };

  const toggleRead = (id: string) => {
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
    );
  };

  const removeNotification = (id: string) => {
    setItems((prev) => prev.filter((n) => n.id !== id));
  };

  const tabs: { key: FilterKey; label: string }[] = [
    { key: "ALL", label: "All" },
    { key: "UNREAD", label: `Unread (${unreadCount})` },
    { key: "booking", label: "Bookings" },
    { key: "payment", label: "Payments" },
    { key: "review", label: "Reviews" },
    { key: "system", label: "System" },
  ];

  return (
    <div className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              Notifications
            </h1>
            {unreadCount > 0 && (
              <span className="inline-flex items-center rounded-full bg-blue-600 px-2 py-0.5 text-[11px] font-semibold text-white tabular-nums">
                {unreadCount} new
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Stay updated on booking requests, payouts, reviews, and fleet alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
            Mark all read
          </button>

          <button
            type="button"
            onClick={clearRead}
            disabled={items.every((n) => !n.read)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear read
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-2.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="relative flex-1 min-w-50 max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notifications..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50/70 border border-slate-200/80 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
        </div>

        <div className="inline-flex flex-wrap items-center rounded-xl bg-slate-100 p-1 gap-0.5">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                filter === tab.key
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notification List */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex-1 min-h-0 overflow-y-auto divide-y divide-slate-100 [scrollbar-none] [&::-webkit-scrollbar]:hidden">
        {filteredItems.map((item) => {
          const meta = CATEGORY_META[item.category];
          const Icon = meta.icon;

          return (
            <div
              key={item.id}
              className={`flex items-start gap-3.5 p-4 transition-colors ${
                item.read ? "bg-white hover:bg-slate-50/70" : "bg-blue-50/35 hover:bg-blue-50/60"
              }`}
            >
              <div className={`p-2.5 rounded-xl shrink-0 ${meta.badge}`}>
                <Icon className="w-4 h-4" />
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {item.title}
                    </p>
                    {!item.read && (
                      <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {item.time}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.message}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {item.href && (
                    <Link
                      href={item.href}
                      onClick={() => {
                        if (!item.read) toggleRead(item.id);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline"
                    >
                      View {meta.label}
                      <ArrowUpRight className="w-3 h-3" />
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleRead(item.id)}
                    className="text-[11px] font-medium text-slate-500 hover:text-slate-800"
                  >
                    {item.read ? "Mark as unread" : "Mark as read"}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => removeNotification(item.id)}
                aria-label={`Delete ${item.title}`}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}

        {filteredItems.length === 0 && (
          <div className="h-full min-h-55 flex flex-col items-center justify-center p-10 text-center space-y-2">
            <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-slate-800">
              No notifications found
            </p>
            <p className="text-xs text-slate-500">
              You&apos;re all caught up! New alerts will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
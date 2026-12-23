'use client';

import Link from 'next/link';
import React, { useMemo, useState } from 'react';

type NotificationCategory = 'booking' | 'payment' | 'system';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  timestamp: string;
  read: boolean;
  actionLabel?: string;
  actionHref?: string;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'NTF-301',
    title: 'Upcoming Pickup Reminder',
    message:
      'Your Range Rover Sport (RN-1051) pickup is scheduled at SFO Terminal 2 in 2 days at 10:00 AM.',
    category: 'booking',
    timestamp: '10 mins ago',
    read: false,
    actionLabel: 'View Booking',
    actionHref: '/dashboard/bookings',
  },
  {
    id: 'NTF-300',
    title: 'Payment Confirmed',
    message:
      'We received your payment of $375.00 via SSLCommerz for BMW R 1250 GS Adventure (RN-1048).',
    category: 'payment',
    timestamp: '2 hours ago',
    read: false,
    actionLabel: 'View Receipt',
    actionHref: '/dashboard/payments',
  },
  {
    id: 'NTF-298',
    title: 'Share Your Trip Feedback',
    message:
      'Your Porsche Taycan 4S rental (RN-1042) is ready for a review. Tell other renters how it went.',
    category: 'system',
    timestamp: 'Yesterday',
    read: false,
    actionLabel: 'Write Review',
    actionHref: '/dashboard/reviews',
  },
  {
    id: 'NTF-295',
    title: 'Rental Extension Available',
    message:
      'Need more time with your active rental? You can request an instant +1 day extension from your dashboard.',
    category: 'booking',
    timestamp: '3 days ago',
    read: true,
    actionLabel: 'Active Rentals',
    actionHref: '/dashboard/active',
  },
  {
    id: 'NTF-291',
    title: 'Refund Processed',
    message:
      'Your refund of $110.00 for Ducati Monster 937 (RN-0998) has been returned to your Visa •••• 4242.',
    category: 'payment',
    timestamp: '1 week ago',
    read: true,
    actionLabel: 'Payment History',
    actionHref: '/dashboard/payments',
  },
];

const CATEGORY_META: Record<
  NotificationCategory,
  { label: string; badgeClass: string; iconBg: string; icon: string }
> = {
  booking: {
    label: 'Booking',
    badgeClass: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
    iconBg: 'bg-blue-50 text-blue-600',
    icon: '📅',
  },
  payment: {
    label: 'Payment',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
    iconBg: 'bg-emerald-50 text-emerald-600',
    icon: '💳',
  },
  system: {
    label: 'System',
    badgeClass: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/20',
    iconBg: 'bg-amber-50 text-amber-600',
    icon: '🔔',
  },
};

type FilterTab = 'all' | 'unread' | NotificationCategory;

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      if (activeTab === 'all') return true;
      if (activeTab === 'unread') return !item.read;
      return item.category === activeTab;
    });
  }, [notifications, activeTab]);

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  const toggleRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, read: !item.read } : item
      )
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const tabs: { key: FilterTab; label: string }[] = [
    { key: 'all', label: `All (${notifications.length})` },
    { key: 'unread', label: `Unread (${unreadCount})` },
    { key: 'booking', label: 'Bookings' },
    { key: 'payment', label: 'Payments' },
    { key: 'system', label: 'System' },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Notifications
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Stay updated on pickup reminders, payments, and account alerts.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={unreadCount === 0}
            onClick={markAllAsRead}
            className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors cursor-pointer"
          >
            Mark all as read
          </button>
          {notifications.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors cursor-pointer"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-3 shadow-xs flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'bg-[#09111f] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Notification List */}
      {filteredNotifications.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-12 text-center shadow-xs">
          <p className="text-sm font-semibold text-slate-900">
            No notifications here
          </p>
          <p className="text-xs text-slate-500 mt-1">
            You&apos;re all caught up with your RideNest alerts.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((item) => {
            const meta = CATEGORY_META[item.category];
            return (
              <article
                key={item.id}
                className={`rounded-2xl border p-4 sm:p-5 transition-all flex items-start gap-4 ${
                  item.read
                    ? 'bg-white border-slate-200/80 shadow-xs'
                    : 'bg-blue-50/40 border-blue-200/90 shadow-xs'
                }`}
              >
                {/* Icon */}
                <div
                  className={`h-10 w-10 rounded-xl flex items-center justify-center text-sm shrink-0 ${meta.iconBg}`}
                >
                  {meta.icon}
                </div>

                {/* Body */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      {!item.read && (
                        <span className="h-2 w-2 rounded-full bg-blue-600 shrink-0" />
                      )}
                      <h2 className="text-sm font-bold text-slate-900">
                        {item.title}
                      </h2>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-slate-400 shrink-0">
                      {item.timestamp}
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                    {item.message}
                  </p>

                  {/* Actions */}
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      {item.actionHref && item.actionLabel && (
                        <Link
                          href={item.actionHref}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                        >
                          {item.actionLabel} &rarr;
                        </Link>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => toggleRead(item.id)}
                        className="text-slate-500 hover:text-slate-900 cursor-pointer"
                      >
                        {item.read ? 'Mark unread' : 'Mark read'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteNotification(item.id)}
                        className="text-rose-600 hover:text-rose-700 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
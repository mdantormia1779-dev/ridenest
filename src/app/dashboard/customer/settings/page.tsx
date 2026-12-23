'use client';

import React, { useState } from 'react';

interface NotificationPrefs {
  pickupReminders: boolean;
  paymentReceipts: boolean;
  promotionalOffers: boolean;
  smsAlerts: boolean;
}

export default function SettingsPage() {
  // Preferences
  const [currency, setCurrency] = useState('USD ($)');
  const [timezone, setTimezone] = useState('America/Los_Angeles (PST)');
  const [defaultStation, setDefaultStation] = useState('Downtown Station');

  // Security
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Notifications
  const [prefs, setPrefs] = useState<NotificationPrefs>({
    pickupReminders: true,
    paymentReceipts: true,
    promotionalOffers: false,
    smsAlerts: true,
  });

  // UI feedback & Danger modal
  const [toast, setToast] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handlePreferencesSave = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Account preferences updated.');
  };

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      showToast('Please fill in current and new password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('New password and confirmation do not match.');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    showToast('Password updated successfully.');
  };

  const togglePref = (key: keyof NotificationPrefs) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      showToast('Notification settings saved.');
      return next;
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Account Settings
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your security, rental preferences, alert channels, and active sessions.
        </p>
      </div>

      {/* Toast */}
      {toast && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center justify-between">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-emerald-700 hover:text-emerald-950 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* 1. Rental & Regional Preferences */}
      <form
        onSubmit={handlePreferencesSave}
        className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-5"
      >
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">
            Rental &amp; Regional Preferences
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Customize currency display, timezone, and default pickup point.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">
              Display Currency
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            >
              <option>USD ($)</option>
              <option>EUR (€)</option>
              <option>GBP (£)</option>
              <option>BDT (৳)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">
              Timezone
            </label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            >
              <option>America/Los_Angeles (PST)</option>
              <option>America/New_York (EST)</option>
              <option>Europe/London (GMT)</option>
              <option>Asia/Dhaka (BST)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1.5">
              Preferred Pickup Hub
            </label>
            <select
              value={defaultStation}
              onChange={(e) => setDefaultStation(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            >
              <option>Downtown Station</option>
              <option>SFO Terminal 2</option>
              <option>LAX Central Hub</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="rounded-xl bg-[#09111f] hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </form>

      {/* 2. Security & Password */}
      <section className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Security &amp; Authentication
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Update your password and protect your account with two-factor authentication.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !twoFactorEnabled;
              setTwoFactorEnabled(next);
              showToast(
                next
                  ? 'Two-factor authentication enabled.'
                  : 'Two-factor authentication disabled.'
              );
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
              twoFactorEnabled
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                twoFactorEnabled ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            />
            2FA: {twoFactorEnabled ? 'Enabled' : 'Disabled'}
          </button>
        </div>

        <form onSubmit={handlePasswordUpdate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 characters"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors cursor-pointer"
            >
              Update Password
            </button>
          </div>
        </form>
      </section>

      {/* 3. Notification Channels */}
      <section className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">
            Notification Preferences
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Choose which updates you want to receive.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {(
            [
              {
                key: 'pickupReminders',
                title: 'Pickup & Return Reminders',
                desc: 'Get alerted 24 hours before vehicle pickup and return deadlines.',
              },
              {
                key: 'paymentReceipts',
                title: 'Payment Receipts & Refunds',
                desc: 'Receive invoices and refund confirmations automatically.',
              },
              {
                key: 'smsAlerts',
                title: 'SMS Trip Alerts',
                desc: 'Urgent roadside assistance and gate-pass codes via SMS.',
              },
              {
                key: 'promotionalOffers',
                title: 'Deals & Seasonal Discounts',
                desc: 'Occasional offers on weekend cars and motorcycles.',
              },
            ] as const
          ).map((row) => {
            const checked = prefs[row.key];
            return (
              <div
                key={row.key}
                className="py-3.5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {row.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{row.desc}</p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  onClick={() => togglePref(row.key)}
                  className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer shrink-0 ${
                    checked ? 'bg-blue-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                      checked ? 'translate-x-5.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Active Sessions */}
      <section className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">Active Sessions</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Devices currently signed in to your RideNest account.
          </p>
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-100 p-3.5">
            <div>
              <p className="font-semibold text-slate-900">
                Chrome on Desktop &bull; Current Session
              </p>
              <p className="text-slate-500 mt-0.5">San Francisco, CA &bull; Active now</p>
            </div>
            <span className="rounded-full bg-emerald-50 text-emerald-700 px-2.5 py-0.5 text-[11px] font-semibold">
              Active
            </span>
          </div>
        </div>
      </section>

      {/* 5. Danger Zone */}
      <section className="rounded-2xl bg-rose-50/50 border border-rose-200/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-rose-900">Delete Account</h2>
          <p className="text-xs text-rose-700/80 mt-0.5">
            Permanently remove your RideNest account and saved booking data.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowDeleteModal(true)}
          className="rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer shrink-0"
        >
          Request Deletion
        </button>
      </section>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div
          onClick={() => setShowDeleteModal(false)}
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 shadow-xl space-y-4"
          >
            <h3 className="text-lg font-bold text-slate-900">
              Confirm Account Deletion
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              This action cannot be undone. Any active rentals must be completed before closing your account.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  showToast('Account deletion request submitted.');
                }}
                className="rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
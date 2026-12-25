"use client";

import React, { useState } from "react";
import {
  Sliders,
  Bell,
  Shield,
  CreditCard,
  Save,
  CheckCircle2,
  Lock,
  Globe,
  Building2,
  AlertTriangle,
} from "lucide-react";
import { getStoredToken } from "@/lib/auth-storage";
import { changeUserPassword } from "@/services/auth.service";

type SettingsTab = "general" | "notifications" | "security" | "payouts";

interface ToggleItemProps {
  label: string;
  description: string;
  enabled: boolean;
  onToggle: () => void;
}

function ToggleRow({ label, description, enabled, onToggle }: ToggleItemProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-slate-100 last:border-b-0">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-800">{label}</p>
        <p className="text-[11px] text-slate-500 mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        onClick={onToggle}
        role="switch"
        aria-checked={enabled}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors ${
          enabled ? "bg-blue-600" : "bg-slate-200"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform mt-0.5 ${
            enabled ? "translate-x-4.5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

export default function OwnerSettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const [savedNotice, setSavedNotice] = useState(false);

  // General
  const [currency, setCurrency] = useState("USD");
  const [timezone, setTimezone] = useState("America/Chicago");
  const [instantBook, setInstantBook] = useState(false);
  const [autoAcceptRepeat, setAutoAcceptRepeat] = useState(true);

  // Notifications
  const [emailBookings, setEmailBookings] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [payoutEmails, setPayoutEmails] = useState(true);
  const [marketingTips, setMarketingTips] = useState(false);

  // Security
  const [twoFactor, setTwoFactor] = useState(true);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Payouts
  const [payoutSchedule, setPayoutSchedule] = useState("weekly");
  const [bankAccount, setBankAccount] = useState("Bank •••• 4821");
  const [minThreshold, setMinThreshold] = useState("100");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (activeTab === "security") {
      setPasswordMessage(null);

      if (!currentPassword || !newPassword) {
        setPasswordMessage({
          type: "error",
          text: "Please fill in current and new password.",
        });
        return;
      }
      if (newPassword.length < 6) {
        setPasswordMessage({
          type: "error",
          text: "New password must be at least 6 characters.",
        });
        return;
      }
      if (newPassword !== confirmPassword) {
        setPasswordMessage({
          type: "error",
          text: "New password and confirmation do not match.",
        });
        return;
      }

      const token = getStoredToken();
      if (!token) {
        setPasswordMessage({
          type: "error",
          text: "Please sign in again to update your password.",
        });
        return;
      }

      setIsUpdatingPassword(true);
      try {
        const res = await changeUserPassword(token, {
          currentPassword,
          newPassword,
        });

        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setPasswordMessage({
          type: "success",
          text: res?.message || "Password updated successfully.",
        });
      } catch (err) {
        setPasswordMessage({
          type: "error",
          text:
            err instanceof Error ? err.message : "Failed to update password.",
        });
      } finally {
        setIsUpdatingPassword(false);
      }
      return;
    }

    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const tabs: {
    key: SettingsTab;
    label: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { key: "general", label: "General", desc: "Currency & booking rules", icon: Sliders },
    { key: "notifications", label: "Notifications", desc: "Email & SMS alerts", icon: Bell },
    { key: "security", label: "Security", desc: "Password & 2FA", icon: Shield },
    { key: "payouts", label: "Payouts", desc: "Bank & schedule", icon: CreditCard },
  ];

  return (
    <div className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            Account Settings
          </h1>
          <p className="text-xs text-slate-500">
            Configure preferences, alerts, security, and payout schedules.
          </p>
        </div>

        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Settings saved successfully
          </span>
        )}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-3.5 flex-1 min-h-0">
        {/* Left Tab Navigation */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-2.5 shadow-2xs flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible shrink-0 h-fit">
          {tabs.map(({ key, label, desc, icon: Icon }) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setActiveTab(key);
                  setPasswordMessage(null);
                }}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all shrink-0 lg:w-full ${
                  active
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? "text-blue-400" : "text-slate-400"
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold leading-tight">{label}</p>
                  <p
                    className={`hidden lg:block text-[10px] truncate mt-0.5 ${
                      active ? "text-slate-300" : "text-slate-400"
                    }`}
                  >
                    {desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Settings Panel */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex flex-col justify-between gap-4 overflow-y-auto [scrollbar-none] [&::-webkit-scrollbar]:hidden"
        >
          {/* General Tab */}
          {activeTab === "general" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Globe className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-semibold text-slate-900">
                  General Preferences
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Display Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  >
                    <option value="USD">USD ($) — US Dollar</option>
                    <option value="EUR">EUR (€) — Euro</option>
                    <option value="GBP">GBP (£) — British Pound</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Timezone
                  </label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  >
                    <option value="America/Chicago">Central Time (US &amp; Canada)</option>
                    <option value="America/New_York">Eastern Time (US &amp; Canada)</option>
                    <option value="UTC">UTC</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50/70 border border-slate-200/70 px-4">
                <ToggleRow
                  label="Instant Booking"
                  description="Allow verified renters to book available vehicles without manual approval."
                  enabled={instantBook}
                  onToggle={() => setInstantBook((v) => !v)}
                />
                <ToggleRow
                  label="Auto-accept Repeat Renters"
                  description="Automatically approve requests from customers with 5-star history."
                  enabled={autoAcceptRepeat}
                  onToggle={() => setAutoAcceptRepeat((v) => !v)}
                />
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === "notifications" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Bell className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Notification Preferences
                </h2>
              </div>

              <div className="rounded-xl bg-slate-50/70 border border-slate-200/70 px-4">
                <ToggleRow
                  label="Booking Request Emails"
                  description="Get notified immediately when a renter submits a new booking request."
                  enabled={emailBookings}
                  onToggle={() => setEmailBookings((v) => !v)}
                />
                <ToggleRow
                  label="SMS Pickup & Return Alerts"
                  description="Receive text reminders 2 hours before trip start and return time."
                  enabled={smsAlerts}
                  onToggle={() => setSmsAlerts((v) => !v)}
                />
                <ToggleRow
                  label="Payout Confirmation Emails"
                  description="Email receipts whenever a payout is initiated or settled to your bank."
                  enabled={payoutEmails}
                  onToggle={() => setPayoutEmails((v) => !v)}
                />
                <ToggleRow
                  label="Pricing & Demand Tips"
                  description="Occasional insights to optimize daily rates for local weekends."
                  enabled={marketingTips}
                  onToggle={() => setMarketingTips((v) => !v)}
                />
              </div>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === "security" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Lock className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Password &amp; Account Security
                </h2>
              </div>

              {passwordMessage && (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between ${
                    passwordMessage.type === "error"
                      ? "border-red-200 bg-red-50 text-red-700"
                      : "border-emerald-200 bg-emerald-50 text-emerald-800"
                  }`}
                >
                  <span>{passwordMessage.text}</span>
                  <button
                    type="button"
                    onClick={() => setPasswordMessage(null)}
                    className="opacity-70 hover:opacity-100 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => {
                      setCurrentPassword(e.target.value);
                      if (passwordMessage) setPasswordMessage(null);
                    }}
                    placeholder="••••••••"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (passwordMessage) setPasswordMessage(null);
                    }}
                    placeholder="Min 6 characters"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (passwordMessage) setPasswordMessage(null);
                    }}
                    placeholder="Repeat new password"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="rounded-xl bg-slate-50/70 border border-slate-200/70 px-4">
                <ToggleRow
                  label="Two-Factor Authentication (2FA)"
                  description="Require a verification code on new devices when signing in."
                  enabled={twoFactor}
                  onToggle={() => setTwoFactor((v) => !v)}
                />
              </div>

              <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-rose-800">
                      Deactivate Owner Account
                    </p>
                    <p className="text-[11px] text-rose-600">
                      Temporarily hides all vehicle listings from RideNest search.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="px-3 py-1.5 rounded-lg border border-rose-300 bg-white text-xs font-semibold text-rose-600 hover:bg-rose-600 hover:text-white transition-colors"
                >
                  Deactivate
                </button>
              </div>
            </div>
          )}

          {/* Payouts Tab */}
          {activeTab === "payouts" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Building2 className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Payout Preferences
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Default Payout Method
                  </label>
                  <select
                    value={bankAccount}
                    onChange={(e) => setBankAccount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  >
                    <option value="Bank •••• 4821">Bank •••• 4821 (Primary)</option>
                    <option value="Stripe Express •••• 9012">Stripe Express •••• 9012</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Automatic Payout Schedule
                  </label>
                  <select
                    value={payoutSchedule}
                    onChange={(e) => setPayoutSchedule(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  >
                    <option value="daily">Daily (Next business day)</option>
                    <option value="weekly">Weekly (Every Monday)</option>
                    <option value="monthly">Monthly (1st of month)</option>
                    <option value="manual">Manual withdrawal only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Minimum Auto-Payout Threshold ($)
                  </label>
                  <input
                    type="number"
                    min="50"
                    value={minThreshold}
                    onChange={(e) => setMinThreshold(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Footer Save Bar */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="submit"
              disabled={activeTab === "security" && isUpdatingPassword}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {activeTab === "security"
                ? isUpdatingPassword
                  ? "Updating..."
                  : "Update Password"
                : "Save Preferences"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
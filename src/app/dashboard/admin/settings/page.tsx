"use client";

import React, { useState } from "react";
import {
  Sliders,
  Bell,
  Shield,
  Percent,
  Save,
  CheckCircle2,
  Lock,
  Globe,
  AlertTriangle,
  Database,
} from "lucide-react";
import { getStoredToken } from "@/lib/auth-storage";
import { changeUserPassword } from "@/services/auth.service";

type AdminSettingsTab = "general" | "commissions" | "notifications" | "security";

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

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<AdminSettingsTab>("general");
  const [savedNotice, setSavedNotice] = useState(false);

  // General (Platform Config)
  const [platformName, setPlatformName] = useState("RideNest");
  const [supportEmail, setSupportEmail] = useState("support@ridenest.com");
  const [currency, setCurrency] = useState("USD");
  const [timezone, setTimezone] = useState("America/Chicago");
  const [autoApproveHosts, setAutoApproveHosts] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  // Commissions & Fees
  const [commissionRate, setCommissionRate] = useState("15");
  const [renterServiceFee, setRenterServiceFee] = useState("5");
  const [taxRate, setTaxRate] = useState("8");
  const [payoutSchedule, setPayoutSchedule] = useState("weekly");
  const [minPayoutThreshold, setMinPayoutThreshold] = useState("100");

  // Notifications (Admin Alerts)
  const [newHostAlerts, setNewHostAlerts] = useState(true);
  const [disputeAlerts, setDisputeAlerts] = useState(true);
  const [highValueBookingAlerts, setHighValueBookingAlerts] = useState(true);
  const [systemErrorAlerts, setSystemErrorAlerts] = useState(true);

  // Security
  const [twoFactor, setTwoFactor] = useState(true);
  const [auditLogging, setAuditLogging] = useState(true);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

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
          text: res?.message || "Admin password updated successfully.",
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

    // TODO: Connect API endpoints for general, commissions, and notifications
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  const tabs: {
    key: AdminSettingsTab;
    label: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      key: "general",
      label: "General",
      desc: "Platform & site rules",
      icon: Sliders,
    },
    {
      key: "commissions",
      label: "Commissions & Fees",
      desc: "Rates, tax & payouts",
      icon: Percent,
    },
    {
      key: "notifications",
      label: "System Alerts",
      desc: "Admin email triggers",
      icon: Bell,
    },
    {
      key: "security",
      label: "Security",
      desc: "Password, 2FA & logs",
      icon: Shield,
    },
  ];

  return (
    <div className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            Admin Settings
          </h1>
          <p className="text-xs text-slate-500">
            Manage platform configuration, commission rates, system alerts, and admin security.
          </p>
        </div>

        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Platform settings saved successfully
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
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all shrink-0 lg:w-full cursor-pointer ${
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
                  Platform Configuration
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Platform Name
                  </label>
                  <input
                    type="text"
                    value={platformName}
                    onChange={(e) => setPlatformName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Support Email
                  </label>
                  <input
                    type="email"
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Default Currency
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
                    System Timezone
                  </label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  >
                    <option value="America/Chicago">Central Time (US &amp; Canada)</option>
                    <option value="America/New_York">Eastern Time (US &amp; Canada)</option>
                    <option value="Asia/Dhaka">Bangladesh Standard Time (BST)</option>
                    <option value="UTC">UTC</option>
                  </select>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50/70 border border-slate-200/70 px-4">
                <ToggleRow
                  label="Auto-approve New Vehicle Owners"
                  description="Skip manual KYC/admin verification when new hosts register."
                  enabled={autoApproveHosts}
                  onToggle={() => setAutoApproveHosts((v) => !v)}
                />
                <ToggleRow
                  label="Maintenance Mode"
                  description="Temporarily pause bookings and display a maintenance banner to users."
                  enabled={maintenanceMode}
                  onToggle={() => setMaintenanceMode((v) => !v)}
                />
              </div>
            </div>
          )}

          {/* Commissions & Fees Tab */}
          {activeTab === "commissions" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Percent className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Commissions, Fees &amp; Payout Rules
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Platform Commission (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={commissionRate}
                    onChange={(e) => setCommissionRate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Renter Service Fee (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="30"
                    value={renterServiceFee}
                    onChange={(e) => setRenterServiceFee(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Default Tax / VAT (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="30"
                    value={taxRate}
                    onChange={(e) => setTaxRate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Global Host Payout Schedule
                  </label>
                  <select
                    value={payoutSchedule}
                    onChange={(e) => setPayoutSchedule(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  >
                    <option value="daily">Daily (Next business day)</option>
                    <option value="weekly">Weekly (Every Monday)</option>
                    <option value="biweekly">Bi-weekly (1st &amp; 15th)</option>
                    <option value="manual">Manual admin approval only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Minimum Host Payout Threshold ($)
                  </label>
                  <input
                    type="number"
                    min="10"
                    value={minPayoutThreshold}
                    onChange={(e) => setMinPayoutThreshold(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Notifications / System Alerts Tab */}
          {activeTab === "notifications" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Bell className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Admin &amp; System Alerts
                </h2>
              </div>

              <div className="rounded-xl bg-slate-50/70 border border-slate-200/70 px-4">
                <ToggleRow
                  label="New Owner / Host Applications"
                  description="Receive email alerts when a new vehicle owner awaits approval."
                  enabled={newHostAlerts}
                  onToggle={() => setNewHostAlerts((v) => !v)}
                />
                <ToggleRow
                  label="Dispute & Damage Reports"
                  description="Immediate notification whenever a renter or host opens a claim."
                  enabled={disputeAlerts}
                  onToggle={() => setDisputeAlerts((v) => !v)}
                />
                <ToggleRow
                  label="High-Value Booking Alerts"
                  description="Get notified for bookings exceeding $1,000 for fraud review."
                  enabled={highValueBookingAlerts}
                  onToggle={() => setHighValueBookingAlerts((v) => !v)}
                />
                <ToggleRow
                  label="Payment & System Error Logs"
                  description="Alert admins on failed Stripe webhooks or critical server errors."
                  enabled={systemErrorAlerts}
                  onToggle={() => setSystemErrorAlerts((v) => !v)}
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
                  Admin Password &amp; Security Controls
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
                  label="Enforce Two-Factor Authentication (2FA)"
                  description="Require all admin accounts to verify sign-ins with an OTP."
                  enabled={twoFactor}
                  onToggle={() => setTwoFactor((v) => !v)}
                />
                <ToggleRow
                  label="Admin Audit Logging"
                  description="Record every approval, suspension, and fee change for compliance."
                  enabled={auditLogging}
                  onToggle={() => setAuditLogging((v) => !v)}
                />
              </div>

              <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-rose-800">
                      Clear Platform Cache
                    </p>
                    <p className="text-[11px] text-rose-600">
                      Purge cached vehicle listings, search results, and dashboard metrics.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSavedNotice(true);
                    window.setTimeout(() => setSavedNotice(false), 2500);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-300 bg-white text-xs font-semibold text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                >
                  <Database className="w-3.5 h-3.5" />
                  Clear Cache
                </button>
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
                  : "Update Admin Password"
                : "Save Settings"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
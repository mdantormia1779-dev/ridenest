"use client";

import React, { useState } from "react";
import {
  Settings,
  CreditCard,
  Bell,
  ShieldCheck,
  Save,
  RotateCcw,
  CheckCircle2,
  Globe,
  Mail,
  Lock,
} from "lucide-react";

type SettingsTab = "general" | "payments" | "notifications" | "security";

interface AdminSettings {
  platformName: string;
  supportEmail: string;
  currency: "USD" | "BDT";
  timezone: string;
  maintenanceMode: boolean;
  commissionPercent: number;
  defaultDeposit: number;
  sslCommerzSandbox: boolean;
  autoApproveVehicles: boolean;
  emailOnNewBooking: boolean;
  emailOnFlaggedReview: boolean;
  emailOnPayoutRequest: boolean;
  requireTwoFactor: boolean;
  sessionTimeoutMinutes: number;
}

const DEFAULT_SETTINGS: AdminSettings = {
  platformName: "DriveShare",
  supportEmail: "support@driveshare.app",
  currency: "USD",
  timezone: "Asia/Dhaka (UTC+6)",
  maintenanceMode: false,
  commissionPercent: 10,
  defaultDeposit: 150,
  sslCommerzSandbox: true,
  autoApproveVehicles: false,
  emailOnNewBooking: true,
  emailOnFlaggedReview: true,
  emailOnPayoutRequest: true,
  requireTwoFactor: true,
  sessionTimeoutMinutes: 60,
};

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 border-b border-slate-100 last:border-b-0">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-800">{title}</p>
        <p className="text-[11px] text-slate-500 mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
          checked ? "bg-blue-600" : "bg-slate-200"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transform transition-transform mt-0.5 ${
            checked ? "translate-x-4.5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const [form, setForm] = useState<AdminSettings>(DEFAULT_SETTINGS);
  const [savedNotice, setSavedNotice] = useState(false);

  const update = <K extends keyof AdminSettings>(
    key: K,
    value: AdminSettings[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSavedNotice(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleReset = () => {
    setForm(DEFAULT_SETTINGS);
    setSavedNotice(false);
  };

  const tabs: Array<{
    id: SettingsTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "general", label: "General", icon: Settings },
    { id: "payments", label: "Payments & Fees", icon: CreditCard },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: ShieldCheck },
  ];

  return (
    <form
      onSubmit={handleSave}
      className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              Admin Settings
            </h1>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                <CheckCircle2 className="w-3 h-3" />
                Changes saved
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Configure platform defaults, payment gateway mode, alerts, and admin security policies.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            Reset
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700 transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Save Changes
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 flex-1 min-h-0">
        {/* Sidebar Tabs */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-2.5 flex lg:flex-col gap-1 overflow-x-auto shrink-0 h-fit">
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? "bg-blue-50 text-blue-700 ring-1 ring-blue-200/80"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? "text-blue-600" : "text-slate-400"
                  }`}
                />
                {label}
              </button>
            );
          })}
        </div>

        {/* Settings Panel */}
        <div className="lg:col-span-9 bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 overflow-auto">
          {activeTab === "general" && (
            <div className="space-y-5 max-w-2xl">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-blue-600" />
                  General Platform Configuration
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Identity, default currency, and fleet moderation behavior.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Platform Name
                  </label>
                  <input
                    type="text"
                    value={form.platformName}
                    onChange={(e) => update("platformName", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Support Email
                  </label>
                  <input
                    type="email"
                    value={form.supportEmail}
                    onChange={(e) => update("supportEmail", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Default Currency
                  </label>
                  <select
                    value={form.currency}
                    onChange={(e) =>
                      update("currency", e.target.value as "USD" | "BDT")
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="BDT">BDT (৳)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Timezone
                  </label>
                  <input
                    type="text"
                    value={form.timezone}
                    onChange={(e) => update("timezone", e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="pt-2">
                <ToggleRow
                  title="Auto-approve new vehicle listings"
                  description="Skip manual admin review when verified owners submit a vehicle."
                  checked={form.autoApproveVehicles}
                  onChange={(v) => update("autoApproveVehicles", v)}
                />
                <ToggleRow
                  title="Maintenance Mode"
                  description="Temporarily pause new customer bookings during system updates."
                  checked={form.maintenanceMode}
                  onChange={(v) => update("maintenanceMode", v)}
                />
              </div>
            </div>
          )}

          {activeTab === "payments" && (
            <div className="space-y-5 max-w-2xl">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-blue-600" />
                  Payments, Commission &amp; Gateway
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Manage platform commission splits, deposit defaults, and SSLCommerz mode.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Platform Commission (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={form.commissionPercent}
                    onChange={(e) =>
                      update("commissionPercent", Number(e.target.value))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Default Security Deposit ($)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={10}
                    value={form.defaultDeposit}
                    onChange={(e) =>
                      update("defaultDeposit", Number(e.target.value))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 tabular-nums"
                  />
                </div>
              </div>

              <div className="pt-2">
                <ToggleRow
                  title="SSLCommerz Sandbox Mode"
                  description="Route all checkout transactions through the SSLCommerz test environment."
                  checked={form.sslCommerzSandbox}
                  onChange={(v) => update("sslCommerzSandbox", v)}
                />
              </div>

              <div className="rounded-xl bg-blue-50/80 border border-blue-200/80 p-3.5 text-xs text-blue-800">
                Current split: <span className="font-bold">{form.commissionPercent}%</span>{" "}
                platform fee and{" "}
                <span className="font-bold">{100 - form.commissionPercent}%</span>{" "}
                net payout to vehicle owners.
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-4 max-w-2xl">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-blue-600" />
                  Admin Email Alerts
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Choose which platform events trigger email notifications.
                </p>
              </div>

              <div>
                <ToggleRow
                  title="New Booking Alerts"
                  description="Receive an email whenever a customer confirms a new rental."
                  checked={form.emailOnNewBooking}
                  onChange={(v) => update("emailOnNewBooking", v)}
                />
                <ToggleRow
                  title="Flagged Review Moderation"
                  description="Alert admins when an owner disputes or flags a customer review."
                  checked={form.emailOnFlaggedReview}
                  onChange={(v) => update("emailOnFlaggedReview", v)}
                />
                <ToggleRow
                  title="Owner Payout Requests"
                  description="Notify finance admins when a host requests a balance withdrawal."
                  checked={form.emailOnPayoutRequest}
                  onChange={(v) => update("emailOnPayoutRequest", v)}
                />
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-5 max-w-2xl">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-blue-600" />
                  Security &amp; Session Controls
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Protect administrator accounts and manage session expiration.
                </p>
              </div>

              <div className="max-w-xs text-xs">
                <label className="block font-semibold text-slate-700 mb-1">
                  Session Timeout (minutes)
                </label>
                <input
                  type="number"
                  min={15}
                  max={240}
                  value={form.sessionTimeoutMinutes}
                  onChange={(e) =>
                    update("sessionTimeoutMinutes", Number(e.target.value))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 tabular-nums"
                />
              </div>

              <div className="pt-1">
                <ToggleRow
                  title="Require Two-Factor Authentication (2FA)"
                  description="Enforce 2FA verification for all administrator dashboard sign-ins."
                  checked={form.requireTwoFactor}
                  onChange={(v) => update("requireTwoFactor", v)}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
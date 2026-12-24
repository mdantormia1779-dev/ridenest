"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  MapPin,
  Phone,
  Mail,
  Building2,
  Star,
  Car,
  CheckCircle2,
  Save,
  Settings,
  FileCheck2,
  Calendar,
} from "lucide-react";

const BASE = "/dashboard/owner";

interface OwnerProfileData {
  fullName: string;
  displayRole: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  businessName: string;
  taxId: string;
  bio: string;
  memberSince: string;
}

const INITIAL_PROFILE: OwnerProfileData = {
  fullName: "Alex Mercer",
  displayRole: "Pro Host • Verified Fleet Owner",
  email: "alex.mercer@driveshare.io",
  phone: "+1 (555) 234-8910",
  city: "Austin, TX",
  country: "United States",
  businessName: "Mercer Mobility LLC",
  taxId: "US-84-3920114",
  bio: "Managing a curated collection of EVs and executive SUVs with contactless pickup, full insurance coverage, and fast support.",
  memberSince: "Jan 2024",
};

const DOCUMENTS = [
  { name: "Government ID / Passport", status: "Verified", updated: "2026-08-12" },
  { name: "Commercial Fleet Insurance", status: "Verified", updated: "2026-09-01" },
  { name: "Bank & Tax Payout Form (W-9)", status: "Verified", updated: "2026-07-20" },
];

export default function OwnerProfilePage() {
  const [profile, setProfile] = useState<OwnerProfileData>(INITIAL_PROFILE);
  const [savedNotice, setSavedNotice] = useState(false);

  const initials = profile.fullName
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            Owner Profile
          </h1>
          <p className="text-xs text-slate-500">
            Public host identity, business details, and verification documents.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {savedNotice && (
            <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Profile saved
            </span>
          )}
          <Link
            href={`${BASE}/settings`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Settings className="w-3.5 h-3.5 text-slate-500" />
            Settings
          </Link>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 flex-1 min-h-0">
        {/* Left Column: Identity & Verification */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex flex-col justify-between gap-4 overflow-y-auto [scrollbar-none] [&::-webkit-scrollbar]:hidden">
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-linear-to-tr from-blue-600 to-emerald-500 text-white text-lg font-bold flex items-center justify-center shrink-0 shadow-xs">
                {initials}
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-slate-900 truncate">
                  {profile.fullName}
                </h2>
                <p className="text-xs text-slate-500 truncate">
                  {profile.displayRole}
                </p>
                <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                  <ShieldCheck className="w-3 h-3" />
                  KYC Verified
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
              <div className="rounded-xl bg-slate-50 p-2.5">
                <p className="text-sm font-bold text-slate-900 tabular-nums inline-flex items-center justify-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  4.9
                </p>
                <p className="text-[10px] font-medium text-slate-500">Rating</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5">
                <p className="text-sm font-bold text-slate-900 tabular-nums inline-flex items-center justify-center gap-1">
                  <Car className="w-3.5 h-3.5 text-blue-600" />
                  18
                </p>
                <p className="text-[10px] font-medium text-slate-500">Fleet</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5">
                <p className="text-sm font-bold text-slate-900 tabular-nums">
                  98%
                </p>
                <p className="text-[10px] font-medium text-slate-500">Response</p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2 truncate">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{profile.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{profile.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>
                  {profile.city}, {profile.country}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Member since {profile.memberSince}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-100">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Documents
            </p>
            {DOCUMENTS.map((doc) => (
              <div
                key={doc.name}
                className="flex items-center justify-between gap-2 rounded-xl bg-slate-50/80 px-3 py-2 text-xs"
              >
                <span className="flex items-center gap-2 font-medium text-slate-700 truncate">
                  <FileCheck2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate">{doc.name}</span>
                </span>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full shrink-0">
                  {doc.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Editable Profile Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex flex-col justify-between gap-4 overflow-y-auto [scrollbar-none] [&::-webkit-scrollbar]:hidden"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-blue-600" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Personal &amp; Business Information
                </h2>
              </div>
              <span className="text-[11px] text-slate-400">
                Visible on booking receipts
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profile.fullName}
                  onChange={(e) =>
                    setProfile({ ...profile, fullName: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Business / Fleet Name
                </label>
                <input
                  type="text"
                  value={profile.businessName}
                  onChange={(e) =>
                    setProfile({ ...profile, businessName: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) =>
                    setProfile({ ...profile, email: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={profile.phone}
                  onChange={(e) =>
                    setProfile({ ...profile, phone: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  City / Region
                </label>
                <input
                  type="text"
                  value={profile.city}
                  onChange={(e) =>
                    setProfile({ ...profile, city: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tax / Registration ID
                </label>
                <input
                  type="text"
                  value={profile.taxId}
                  onChange={(e) =>
                    setProfile({ ...profile, taxId: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Host Bio
              </label>
              <textarea
                rows={3}
                value={profile.bio}
                onChange={(e) =>
                  setProfile({ ...profile, bio: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setProfile(INITIAL_PROFILE)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Reset
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
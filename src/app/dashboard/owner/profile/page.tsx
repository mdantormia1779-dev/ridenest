"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  Phone,
  Mail,
  CheckCircle2,
  Save,
  Settings,
  Calendar,
} from "lucide-react";
import {
  clearAuthSession,
  getStoredToken,
  getStoredUser,
  setAuthSession,
} from "@/lib/auth-storage";
import {
  getCurrentUser,
  updateCurrentUser,
  type AuthUser,
} from "@/services/auth.service";

const BASE = "/dashboard/owner";

type AuthUserWithExtras = AuthUser & {
  avatar?: string | null;
  isEmailVerified?: boolean;
};

interface OwnerProfileForm {
  name: string;
  email: string;
  phone: string;
  role: string;
  avatar: string;
  isBlocked: boolean;
  isEmailVerified: boolean;
  memberSince: string;
}

function mapUserToOwnerProfile(user: AuthUserWithExtras): OwnerProfileForm {
  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    : "—";

  return {
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
    role: user.role || "OWNER",
    avatar: user.avatar || "",
    isBlocked: Boolean(user.isBlocked),
    isEmailVerified: Boolean(user.isEmailVerified),
    memberSince,
  };
}

export default function OwnerProfilePage() {
  const [savedProfile, setSavedProfile] = useState<OwnerProfileForm | null>(null);
  const [profile, setProfile] = useState<OwnerProfileForm | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      const token = getStoredToken();
      const cachedUser = getStoredUser();

      if (!token) {
        if (!cancelled) {
          setError("Please sign in to view your owner profile.");
          setIsLoading(false);
        }
        return;
      }

      if (cachedUser && !cancelled) {
        const mapped = mapUserToOwnerProfile(cachedUser);
        setSavedProfile(mapped);
        setProfile(mapped);
      }

      try {
        const res = await getCurrentUser(token);
        if (cancelled) return;

        if (res?.user) {
          setAuthSession(token, res.user);
          const mapped = mapUserToOwnerProfile(res.user);
          setSavedProfile(mapped);
          setProfile(mapped);
          setError("");
        }
      } catch (err) {
        if (cancelled) return;
        clearAuthSession();
        setSavedProfile(null);
        setProfile(null);
        setError(
          err instanceof Error ? err.message : "Failed to load owner profile."
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  if (isLoading && !profile) {
    return (
      <div className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)]">
        <div className="h-12 w-56 rounded-xl bg-slate-200 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 flex-1">
          <div className="h-72 rounded-2xl bg-slate-200 animate-pulse" />
          <div className="lg:col-span-2 h-72 rounded-2xl bg-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="max-w-xl mx-auto mt-10 rounded-2xl border border-red-200 bg-white p-8 text-center space-y-4">
        <h1 className="text-xl font-bold text-slate-900">
          Unable to load owner profile
        </h1>
        <p className="text-sm text-slate-600">{error}</p>
        <Link
          href="/login"
          className="inline-flex items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (!profile) return null;

  const initials =
    profile.name
      .split(" ")
      .filter(Boolean)
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "OW";

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = getStoredToken();
    if (!token) {
      setError("Please sign in again to update your profile.");
      return;
    }

    const trimmedName = profile.name.trim();
    const trimmedPhone = profile.phone.trim();

    if (trimmedName.length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }

    if (trimmedPhone && (trimmedPhone.length < 6 || trimmedPhone.length > 20)) {
      setError("Phone number must be between 6 and 20 characters.");
      return;
    }

    setError("");
    setSavedNotice(false);
    setIsSaving(true);

    try {
      const res = await updateCurrentUser(token, {
        name: trimmedName,
        phone: trimmedPhone ? trimmedPhone : null,
      });

      if (res?.user) {
        setAuthSession(token, res.user);
        const mapped = mapUserToOwnerProfile(res.user);
        setSavedProfile(mapped);
        setProfile(mapped);
      }

      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 3000);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update owner profile."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    if (savedProfile) {
      setProfile(savedProfile);
      setError("");
      setSavedNotice(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            Owner Profile
          </h1>
          <p className="text-xs text-slate-500">
            Manage your account name and phone number.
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

      {/* Inline Error Banner */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700 flex items-center justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="text-red-600 hover:text-red-900 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        {/* Left Column: Account Summary */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-3.5">
            {profile.avatar ? (
              <Image
                src={profile.avatar}
                alt={profile.name || "Owner avatar"}
                width={56}
                height={56}
                unoptimized
                className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-slate-200"
              />
            ) : (
              <div className="w-14 h-14 rounded-2xl bg-linear-to-tr from-blue-600 to-emerald-500 text-white text-lg font-bold flex items-center justify-center shrink-0 shadow-xs">
                {initials}
              </div>
            )}

            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900 truncate">
                {profile.name || "Owner"}
              </h2>
              <p className="text-xs text-slate-500">{profile.role}</p>
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200/70">
                <ShieldCheck className="w-3 h-3" />
                {profile.isBlocked
                  ? "Blocked"
                  : profile.isEmailVerified
                  ? "Email Verified"
                  : "Active"}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 text-xs text-slate-600 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-2 truncate">
              <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">{profile.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{profile.phone || "Not provided"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>Member since {profile.memberSince}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Editable Profile Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Account Information
            </h2>
            <span className="text-[11px] text-slate-400">
              Synced with /api/auth/me
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={profile.name}
                onChange={(e) =>
                  setProfile({ ...profile, name: e.target.value })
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
                placeholder="+8801700000000"
                onChange={(e) =>
                  setProfile({ ...profile, phone: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={profile.email}
                disabled
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleReset}
              disabled={isSaving}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
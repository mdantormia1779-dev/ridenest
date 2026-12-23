'use client';

import Link from 'next/link';
import React, { useState } from 'react';

interface CustomerProfile {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  dateOfBirth: string;
  licenseNumber: string;
  licenseExpiry: string;
  emergencyName: string;
  emergencyPhone: string;
  bio: string;
}

const INITIAL_PROFILE: CustomerProfile = {
  fullName: 'Alex Rivera',
  email: 'alex.rivera@ridenest.app',
  phone: '+1 (415) 555-0194',
  location: 'San Francisco, CA',
  dateOfBirth: '1995-04-18',
  licenseNumber: 'CA-DL-8849201',
  licenseExpiry: '2029-08-31',
  emergencyName: 'Jordan Rivera',
  emergencyPhone: '+1 (415) 555-0142',
  bio: 'Frequent weekend road-tripper who loves electric sedans and touring motorcycles.',
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<CustomerProfile>(INITIAL_PROFILE);
  const [draft, setDraft] = useState<CustomerProfile>(INITIAL_PROFILE);
  const [isEditing, setIsEditing] = useState(false);
  const [savedMessage, setSavedMessage] = useState(false);

  const initials = profile.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const handleEditStart = () => {
    setDraft(profile);
    setIsEditing(true);
    setSavedMessage(false);
  };

  const handleCancel = () => {
    setDraft(profile);
    setIsEditing(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setProfile(draft);
    setIsEditing(false);
    setSavedMessage(true);
    setTimeout(() => setSavedMessage(false), 3500);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            My Profile
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            View and update your personal details, driver license, and emergency contact.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {!isEditing ? (
            <button
              type="button"
              onClick={handleEditStart}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors cursor-pointer"
            >
              Edit Profile
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="edit-profile-form"
                className="rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors cursor-pointer"
              >
                Save Changes
              </button>
            </>
          )}
        </div>
      </div>

      {/* Save Confirmation Banner */}
      {savedMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 flex items-center justify-between">
          <span>Your profile details have been updated successfully.</span>
          <button
            type="button"
            onClick={() => setSavedMessage(false)}
            className="text-emerald-700 hover:text-emerald-950 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Profile Hero Banner */}
      <section className="rounded-2xl bg-[#09111f] text-white p-6 sm:p-7 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-linear-to-br from-blue-500 to-cyan-400 text-slate-950 flex items-center justify-center text-xl sm:text-2xl font-extrabold shrink-0">
            {initials || 'AR'}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold truncate">{profile.fullName}</h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                ✓ Verified Driver
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 truncate">
              {profile.email}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {profile.location} &bull; Member since 2025
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 sm:gap-6 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6 shrink-0">
          <div>
            <p className="text-[11px] text-slate-400">Bookings</p>
            <p className="text-lg font-bold text-white mt-0.5">14</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">Rating</p>
            <p className="text-lg font-bold text-amber-400 mt-0.5">4.9 ★</p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">On-Time</p>
            <p className="text-lg font-bold text-emerald-400 mt-0.5">98%</p>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <form
        id="edit-profile-form"
        onSubmit={handleSave}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left: Personal & Emergency Details */}
        <section className="lg:col-span-8 space-y-6">
          {/* Personal Info Card */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Personal Information
              </h3>
              <span className="text-[11px] font-medium text-slate-400">
                {isEditing ? 'Editing mode' : 'Read only'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1.5">
                  Full Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    required
                    value={draft.fullName}
                    onChange={(e) =>
                      setDraft({ ...draft, fullName: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                ) : (
                  <p className="rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5 font-medium text-slate-900">
                    {profile.fullName}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1.5">
                  Email Address
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    required
                    value={draft.email}
                    onChange={(e) =>
                      setDraft({ ...draft, email: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                ) : (
                  <p className="rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5 font-medium text-slate-900">
                    {profile.email}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1.5">
                  Phone Number
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={draft.phone}
                    onChange={(e) =>
                      setDraft({ ...draft, phone: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                ) : (
                  <p className="rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5 font-medium text-slate-900">
                    {profile.phone}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1.5">
                  Location
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={draft.location}
                    onChange={(e) =>
                      setDraft({ ...draft, location: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                ) : (
                  <p className="rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5 font-medium text-slate-900">
                    {profile.location}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1.5">
                  Date of Birth
                </label>
                {isEditing ? (
                  <input
                    type="date"
                    value={draft.dateOfBirth}
                    onChange={(e) =>
                      setDraft({ ...draft, dateOfBirth: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                ) : (
                  <p className="rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5 font-medium text-slate-900">
                    {profile.dateOfBirth}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-600 mb-1.5">
                  Bio / Driving Preferences
                </label>
                {isEditing ? (
                  <textarea
                    rows={3}
                    value={draft.bio}
                    onChange={(e) =>
                      setDraft({ ...draft, bio: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white resize-none"
                  />
                ) : (
                  <p className="rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5 font-medium text-slate-700 leading-relaxed">
                    {profile.bio}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              Emergency Contact
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1.5">
                  Contact Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={draft.emergencyName}
                    onChange={(e) =>
                      setDraft({ ...draft, emergencyName: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                ) : (
                  <p className="rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5 font-medium text-slate-900">
                    {profile.emergencyName}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1.5">
                  Contact Phone
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={draft.emergencyPhone}
                    onChange={(e) =>
                      setDraft({ ...draft, emergencyPhone: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                ) : (
                  <p className="rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5 font-medium text-slate-900">
                    {profile.emergencyPhone}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Right: Driver License & Verification */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Driver License
              </h3>
              <span className="rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20 px-2.5 py-0.5 text-[11px] font-semibold">
                Approved
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1.5">
                  License Number
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={draft.licenseNumber}
                    onChange={(e) =>
                      setDraft({ ...draft, licenseNumber: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                ) : (
                  <p className="rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5 font-mono font-semibold text-slate-900">
                    {profile.licenseNumber}
                  </p>
                )}
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1.5">
                  Expiry Date
                </label>
                {isEditing ? (
                  <input
                    type="date"
                    value={draft.licenseExpiry}
                    onChange={(e) =>
                      setDraft({ ...draft, licenseExpiry: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                  />
                ) : (
                  <p className="rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5 font-medium text-slate-900">
                    {profile.licenseExpiry}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Account Shortcuts
            </h3>
            <Link
              href="/dashboard/settings"
              className="flex items-center justify-between rounded-xl border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-all"
            >
              <span>Security &amp; Settings</span>
              <span className="text-slate-400">&rarr;</span>
            </Link>
            <Link
              href="/dashboard/payments"
              className="flex items-center justify-between rounded-xl border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/40 px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-all"
            >
              <span>Payment Methods</span>
              <span className="text-slate-400">&rarr;</span>
            </Link>
          </div>
        </aside>
      </form>
    </div>
  );
}
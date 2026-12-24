"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Search,
  Star,
  MessageSquare,
  Clock,
  Flag,
  CheckCircle2,
  Eye,
  EyeOff,
  Download,
  Trash2,
  X,
  AlertTriangle,
  Car,
  User,
  Calendar,
} from "lucide-react";

type ReviewStatus = "Published" | "Pending" | "Flagged" | "Hidden";
type StatusFilter = "ALL" | ReviewStatus;

interface ReviewRecord {
  id: string;
  bookingId: string;
  customerName: string;
  customerEmail: string;
  vehicleName: string;
  vehicleImage: string;
  ownerName: string;
  rating: number;
  comment: string;
  flagReason?: string;
  status: ReviewStatus;
  createdAt: string;
}

const INITIAL_REVIEWS: ReviewRecord[] = [
  {
    id: "REV-701",
    bookingId: "BKG-501",
    customerName: "Nadia Islam",
    customerEmail: "nadia.islam@mail.com",
    vehicleName: "Tesla Model 3 Long Range",
    vehicleImage:
      "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=600&q=80",
    ownerName: "Alex Mercer",
    rating: 5,
    comment:
      "Super clean EV, full charge on pickup, and very smooth communication from the owner.",
    status: "Published",
    createdAt: "2026-12-23",
  },
  {
    id: "REV-702",
    bookingId: "BKG-502",
    customerName: "Rafiq Ahmed",
    customerEmail: "rafiq.ahmed@mail.com",
    vehicleName: "Toyota Corolla Cross Hybrid",
    vehicleImage:
      "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=600&q=80",
    ownerName: "Mahmudul Hasan",
    rating: 4,
    comment:
      "Great mileage for family highway trips. Pickup was delayed by about 15 minutes.",
    status: "Pending",
    createdAt: "2026-12-22",
  },
  {
    id: "REV-703",
    bookingId: "BKG-504",
    customerName: "Imran Chowdhury",
    customerEmail: "imran.c@mail.com",
    vehicleName: "Honda Civic RS Turbo",
    vehicleImage:
      "https://images.unsplash.com/photo-1590362891991-f776e747a588?w=600&q=80",
    ownerName: "Farhan Kabir",
    rating: 5,
    comment:
      "Sporty drive and spotless interior. Would definitely book again on my next Sylhet trip.",
    status: "Published",
    createdAt: "2026-12-19",
  },
  {
    id: "REV-704",
    bookingId: "BKG-505",
    customerName: "Tariq Hasan",
    customerEmail: "tariq.hasan@mail.com",
    vehicleName: "Hyundai Tucson 2024",
    vehicleImage:
      "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=600&q=80",
    ownerName: "Kamrul Islam",
    rating: 1,
    comment:
      "Terrible service! Booking cancelled last minute and the host was rude on the phone.",
    flagReason: "Disputed by owner — offensive tone reported",
    status: "Flagged",
    createdAt: "2026-12-17",
  },
  {
    id: "REV-705",
    bookingId: "BKG-503",
    customerName: "Sadia Karim",
    customerEmail: "sadia.karim@mail.com",
    vehicleName: "BMW X5 xDrive40i",
    vehicleImage:
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=600&q=80",
    ownerName: "Nusrat Jahan",
    rating: 2,
    comment: "Duplicate test review submitted from sandbox environment.",
    status: "Hidden",
    createdAt: "2026-12-14",
  },
];

const STATUS_STYLE: Record<ReviewStatus, string> = {
  Published: "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-600/20",
  Pending: "bg-amber-500/10 text-amber-700 ring-1 ring-amber-600/20",
  Flagged: "bg-rose-500/10 text-rose-700 ring-1 ring-rose-600/20",
  Hidden: "bg-slate-200/70 text-slate-700 ring-1 ring-slate-300",
};

function RatingStars({ value }: { value: number }) {
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-3.5 h-3.5 ${
            star <= value
              ? "fill-amber-400 text-amber-400"
              : "fill-slate-100 text-slate-300"
          }`}
        />
      ))}
    </div>
  );
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewRecord[]>(INITIAL_REVIEWS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selected, setSelected] = useState<ReviewRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ReviewRecord | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDeleteTarget(null);
        setSelected(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredReviews = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      const okStatus = statusFilter === "ALL" || r.status === statusFilter;
      const okQuery =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.bookingId.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.vehicleName.toLowerCase().includes(q) ||
        r.ownerName.toLowerCase().includes(q) ||
        r.comment.toLowerCase().includes(q);
      return okStatus && okQuery;
    });
  }, [reviews, search, statusFilter]);

  const stats = useMemo(() => {
    const total = reviews.length;
    const avgRating =
      total > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / total
        : 0;
    const pending = reviews.filter((r) => r.status === "Pending").length;
    const flagged = reviews.filter((r) => r.status === "Flagged").length;
    return { total, avgRating, pending, flagged };
  }, [reviews]);

  const updateStatus = (id: string, status: ReviewStatus) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
    if (selected?.id === id) {
      setSelected((prev) => (prev ? { ...prev, status } : null));
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    setReviews((prev) => prev.filter((r) => r.id !== targetId));
    if (selected?.id === targetId) {
      setSelected(null);
    }
    setDeleteTarget(null);
  };

  const handleExportCSV = () => {
    const headers = [
      "Review ID",
      "Booking ID",
      "Customer",
      "Vehicle",
      "Owner",
      "Rating",
      "Comment",
      "Status",
      "Date",
    ];
    const rows = filteredReviews.map((r) => [
      r.id,
      r.bookingId,
      `"${r.customerName}"`,
      `"${r.vehicleName}"`,
      `"${r.ownerName}"`,
      r.rating,
      `"${r.comment.replace(/"/g, '""')}"`,
      r.status,
      r.createdAt,
    ]);
    const csv = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "driveshare-reviews.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const summary = [
    {
      label: "Total Reviews",
      value: String(stats.total),
      icon: MessageSquare,
      bar: "from-blue-500 to-indigo-600",
      badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
    },
    {
      label: "Average Rating",
      value: `${stats.avgRating.toFixed(1)} / 5`,
      icon: Star,
      bar: "from-amber-400 to-orange-500",
      badge: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
    },
    {
      label: "Pending Review",
      value: String(stats.pending),
      icon: Clock,
      bar: "from-cyan-500 to-blue-600",
      badge: "bg-cyan-50 text-cyan-600 ring-1 ring-cyan-200/70",
    },
    {
      label: "Flagged Content",
      value: String(stats.flagged),
      icon: Flag,
      bar: "from-rose-400 to-rose-600",
      badge: "bg-rose-50 text-rose-600 ring-1 ring-rose-200/70",
    },
  ];

  const tabs: StatusFilter[] = ["ALL", "Published", "Pending", "Flagged", "Hidden"];

  return (
    <div className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              Reviews Management
            </h1>
            <span className="hidden sm:inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
              {filteredReviews.length} shown
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Moderate customer ratings, resolve flagged feedback, and control listing visibility.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          disabled={filteredReviews.length === 0}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-slate-500" />
          Export CSV
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        {summary.map(({ label, value, icon: Icon, bar, badge }) => (
          <div
            key={label}
            className="relative overflow-hidden bg-white rounded-2xl border border-slate-200/90 px-4 py-3 shadow-2xs"
          >
            <span className={`absolute inset-x-0 top-0 h-0.5 bg-linear-to-r ${bar}`} />
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                  {label}
                </p>
                <p className="mt-1 text-lg font-bold tracking-tight text-slate-900 tabular-nums truncate">
                  {value}
                </p>
              </div>
              <span className={`p-2 rounded-xl shrink-0 ${badge}`}>
                <Icon className="w-4 h-4" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="bg-white p-2.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="relative flex-1 min-w-50 max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search review ID, customer, vehicle, comment..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50/70 border border-slate-200/80 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
        </div>

        <div className="inline-flex flex-wrap items-center rounded-xl bg-slate-100 p-1 gap-0.5">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === tab
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab === "ALL" ? "All" : tab}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="overflow-auto flex-1">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50/90 text-[11px] font-semibold uppercase tracking-wider text-slate-500 sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">Vehicle &amp; Reviewer</th>
                <th className="px-4 py-2.5 hidden md:table-cell">Rating</th>
                <th className="px-4 py-2.5 hidden lg:table-cell">Comment</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReviews.map((r) => (
                <tr key={r.id} className="hover:bg-blue-50/35 transition-colors">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-12 h-9 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                        <Image
                          src={r.vehicleImage}
                          alt={r.vehicleName}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">
                          {r.vehicleName}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate">
                          {r.customerName} •{" "}
                          <span className="font-mono">{r.id}</span>
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 hidden md:table-cell whitespace-nowrap">
                    <div className="flex flex-col gap-0.5">
                      <RatingStars value={r.rating} />
                      <span className="text-[10px] text-slate-400">
                        {r.createdAt}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 hidden lg:table-cell max-w-xs">
                    <p className="text-slate-600 truncate">{r.comment}</p>
                    {r.flagReason && (
                      <p className="text-[10px] font-medium text-rose-600 truncate mt-0.5">
                        {r.flagReason}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        STATUS_STYLE[r.status]
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelected(r)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        View
                      </button>

                      {r.status !== "Published" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(r.id, "Published")}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          Publish
                        </button>
                      )}

                      {r.status !== "Hidden" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(r.id, "Hidden")}
                          title="Hide review"
                          aria-label={`Hide ${r.id}`}
                          className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(r)}
                        title="Delete review"
                        aria-label={`Delete ${r.id}`}
                        className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredReviews.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    No reviews match your search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Details Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-2xs flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 w-full max-w-md overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-36 bg-slate-100">
              <Image
                src={selected.vehicleImage}
                alt={selected.vehicleName}
                fill
                sizes="(max-width: 768px) 100vw, 448px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-slate-950/60 text-white hover:bg-slate-950/80"
              >
                <X className="w-4 h-4" />
              </button>
              <span
                className={`absolute bottom-3 left-3 z-10 inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/95 shadow-xs ${
                  STATUS_STYLE[selected.status]
                }`}
              >
                {selected.status}
              </span>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-mono text-slate-400">
                    {selected.id} • {selected.bookingId}
                  </p>
                  <h2 className="text-base font-bold text-slate-900">
                    {selected.vehicleName}
                  </h2>
                </div>
                <RatingStars value={selected.rating} />
              </div>

              <div className="space-y-1.5 text-xs text-slate-600">
                <p className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  Reviewer:{" "}
                  <span className="font-medium text-slate-800">
                    {selected.customerName}
                  </span>{" "}
                  ({selected.customerEmail})
                </p>
                <p className="flex items-center gap-2">
                  <Car className="w-3.5 h-3.5 text-slate-400" />
                  Owner:{" "}
                  <span className="font-medium text-slate-800">
                    {selected.ownerName}
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Submitted on {selected.createdAt}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 text-xs text-slate-700 leading-relaxed">
                &ldquo;{selected.comment}&rdquo;
              </div>

              {selected.flagReason && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-[11px] font-medium text-rose-700">
                  Flag reason: {selected.flagReason}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(selected)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>

                <div className="flex items-center gap-2">
                  {selected.status !== "Hidden" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(selected.id, "Hidden")}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Hide
                    </button>
                  )}
                  {selected.status !== "Published" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(selected.id, "Published")}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      Approve &amp; Publish
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-60 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="relative overflow-hidden bg-white rounded-2xl border border-rose-200/80 w-full max-w-md shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="block h-1 w-full bg-linear-to-r from-rose-500 via-red-500 to-amber-500" />

            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200/80 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Delete Customer Review
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      This action cannot be undone.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  aria-label="Cancel delete"
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 flex items-center gap-3">
                <div className="relative w-14 h-11 rounded-lg overflow-hidden border border-slate-200 shrink-0 bg-slate-100">
                  <Image
                    src={deleteTarget.vehicleImage}
                    alt={deleteTarget.vehicleName}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {deleteTarget.customerName}
                    </p>
                    <span className="text-[10px] font-mono font-semibold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                      {deleteTarget.id}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {deleteTarget.vehicleName} • {deleteTarget.rating}★
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Removing this review will permanently delete it from{" "}
                <span className="font-semibold text-slate-800">DriveShare</span>{" "}
                and recalculate host rating metrics.
              </p>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-xs font-semibold text-white shadow-xs hover:bg-rose-700 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
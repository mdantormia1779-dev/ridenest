"use client";

import React, { useMemo, useState } from "react";
import {
  Star,
  MessageSquare,
  CheckCircle2,
  Clock,
  Search,
  Send,
  Car,
} from "lucide-react";

interface ReviewItem {
  id: string;
  customerName: string;
  vehicleName: string;
  rating: number;
  date: string;
  comment: string;
  ownerReply?: string;
}

const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: "REV-101",
    customerName: "Sarah Jenkins",
    vehicleName: "Tesla Model 3 Long Range",
    rating: 5,
    date: "2026-10-18",
    comment:
      "Spotless car, smooth pickup, and battery was at 95%. Alex was super responsive throughout the trip.",
    ownerReply: "Thanks Sarah! You're welcome back anytime.",
  },
  {
    id: "REV-102",
    customerName: "Marcus Vance",
    vehicleName: "BMW X5 xDrive40i",
    rating: 5,
    date: "2026-10-15",
    comment:
      "Amazing SUV for a weekend family road trip. Very comfortable and well maintained.",
  },
  {
    id: "REV-103",
    customerName: "Elena Rostova",
    vehicleName: "Mercedes-Benz C300",
    rating: 4,
    date: "2026-10-11",
    comment:
      "Great driving experience and clean interior. Pickup took 10 extra minutes due to traffic, otherwise perfect.",
  },
  {
    id: "REV-104",
    customerName: "David Kim",
    vehicleName: "Porsche Macan S",
    rating: 5,
    date: "2026-10-08",
    comment:
      "Incredible car and effortless handoff. Will definitely book again on my next business trip.",
    ownerReply: "Glad you enjoyed the Macan, David! See you next time.",
  },
  {
    id: "REV-105",
    customerName: "Priya Patel",
    vehicleName: "Audi Q7 Quattro",
    rating: 3,
    date: "2026-10-04",
    comment:
      "Car drove great, though the phone mount was slightly loose. Everything else was good.",
  },
];

type RatingFilter = "ALL" | "5" | "4" | "3_BELOW" | "UNREPLIED";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function OwnerReviewsPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<RatingFilter>("ALL");
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const stats = useMemo(() => {
    const total = reviews.length;
    const avg =
      total > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / total
        : 0;
    const replied = reviews.filter((r) => Boolean(r.ownerReply)).length;
    const pending = total - replied;
    return { total, avg, replied, pending };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      const okSearch =
        !q ||
        r.customerName.toLowerCase().includes(q) ||
        r.vehicleName.toLowerCase().includes(q) ||
        r.comment.toLowerCase().includes(q);

      const okFilter =
        filter === "ALL"
          ? true
          : filter === "5"
          ? r.rating === 5
          : filter === "4"
          ? r.rating === 4
          : filter === "3_BELOW"
          ? r.rating <= 3
          : !r.ownerReply;

      return okSearch && okFilter;
    });
  }, [reviews, search, filter]);

  const handleSaveReply = (id: string) => {
    const trimmed = replyText.trim();
    if (!trimmed) return;
    setReviews((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ownerReply: trimmed } : r))
    );
    setReplyingId(null);
    setReplyText("");
  };

  const cards = [
    {
      label: "Average Rating",
      value: stats.avg.toFixed(1),
      sub: "Out of 5.0 stars",
      icon: Star,
      bar: "from-amber-400 to-orange-500",
      badge: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
    },
    {
      label: "Total Reviews",
      value: String(stats.total),
      sub: "Verified trips",
      icon: MessageSquare,
      bar: "from-blue-500 to-indigo-600",
      badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
    },
    {
      label: "Replied",
      value: String(stats.replied),
      sub: "Host responded",
      icon: CheckCircle2,
      bar: "from-emerald-400 to-emerald-600",
      badge: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
    },
    {
      label: "Needs Reply",
      value: String(stats.pending),
      sub: "Awaiting response",
      icon: Clock,
      bar: "from-rose-400 to-rose-600",
      badge: "bg-rose-50 text-rose-600 ring-1 ring-rose-200/70",
    },
  ];

  const tabs: { key: RatingFilter; label: string }[] = [
    { key: "ALL", label: "All" },
    { key: "5", label: "5 Stars" },
    { key: "4", label: "4 Stars" },
    { key: "3_BELOW", label: "≤ 3 Stars" },
    { key: "UNREPLIED", label: "Unreplied" },
  ];

  return (
    <div className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            Customer Reviews
          </h1>
          <p className="text-xs text-slate-500">
            Read renter feedback and respond directly to build trust.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200/80 shrink-0 tabular-nums">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          {stats.avg.toFixed(1)} Avg
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        {cards.map(({ label, value, sub, icon: Icon, bar, badge }) => (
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
            <p className="mt-1.5 text-[11px] text-slate-500 truncate">{sub}</p>
          </div>
        ))}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-2.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="relative flex-1 min-w-50 max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer, vehicle, feedback..."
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

      {/* Scrollable Reviews List inside viewport */}
      <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-3 [scrollbar-none] [&::-webkit-scrollbar]:hidden">
        {filteredReviews.map((review) => {
          const isEditing = replyingId === review.id;
          return (
            <div
              key={review.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-slate-900 text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    {getInitials(review.customerName)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {review.customerName}
                    </p>
                    <p className="text-[11px] text-slate-500 inline-flex items-center gap-1 truncate">
                      <Car className="w-3 h-3 text-slate-400" />
                      {review.vehicleName}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < review.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {review.date}
                  </span>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate-700">
                {review.comment}
              </p>

              {review.ownerReply && !isEditing ? (
                <div className="rounded-xl bg-slate-50 border border-slate-200/70 px-3.5 py-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-semibold text-slate-800">
                      Your Reply
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setReplyingId(review.id);
                        setReplyText(review.ownerReply ?? "");
                      }}
                      className="text-[11px] font-semibold text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="text-slate-600">{review.ownerReply}</p>
                </div>
              ) : isEditing ? (
                <div className="space-y-2 pt-1">
                  <textarea
                    rows={2}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a polite response to the renter..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setReplyingId(null);
                        setReplyText("");
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveReply(review.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      <Send className="w-3 h-3" />
                      Post Reply
                    </button>
                  </div>
                </div>
              ) : (
                <div className="pt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setReplyingId(review.id);
                      setReplyText("");
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Reply
                  </button>
                </div>
              )}
            </div>
          );
        })}

        {filteredReviews.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-xs text-slate-500">
            No reviews match your current search or filter.
          </div>
        )}
      </div>
    </div>
  );
}
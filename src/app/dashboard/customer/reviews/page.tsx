'use client';

import Image from 'next/image';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';

interface ReviewItem {
  id: string;
  bookingId: string;
  vehicleId: string;
  vehicleName: string;
  vehicleType: string;
  thumbnail: string;
  rentalDates: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  status: 'published' | 'pending';
}

const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: 'REV-204',
    bookingId: 'RN-1029',
    vehicleId: '4',
    vehicleName: 'Tesla Model Y Long Range',
    vehicleType: 'Electric SUV',
    thumbnail:
      'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=400&q=80',
    rentalDates: 'Sep 15 - Sep 18, 2026',
    rating: 5,
    title: 'Smooth, quiet, and spotless interior',
    comment:
      'Pickup at SFO Terminal 2 was effortless. The battery was at 94% and the car drove like new throughout the weekend.',
    createdAt: 'Sep 20, 2026',
    status: 'published',
  },
  {
    id: 'REV-198',
    bookingId: 'RN-1014',
    vehicleId: '2',
    vehicleName: 'BMW M4 Competition',
    vehicleType: 'Sport Coupe',
    thumbnail:
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=400&q=80',
    rentalDates: 'Aug 04 - Aug 07, 2026',
    rating: 4,
    title: 'Incredible performance for highway trips',
    comment:
      'Great handling and clean cabin. Minor wait during check-in, otherwise everything was top-notch.',
    createdAt: 'Aug 09, 2026',
    status: 'published',
  },
  {
    id: 'REV-211',
    bookingId: 'RN-1042',
    vehicleId: '1',
    vehicleName: 'Porsche Taycan 4S',
    vehicleType: 'Electric Sedan',
    thumbnail:
      'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=400&q=80',
    rentalDates: 'Oct 12 - Oct 16, 2026',
    rating: 0,
    title: '',
    comment: '',
    createdAt: '',
    status: 'pending',
  },
];

function StarRow({
  rating,
  interactive = false,
  onSelect,
}: {
  rating: number;
  interactive?: boolean;
  onSelect?: (value: number) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={!interactive}
          onClick={() => interactive && onSelect?.(star)}
          className={`text-base leading-none transition-transform ${
            interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'
          } ${star <= rating ? 'text-amber-400' : 'text-slate-200'}`}
          aria-label={`Rate ${star} stars`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [activeTab, setActiveTab] = useState<'published' | 'pending'>('published');
  const [editingItem, setEditingItem] = useState<ReviewItem | null>(null);
  const [draftRating, setDraftRating] = useState(5);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftComment, setDraftComment] = useState('');

  const publishedReviews = useMemo(
    () => reviews.filter((r) => r.status === 'published'),
    [reviews]
  );
  const pendingReviews = useMemo(
    () => reviews.filter((r) => r.status === 'pending'),
    [reviews]
  );

  const avgRating = useMemo(() => {
    if (publishedReviews.length === 0) return '0.0';
    const sum = publishedReviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / publishedReviews.length).toFixed(1);
  }, [publishedReviews]);

  const openModal = (item: ReviewItem) => {
    setEditingItem(item);
    setDraftRating(item.rating || 5);
    setDraftTitle(item.title);
    setDraftComment(item.comment);
  };

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !draftTitle.trim() || !draftComment.trim()) return;

    setReviews((prev) =>
      prev.map((item) =>
        item.id === editingItem.id
          ? {
              ...item,
              rating: draftRating,
              title: draftTitle.trim(),
              comment: draftComment.trim(),
              createdAt:
                item.status === 'pending' ? 'Just now' : item.createdAt,
              status: 'published',
            }
          : item
      )
    );

    setActiveTab('published');
    setEditingItem(null);
  };

  const handleDeleteReview = (id: string) => {
    setReviews((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              rating: 0,
              title: '',
              comment: '',
              createdAt: '',
              status: 'pending',
            }
          : item
      )
    );
  };

  const visibleList =
    activeTab === 'published' ? publishedReviews : pendingReviews;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            My Reviews
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Share feedback on your completed trips and manage published ratings.
          </p>
        </div>

        {pendingReviews.length > 0 && (
          <button
            type="button"
            onClick={() => openModal(pendingReviews[0])}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors cursor-pointer shrink-0"
          >
            <span>★</span>
            <span>Write a Review</span>
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Published Reviews</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {publishedReviews.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">Verified trip feedback</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Average Rating Given</p>
          <div className="mt-2 flex items-center gap-2">
            <p className="text-3xl font-bold text-slate-900">{avgRating}</p>
            <span className="text-amber-400 text-xl">★</span>
          </div>
          <p className="mt-1 text-xs text-emerald-600 font-medium">
            Out of 5.0 stars
          </p>
        </div>

        <div className="rounded-2xl bg-[#09111f] text-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-400">Pending Reviews</p>
          <p className="mt-2 text-3xl font-bold text-white">
            {pendingReviews.length}
          </p>
          <p className="mt-1 text-xs text-blue-300 font-medium">
            Waiting for your feedback
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('published')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === 'published'
              ? 'bg-[#09111f] text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Published ({publishedReviews.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
            activeTab === 'pending'
              ? 'bg-[#09111f] text-white'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
          }`}
        >
          Pending ({pendingReviews.length})
        </button>
      </div>

      {/* Reviews List */}
      {visibleList.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-12 text-center shadow-xs">
          <p className="text-sm font-semibold text-slate-900">
            {activeTab === 'published'
              ? 'No published reviews yet'
              : 'All caught up!'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {activeTab === 'published'
              ? 'Complete a rental and share your experience.'
              : 'You have no pending reviews right now.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleList.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs hover:border-slate-300/80 transition-all"
            >
              <div className="flex flex-col md:flex-row gap-5">
                {/* Vehicle Thumbnail */}
                <Link
                  href={`/rentcar/${item.vehicleId}`}
                  className="relative h-32 md:h-28 md:w-44 rounded-xl overflow-hidden bg-slate-100 shrink-0 ring-1 ring-slate-200/70"
                >
                  <Image
                    src={item.thumbnail}
                    alt={item.vehicleName}
                    fill
                    sizes="(max-width: 768px) 100vw, 176px"
                    className="object-cover"
                  />
                </Link>

                {/* Content */}
                <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h2 className="text-base font-bold text-slate-900">
                          {item.vehicleName}
                        </h2>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {item.bookingId} &bull; {item.rentalDates}
                        </p>
                      </div>

                      {item.status === 'published' ? (
                        <div className="flex flex-col items-end gap-1">
                          <StarRow rating={item.rating} />
                          <span className="text-[11px] text-slate-400">
                            {item.createdAt}
                          </span>
                        </div>
                      ) : (
                        <span className="rounded-full bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20 px-2.5 py-0.5 text-[11px] font-semibold">
                          Pending Review
                        </span>
                      )}
                    </div>

                    {item.status === 'published' ? (
                      <div className="mt-3">
                        <p className="text-sm font-semibold text-slate-800">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-600 leading-relaxed mt-1">
                          {item.comment}
                        </p>
                      </div>
                    ) : (
                      <p className="mt-3 text-xs text-slate-500">
                        How was your experience with the {item.vehicleName}? Your review helps other RideNest renters.
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                    {item.status === 'published' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => openModal(item)}
                          className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(item.id)}
                          className="rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors cursor-pointer"
                        >
                          Delete
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openModal(item)}
                        className="rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                      >
                        Write Review
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Write / Edit Review Modal */}
      {editingItem && (
        <div
          onClick={() => setEditingItem(null)}
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveReview}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {editingItem.status === 'pending' ? 'Write Review' : 'Edit Review'}
                </p>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  {editingItem.vehicleName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Your Rating
              </label>
              <StarRow
                rating={draftRating}
                interactive
                onSelect={setDraftRating}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Review Title
              </label>
              <input
                type="text"
                required
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder="Summarize your trip experience"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Comment
              </label>
              <textarea
                required
                rows={4}
                value={draftComment}
                onChange={(e) => setDraftComment(e.target.value)}
                placeholder="Share details about the vehicle condition, pickup, and ride quality..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Save Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
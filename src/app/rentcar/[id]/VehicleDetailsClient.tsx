'use client';

import { Vehicle } from '@/app/data/vehicles';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useMemo, useState } from 'react';

interface VehicleDetailsClientProps {
  vehicle: Vehicle;
}

interface NormalizedReview {
  id: string;
  name: string;
  time: string;
  rating: number;
  comment: string;
  avatar?: string;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:5000';

const StarIcon = () => (
  <svg className="w-3.5 h-3.5 text-amber-400 fill-current" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

function parseReviews(rawReviews: unknown): NormalizedReview[] {
  if (!Array.isArray(rawReviews)) return [];

  return rawReviews.flatMap((item, idx) => {
    if (!item || typeof item !== 'object') return [];
    const r = item as Record<string, unknown>;
    const comment = typeof r.comment === 'string' ? r.comment.trim() : '';
    if (!comment) return [];

    const ratingNum = Number(r.rating ?? 5);
    const clampedRating = Number.isFinite(ratingNum)
      ? Math.max(1, Math.min(5, Math.round(ratingNum)))
      : 5;

    const avatar =
      typeof r.avatar === 'string' && r.avatar.trim()
        ? r.avatar.trim()
        : undefined;

    const review: NormalizedReview = {
      id: String(r.id ?? r._id ?? idx),
      name:
        typeof r.name === 'string' && r.name.trim()
          ? r.name.trim()
          : 'Verified Renter',
      time:
        typeof r.time === 'string' && r.time.trim()
          ? r.time.trim()
          : 'Recent trip',
      rating: clampedRating,
      comment,
      ...(avatar ? { avatar } : {}),
    };

    return [review];
  });
}

function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;

  const tokenKeys = ['token', 'accessToken', 'authToken', 'ridenest_token'];
  for (const key of tokenKeys) {
    const val = window.localStorage.getItem(key);
    if (val && val.trim() && val !== 'null' && val !== 'undefined') {
      return val.trim();
    }
  }

  for (const key of ['user', 'currentUser', 'authUser']) {
    const raw = window.localStorage.getItem(key);
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown> | null;
      if (parsed && typeof parsed.token === 'string' && parsed.token.trim()) {
        return parsed.token.trim();
      }
      if (parsed && (parsed.id || parsed._id || parsed.email)) {
        return 'cookie-session';
      }
    } catch {
      // Ignore malformed JSON
    }
  }

  const cookies = document.cookie.split(';').map((c) => c.trim());
  const cookieNames = ['token=', 'accessToken=', 'authToken=', 'session=', 'connect.sid='];
  const found = cookies.find((cookie) =>
    cookieNames.some((prefix) => cookie.startsWith(prefix) && cookie.length > prefix.length)
  );
  return found ? 'cookie-session' : null;
}

function extractGatewayUrl(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const obj = payload as Record<string, unknown>;

  const direct = obj.GatewayPageURL ?? obj.gatewayPageURL ?? obj.paymentUrl ?? obj.url;
  if (typeof direct === 'string' && direct.trim().startsWith('http')) {
    return direct.trim();
  }

  if (obj.data && typeof obj.data === 'object') {
    const nested = obj.data as Record<string, unknown>;
    const nestedUrl =
      nested.GatewayPageURL ?? nested.gatewayPageURL ?? nested.paymentUrl ?? nested.url;
    if (typeof nestedUrl === 'string' && nestedUrl.trim().startsWith('http')) {
      return nestedUrl.trim();
    }
  }

  return null;
}

function extractBookingId(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const obj = payload as Record<string, unknown>;
  const booking =
    obj.booking && typeof obj.booking === 'object'
      ? (obj.booking as Record<string, unknown>)
      : obj.data && typeof obj.data === 'object'
      ? (obj.data as Record<string, unknown>)
      : obj;

  const id = booking.id ?? booking._id;
  return typeof id === 'string' && id.trim() ? id.trim() : null;
}

function toIsoDateRange(
  pickupDate: string,
  pickupTime: string,
  returnDate: string,
  returnTime: string,
  fallbackDays: number
): { pickupIso: string; returnIso: string } {
  const year = new Date().getFullYear();
  const parsedPickup = new Date(`${pickupDate} ${year} ${pickupTime}`);
  const parsedReturn = new Date(`${returnDate} ${year} ${returnTime}`);

  if (!Number.isNaN(parsedPickup.getTime()) && !Number.isNaN(parsedReturn.getTime()) && parsedReturn > parsedPickup) {
    return {
      pickupIso: parsedPickup.toISOString(),
      returnIso: parsedReturn.toISOString(),
    };
  }

  const start = new Date();
  start.setDate(start.getDate() + 1);
  const end = new Date(start);
  end.setDate(start.getDate() + Math.max(1, fallbackDays));

  return {
    pickupIso: start.toISOString(),
    returnIso: end.toISOString(),
  };
}

export default function VehicleDetailsClient({ vehicle }: VehicleDetailsClientProps) {
  const router = useRouter();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [brokenGallery, setBrokenGallery] = useState<Record<number, boolean>>({});
  const [ownerAvatarBroken, setOwnerAvatarBroken] = useState(false);
  const [brokenReviewAvatars, setBrokenReviewAvatars] = useState<Record<string, boolean>>({});

  const [pickupDate, setPickupDate] = useState('Oct 12');
  const [pickupTime, setPickupTime] = useState('10:00 AM');
  const [returnDate, setReturnDate] = useState('Oct 16');
  const [returnTime, setReturnTime] = useState('10:00 AM');
  const [location, setLocation] = useState(vehicle.location);

  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const gallery = useMemo(() => {
    const list = Array.isArray(vehicle.gallery)
      ? vehicle.gallery.filter((src): src is string => typeof src === 'string' && src.trim().length > 0)
      : [];
    if (list.length > 0) return list;
    if (typeof vehicle.image === 'string' && vehicle.image.trim().length > 0) {
      return [vehicle.image.trim()];
    }
    return [];
  }, [vehicle.gallery, vehicle.image]);

  const reviews = useMemo(() => parseReviews(vehicle.reviews), [vehicle.reviews]);
  const reviewCountLabel =
    typeof vehicle.reviews === 'number'
      ? vehicle.reviews
      : reviews.length;

  const days = 4;
  const baseTotal = vehicle.pricePerDay * days;
  const serviceFee = 25;
  const insuranceFee = 32;
  const depositAmount = 150;
  const grandTotal = baseTotal + serviceFee + insuranceFee;

  const handleBookNow = async () => {
    setBookingError(null);

    const baseQuery = new URLSearchParams({
      pickupDate,
      pickupTime,
      returnDate,
      returnTime,
      location,
      days: String(days),
      total: String(grandTotal),
      gateway: 'sslcommerz',
    });
    const fallbackBookingUrl = `/booking/${vehicle.id}?${baseQuery.toString()}`;

    const token = getAuthToken();
    if (!token) {
      const loginParams = new URLSearchParams({ callbackUrl: fallbackBookingUrl });
      router.push(`/login?${loginParams.toString()}`);
      return;
    }

    setBookingLoading(true);
    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      if (token !== 'cookie-session') {
        headers.Authorization = `Bearer ${token}`;
      }

      const { pickupIso, returnIso } = toIsoDateRange(
        pickupDate,
        pickupTime,
        returnDate,
        returnTime,
        days
      );

      // Step 1: Create persistent Booking in PostgreSQL via Prisma
      const bookingRes = await fetch(`${API_BASE}/api/bookings`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          vehicleId: vehicle.id,
          pickupDate: pickupIso,
          returnDate: returnIso,
          pickupLocation: location,
          fees: serviceFee + insuranceFee,
          deposit: depositAmount,
        }),
      });

      const bookingData = (await bookingRes.json().catch(() => ({}))) as Record<string, unknown>;

      if (bookingRes.status === 401) {
        const loginParams = new URLSearchParams({ callbackUrl: fallbackBookingUrl });
        router.push(`/login?${loginParams.toString()}`);
        return;
      }

      if (!bookingRes.ok) {
        const msg =
          typeof bookingData.message === 'string'
            ? bookingData.message
            : bookingRes.status === 409
            ? 'Vehicle is already booked for the selected dates.'
            : 'Failed to create booking.';
        throw new Error(msg);
      }

      const bookingId = extractBookingId(bookingData);
      if (!bookingId) {
        throw new Error('Booking created, but bookingId was missing in response.');
      }

      // Step 2: Initialize SSLCommerz payment session using bookingId
      const payRes = await fetch(`${API_BASE}/api/payments/sslcommerz/init`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          bookingId,
          vehicleId: vehicle.id,
          vehicleName: vehicle.name,
          pickupDate: pickupIso,
          pickupTime,
          returnDate: returnIso,
          returnTime,
          location,
          days,
          currency: 'BDT',
        }),
      });

      const payData = (await payRes.json().catch(() => ({}))) as Record<string, unknown>;

      if (payRes.status === 401) {
        const loginParams = new URLSearchParams({ callbackUrl: fallbackBookingUrl });
        router.push(`/login?${loginParams.toString()}`);
        return;
      }

      if (!payRes.ok) {
        const msg =
          typeof payData.message === 'string'
            ? payData.message
            : 'SSLCommerz payment initialization failed.';
        throw new Error(msg);
      }

      const gatewayUrl = extractGatewayUrl(payData);
      if (gatewayUrl) {
        window.location.href = gatewayUrl;
        return;
      }

      baseQuery.set('bookingId', bookingId);
      router.push(`/booking/${vehicle.id}?${baseQuery.toString()}`);
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : 'Unable to complete booking & payment.'
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const specs = [
    { label: 'Engine', value: vehicle.engine },
    { label: 'Transmission', value: vehicle.transmission },
    { label: 'Fuel', value: `${vehicle.fuelType} (${vehicle.fuelEconomy})` },
    { label: 'Seats', value: String(vehicle.seats) },
    { label: 'Drive', value: vehicle.drive },
    { label: 'Doors', value: vehicle.doors },
  ];

  const activePhoto =
    !brokenGallery[activeImageIdx] && gallery[activeImageIdx]
      ? gallery[activeImageIdx]
      : undefined;

  const ownerWithOptionalRole = vehicle.owner as Vehicle['owner'] & { role?: string };
  const ownerAvatarSrc =
    !ownerAvatarBroken && typeof vehicle.owner?.avatar === 'string' && vehicle.owner.avatar.trim()
      ? vehicle.owner.avatar.trim()
      : undefined;

  return (
    <main className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-slate-500 mb-4 flex items-center gap-1.5 flex-wrap">
          <Link href="/rentcar" className="hover:text-slate-800 transition-colors">
            Explore Vehicles
          </Link>
          <span>/</span>
          <span className="capitalize">{vehicle.category}</span>
          <span>/</span>
          <span className="text-slate-800 font-medium">{vehicle.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column */}
          <div className="lg:col-span-8 space-y-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                {vehicle.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-slate-600">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                  <StarIcon /> {vehicle.rating.toFixed(1)}
                  <span className="font-normal text-slate-500">({reviewCountLabel} reviews)</span>
                </span>
                <span className="text-slate-300">|</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                  Verified Owner: {vehicle.owner.name}
                </span>
                <span className="text-slate-300">|</span>
                <span>{vehicle.location}</span>
              </div>
            </div>

            {/* Gallery */}
            <div className="space-y-3">
              <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-slate-100 flex items-center justify-center">
                {activePhoto ? (
                  <Image
                    src={activePhoto}
                    alt={vehicle.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    unoptimized
                    onError={() =>
                      setBrokenGallery((prev) => ({ ...prev, [activeImageIdx]: true }))
                    }
                    className="object-cover object-center"
                  />
                ) : (
                  <span className="text-sm font-medium text-slate-400">No photo available</span>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="grid grid-cols-5 gap-2.5 sm:gap-3">
                  {gallery.map((imgSrc, index) => (
                    <button
                      key={`${imgSrc}-${index}`}
                      type="button"
                      onClick={() => setActiveImageIdx(index)}
                      className={`relative aspect-16/10 rounded-xl overflow-hidden bg-slate-100 border-2 transition-all cursor-pointer ${
                        activeImageIdx === index
                          ? 'border-blue-600 ring-2 ring-blue-100'
                          : 'border-transparent hover:opacity-90'
                      }`}
                    >
                      <Image
                        src={imgSrc}
                        alt={`${vehicle.name} view ${index + 1}`}
                        fill
                        sizes="(max-width: 1024px) 20vw, 13vw"
                        unoptimized
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-5 gap-x-6 py-6 border-y border-slate-100">
              {specs.map((spec) => (
                <div key={spec.label}>
                  <p className="text-[11px] text-slate-500">{spec.label}</p>
                  <p className="text-xs sm:text-sm font-semibold text-slate-900">{spec.value}</p>
                </div>
              ))}
            </div>

            {/* Description */}
            <section>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-2">Description</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {vehicle.description || 'No description provided for this vehicle.'}
              </p>
            </section>

            {/* Features */}
            {vehicle.features.length > 0 && (
              <section className="pt-6 border-t border-slate-100">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-4">
                  Features &amp; Amenities
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                  {vehicle.features.map((feature) => (
                    <div key={feature} className="flex items-center gap-2 text-xs sm:text-sm text-slate-700">
                      <svg className="w-4 h-4 text-blue-600 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Owner Profile */}
            <section className="pt-6 border-t border-slate-100">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-4">Owner Profile</h2>
              <div className="flex items-center gap-3.5">
                <div className="relative h-12 w-12 rounded-full overflow-hidden bg-slate-100 shrink-0 flex items-center justify-center text-sm font-bold text-slate-600">
                  {ownerAvatarSrc ? (
                    <Image
                      src={ownerAvatarSrc}
                      alt={vehicle.owner.name}
                      fill
                      sizes="48px"
                      unoptimized
                      onError={() => setOwnerAvatarBroken(true)}
                      className="object-cover"
                    />
                  ) : (
                    <span>{vehicle.owner.name.slice(0, 1).toUpperCase()}</span>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{vehicle.owner.name}</h3>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
                    {ownerWithOptionalRole?.role && (
                      <>
                        <span className="text-fuchsia-700 font-medium">{ownerWithOptionalRole.role}</span>
                        <span className="text-slate-300">|</span>
                      </>
                    )}
                    <span className="inline-flex items-center gap-0.5 font-semibold text-slate-800">
                      {vehicle.owner.rating} <StarIcon />
                    </span>
                    <span className="text-slate-300">|</span>
                    <span>{vehicle.owner.trips} trips</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Reviews */}
            <section className="pt-6 border-t border-slate-100">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-4">Reviews</h2>
              {reviews.length === 0 ? (
                <p className="text-xs sm:text-sm text-slate-500">
                  No reviews yet for this vehicle.
                </p>
              ) : (
                <div className="space-y-5">
                  {reviews.map((review) => {
                    const showAvatar =
                      Boolean(review.avatar) && !brokenReviewAvatars[review.id];
                    return (
                      <div key={review.id} className="flex items-start gap-3">
                        <div className="relative h-9 w-9 rounded-full overflow-hidden bg-slate-100 shrink-0 flex items-center justify-center text-xs font-semibold text-slate-600">
                          {showAvatar && review.avatar ? (
                            <Image
                              src={review.avatar}
                              alt={review.name}
                              fill
                              sizes="36px"
                              unoptimized
                              onError={() =>
                                setBrokenReviewAvatars((prev) => ({
                                  ...prev,
                                  [review.id]: true,
                                }))
                              }
                              className="object-cover"
                            />
                          ) : (
                            <span>{review.name.slice(0, 1).toUpperCase()}</span>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-900">
                              {review.name}
                            </span>
                            <div className="flex items-center gap-0.5">
                              {Array.from({ length: review.rating }).map((_, i) => (
                                <StarIcon key={i} />
                              ))}
                            </div>
                            <span className="text-xs text-slate-400">{review.time}</span>
                          </div>
                          <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
                            {review.comment}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Booking Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-8">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-md space-y-4">
              <div className="flex items-baseline justify-between">
                <p className="text-slate-900">
                  <span className="text-2xl font-bold">${vehicle.pricePerDay}</span>{' '}
                  <span className="text-sm text-slate-500">/ day</span>
                </p>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-800">
                  <StarIcon /> {vehicle.rating.toFixed(1)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Pickup</label>
                  <input
                    type="text"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">Return</label>
                  <input
                    type="text"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    value={returnTime}
                    onChange={(e) => setReturnTime(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="pt-2 space-y-2 text-xs text-slate-600 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span>
                    ${vehicle.pricePerDay} &times; {days} days
                  </span>
                  <span className="font-medium text-slate-800">${baseTotal}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Service Fee</span>
                  <span className="font-medium text-slate-800">${serviceFee}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Insurance</span>
                  <span className="font-medium text-slate-800">${insuranceFee}</span>
                </div>
                <p className="text-[11px] text-slate-400">Security Deposit: $150 (refundable)</p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">Total</span>
                <span className="text-lg font-bold text-slate-900">${grandTotal}</span>
              </div>

              {bookingError && (
                <p className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                  {bookingError}
                </p>
              )}

              <button
                type="button"
                disabled={bookingLoading}
                onClick={() => void handleBookNow()}
                className="w-full rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors cursor-pointer"
              >
                {bookingLoading ? 'Creating Booking & Redirecting...' : 'Book Now'}
              </button>
              <p className="text-center text-[11px] text-slate-400">
                Secured by SSLCommerz &bull; Free cancellation up to 24h before trip
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
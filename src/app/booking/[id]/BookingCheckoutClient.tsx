'use client';

import type { Vehicle } from '@/app/data/vehicles';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import React, { useState } from 'react';

interface BookingCheckoutClientProps {
  vehicle: Vehicle;
}

type PaymentMethod = 'card' | 'paypal' | 'sslcommerz';

export default function BookingCheckoutClient({ vehicle }: BookingCheckoutClientProps) {
  const searchParams = useSearchParams();

  const pickupDate = searchParams.get('pickupDate') || 'Oct 12';
  const pickupTime = searchParams.get('pickupTime') || '10:00 AM';
  const returnDate = searchParams.get('returnDate') || 'Oct 16';
  const returnTime = searchParams.get('returnTime') || '10:00 AM';
  const location = searchParams.get('location') || vehicle.location;
  const days = Math.max(1, Number(searchParams.get('days')) || 4);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  const dailyRateTotal = vehicle.pricePerDay * days;
  const insuranceFee = 32;
  const serviceFee = 25;
  const securityDeposit = 100;
  const totalDueNow = dailyRateTotal + insuranceFee + serviceFee + securityDeposit;

  const formatCardNumber = (value: string) =>
    value
      .replace(/\D/g, '')
      .slice(0, 16)
      .replace(/(.{4})/g, '$1 ')
      .trim();

  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  };

  const handleConfirmBooking = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (paymentMethod === 'card') {
      const rawCard = cardNumber.replace(/\s/g, '');
      if (!cardholderName.trim()) {
        setError('Please enter the cardholder name.');
        return;
      }
      if (rawCard.length < 12) {
        setError('Please enter a valid card number.');
        return;
      }
      if (expiry.length < 4) {
        setError('Please enter a valid expiry date (MM/YY).');
        return;
      }
      if (cvc.trim().length < 3) {
        setError('Please enter a valid CVC.');
        return;
      }
    }

    setConfirmed(true);
  };

  return (
    <main className="min-h-screen bg-slate-50/70 pb-14">
      {/* Top Stepper Bar */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href={`/rentcar/${vehicle.id}`}
              className="text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors"
            >
              &larr; Back to Vehicle
            </Link>

            <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs">
              <span className="text-slate-500 font-medium">1. Date &amp; Time &#10003;</span>
              <span className="text-slate-300">—</span>
              <span className="text-slate-500 font-medium">2. Vehicle Details &#10003;</span>
              <span className="text-slate-300">—</span>
              <span className="text-slate-500 font-medium">3. Booking Summary &#10003;</span>
              <span className="text-slate-300">—</span>
              <span className="font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">
                4. Secure Payment
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Checkout Grid */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Payment & Checkout */}
          <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-7 shadow-xs">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">
              Secure Checkout &amp; Payment Method
            </h1>

            {/* Gateway Banner */}
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5">
              <div className="h-9 w-9 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                SSL
              </div>
              <div>
                <p className="text-xs sm:text-sm font-semibold text-slate-900">
                  SSLCommerz Secured Payment
                </p>
                <p className="text-[11px] text-slate-500">
                  Sandbox / Production Gateway &bull; 256-bit Encrypted Checkout
                </p>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="mt-5 grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('card');
                  setConfirmed(false);
                }}
                className={`rounded-xl border-2 p-3 text-center transition-all cursor-pointer ${
                  paymentMethod === 'card'
                    ? 'border-blue-600 bg-blue-50/50 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <p className="text-xs font-bold">Card</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Visa / Master / Amex</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('paypal');
                  setConfirmed(false);
                }}
                className={`rounded-xl border-2 p-3 text-center transition-all cursor-pointer ${
                  paymentMethod === 'paypal'
                    ? 'border-blue-600 bg-blue-50/50 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <p className="text-xs font-bold text-blue-700">PayPal</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Instant Wallet</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPaymentMethod('sslcommerz');
                  setConfirmed(false);
                }}
                className={`rounded-xl border-2 p-3 text-center transition-all cursor-pointer ${
                  paymentMethod === 'sslcommerz'
                    ? 'border-blue-600 bg-blue-50/50 text-slate-900'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <p className="text-xs font-bold text-indigo-700">SSLCommerz</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Cards &amp; Banking</p>
              </button>
            </div>

            {/* Express Badges */}
            <div className="mt-4 flex items-center gap-4 text-xs font-medium text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-blue-600" /> Credit Pay
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-slate-900" /> Apple Pay
              </span>
            </div>

            {error && (
              <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            {confirmed ? (
              <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 space-y-2">
                <h2 className="text-base font-bold text-emerald-900">
                  Booking Confirmed!
                </h2>
                <p className="text-xs text-emerald-800 leading-relaxed">
                  Your reservation for <strong>{vehicle.name}</strong> ({pickupDate}, {pickupTime} &rarr;{' '}
                  {returnDate}, {returnTime}) has been confirmed. Total paid:{' '}
                  <strong>${totalDueNow}.00</strong>.
                </p>
                <div className="pt-2">
                  <Link
                    href="/rentcar"
                    className="inline-flex rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    Browse More Vehicles
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} noValidate className="mt-5 space-y-4">
                {paymentMethod === 'card' && (
                  <>
                    <div>
                      <label
                        htmlFor="cardholder-name"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Cardholder Name
                      </label>
                      <input
                        id="cardholder-name"
                        type="text"
                        value={cardholderName}
                        onChange={(e) => setCardholderName(e.target.value)}
                        placeholder="Alex Morgan"
                        className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="card-number"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Card Number
                      </label>
                      <input
                        id="card-number"
                        type="text"
                        inputMode="numeric"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="4242 •••• •••• 4242"
                        className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="card-expiry"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Expiry
                        </label>
                        <input
                          id="card-expiry"
                          type="text"
                          inputMode="numeric"
                          value={expiry}
                          onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                          placeholder="MM/YY"
                          className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="card-cvc"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          CVC
                        </label>
                        <input
                          id="card-cvc"
                          type="text"
                          inputMode="numeric"
                          maxLength={4}
                          value={cvc}
                          onChange={(e) => setCvc(e.target.value.replace(/\D/g, ''))}
                          placeholder="123"
                          className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </>
                )}

                {paymentMethod === 'paypal' && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                    You will be redirected to PayPal to authorize <strong>${totalDueNow}.00</strong> securely.
                  </div>
                )}

                {paymentMethod === 'sslcommerz' && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                    Complete your rental checkout via SSLCommerz local cards, mobile banking, or internet banking.
                  </div>
                )}

                <p className="flex items-center gap-2 text-xs text-emerald-700 font-medium pt-1">
                  <span>&#10003;</span>
                  256-bit SSL Encrypted Checkout &bull; Insured by Allianz
                </p>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 py-3 text-sm font-semibold text-white shadow-sm transition-colors cursor-pointer"
                >
                  Pay &amp; Confirm Booking &mdash; ${totalDueNow}.00
                </button>
              </form>
            )}
          </section>

          {/* Right: Booking Summary & Vehicle Details */}
          <aside className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-5">
            <h2 className="text-base font-bold text-slate-900">
              Booking Summary &amp; Vehicle Details
            </h2>

            <div className="relative aspect-16/10 w-full rounded-xl overflow-hidden bg-slate-100">
              <Image
                src={vehicle.image}
                alt={vehicle.name}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>

            <div className="flex items-start justify-between gap-2 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">{vehicle.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {vehicle.transmission} &bull; {vehicle.fuelType}
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-900 shrink-0">
                {vehicle.rating.toFixed(1)} &#9733;
              </span>
            </div>

            {/* Pickup & Return Summary */}
            <div className="grid grid-cols-2 gap-3 pb-4 border-b border-slate-100 text-xs">
              <div>
                <p className="text-[11px] text-slate-400">Pickup</p>
                <p className="font-semibold text-slate-900 mt-0.5">
                  {pickupDate}, {pickupTime}
                </p>
                <p className="text-slate-500 mt-0.5">{location}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-slate-400">Return</p>
                <p className="font-semibold text-slate-900 mt-0.5">
                  {returnDate}, {returnTime}
                </p>
                <p className="text-slate-500 mt-0.5">{days} days</p>
              </div>
            </div>

            {/* Fare Breakdown */}
            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="flex items-center justify-between">
                <span>
                  Daily Rate (${vehicle.pricePerDay}.00) &times; {days} days
                </span>
                <span className="font-semibold text-slate-900">${dailyRateTotal}.00</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Premium Protection Insurance</span>
                <span className="font-semibold text-slate-900">${insuranceFee}.00</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Marketplace Service Fee</span>
                <span className="font-semibold text-slate-900">${serviceFee}.00</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Security Deposit (Refundable)</span>
                <span className="font-semibold text-slate-900">${securityDeposit}.00</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">Total Due Now</span>
              <span className="text-xl font-bold text-slate-900">${totalDueNow}.00</span>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
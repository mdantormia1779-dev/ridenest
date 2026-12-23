'use client';

import { CUSTOMER_BOOKINGS, CustomerBooking } from '@/app/data/dashboardData';
import Image from 'next/image';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';

const EXTRA_HISTORY: CustomerBooking[] = [
  {
    id: 'RN-1014',
    vehicleId: '2',
    vehicleName: 'BMW M4 Competition',
    vehicleType: 'Sport Coupe',
    thumbnail:
      'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=400&q=80',
    rentalDates: 'Aug 04 - Aug 07, 2026',
    pickupLocation: 'Downtown Station',
    totalAmount: 585,
    bookingStatus: 'Completed',
    paymentStatus: 'Paid',
  },
  {
    id: 'RN-0998',
    vehicleId: '6',
    vehicleName: 'Ducati Monster 937',
    vehicleType: 'Motorcycle',
    thumbnail:
      'https://images.unsplash.com/photo-1568772585407-9361bd9bf3a8?auto=format&fit=crop&w=400&q=80',
    rentalDates: 'Jul 19 - Jul 20, 2026',
    pickupLocation: 'SFO Terminal 2',
    totalAmount: 110,
    bookingStatus: 'Cancelled',
    paymentStatus: 'Refunded',
  },
];

const HISTORY_STATUS_STYLE: Record<string, string> = {
  Completed: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/20',
  Cancelled: 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20',
  Active: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
  Confirmed: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20',
};

const PAYMENT_BADGE_STYLE: Record<string, string> = {
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Refunded: 'bg-amber-50 text-amber-700 border-amber-200',
  Pending: 'bg-slate-100 text-slate-600 border-slate-200',
};

export default function BookingHistoryPage() {
  const [statusFilter, setStatusFilter] = useState<'All' | 'Completed' | 'Cancelled'>('All');
  const [search, setSearch] = useState('');

  const historyItems = useMemo(() => {
    const pastFromMain = CUSTOMER_BOOKINGS.filter(
      (b) => b.bookingStatus === 'Completed' || b.bookingStatus === 'Cancelled'
    );
    return [...pastFromMain, ...EXTRA_HISTORY];
  }, []);

  const filteredItems = useMemo(() => {
    return historyItems.filter((item) => {
      const matchesStatus =
        statusFilter === 'All' || item.bookingStatus === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.vehicleName.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.pickupLocation.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [historyItems, statusFilter, search]);

  const totalCompletedSpend = useMemo(
    () =>
      historyItems
        .filter((item) => item.bookingStatus === 'Completed')
        .reduce((sum, item) => sum + item.totalAmount, 0),
    [historyItems]
  );

  const handleExportCsv = () => {
    const headers = [
      'Booking ID',
      'Vehicle',
      'Type',
      'Rental Dates',
      'Location',
      'Status',
      'Payment',
      'Amount',
    ];
    const rows = filteredItems.map((item) => [
      item.id,
      `"${item.vehicleName}"`,
      `"${item.vehicleType}"`,
      `"${item.rentalDates}"`,
      `"${item.pickupLocation}"`,
      item.bookingStatus,
      item.paymentStatus,
      item.totalAmount,
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ridenest-booking-history.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Booking History
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review past trips, refunded cancellations, receipts, and rebook favorite rides.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <svg
            className="w-4 h-4 text-slate-500"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <span>Export CSV</span>
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Past Records</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {historyItems.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Completed Spend</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            ${totalCompletedSpend.toLocaleString()}.00
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Refunded Cancellations</p>
          <p className="mt-1 text-2xl font-bold text-amber-700">
            {historyItems.filter((i) => i.paymentStatus === 'Refunded').length}
          </p>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {(['All', 'Completed', 'Cancelled'] as const).map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#09111f] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        <div className="w-full md:w-72">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, vehicle, station..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />
        </div>
      </div>

      {/* History Table */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200/80 p-12 text-center shadow-xs">
          <p className="text-sm font-semibold text-slate-900">No matching history</p>
          <p className="text-xs text-slate-500 mt-1">
            Try clearing your search query or switching the status tab.
          </p>
        </div>
      ) : (
        <section className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-190">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 pl-6 pr-3">Vehicle</th>
                  <th className="py-3.5 px-3">Rental Dates</th>
                  <th className="py-3.5 px-3">Booking Status</th>
                  <th className="py-3.5 px-3">Payment</th>
                  <th className="py-3.5 px-3">Total</th>
                  <th className="py-3.5 pl-3 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-4 pl-6 pr-3">
                      <div className="flex items-center gap-3.5">
                        <div className="relative h-12 w-18 rounded-xl overflow-hidden bg-slate-100 shrink-0 ring-1 ring-slate-200/70">
                          <Image
                            src={item.thumbnail}
                            alt={item.vehicleName}
                            fill
                            sizes="72px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {item.vehicleName}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {item.id} &bull; {item.pickupLocation}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-3">
                      <p className="font-medium text-slate-700">{item.rentalDates}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {item.vehicleType}
                      </p>
                    </td>

                    <td className="py-4 px-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                          HISTORY_STATUS_STYLE[item.bookingStatus] ??
                          'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {item.bookingStatus}
                      </span>
                    </td>

                    <td className="py-4 px-3">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          PAYMENT_BADGE_STYLE[item.paymentStatus] ??
                          'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {item.paymentStatus}
                      </span>
                    </td>

                    <td className="py-4 px-3 font-bold text-slate-900">
                      ${item.totalAmount.toLocaleString()}.00
                    </td>

                    <td className="py-4 pl-3 pr-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href="/dashboard/payments"
                          className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors"
                        >
                          Receipt
                        </Link>
                        <Link
                          href={`/booking/${item.vehicleId}`}
                          className="rounded-lg bg-blue-600 hover:bg-blue-700 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors"
                        >
                          Rebook
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
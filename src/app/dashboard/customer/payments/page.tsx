'use client';

import { PAYMENTS_DATA, PaymentStatus } from '@/app/data/dashboardData';
import React, { useMemo, useState } from 'react';

interface PaymentRecord {
  id: string;
  bookingId: string;
  vehicleName: string;
  date: string;
  method: string;
  amount: number;
  status: PaymentStatus;
  billingEmail: string;
  taxAmount: number;
}

const ALL_PAYMENTS: PaymentRecord[] = [
  ...PAYMENTS_DATA.map((item, idx) => ({
    ...item,
    billingEmail: 'alex.rivera@ridenest.app',
    taxAmount: idx === 0 ? 58 : idx === 1 ? 30 : 36,
  })),
  {
    id: 'TXN-96804',
    bookingId: 'RN-0998',
    vehicleName: 'Ducati Monster 937',
    date: 'Jul 18, 2026',
    method: 'Visa •••• 4242',
    amount: 110,
    status: 'Refunded',
    billingEmail: 'alex.rivera@ridenest.app',
    taxAmount: 9,
  },
];

const PAYMENT_BADGE: Record<PaymentStatus, string> = {
  Paid: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
  Pending: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
  Refunded: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/20',
};

export default function PaymentsPage() {
  const [statusFilter, setStatusFilter] = useState<'All' | PaymentStatus>('All');
  const [search, setSearch] = useState('');
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(null);

  const filteredPayments = useMemo(() => {
    return ALL_PAYMENTS.filter((item) => {
      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.bookingId.toLowerCase().includes(q) ||
        item.vehicleName.toLowerCase().includes(q) ||
        item.method.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [statusFilter, search]);

  const totals = useMemo(() => {
    const paid = ALL_PAYMENTS.filter((p) => p.status === 'Paid').reduce(
      (sum, p) => sum + p.amount,
      0
    );
    const pending = ALL_PAYMENTS.filter((p) => p.status === 'Pending').reduce(
      (sum, p) => sum + p.amount,
      0
    );
    const refunded = ALL_PAYMENTS.filter((p) => p.status === 'Refunded').reduce(
      (sum, p) => sum + p.amount,
      0
    );
    return { paid, pending, refunded };
  }, []);

  const handleDownloadReceipt = (payment: PaymentRecord) => {
    const content = [
      'RIDENEST PAYMENT RECEIPT',
      '------------------------',
      `Transaction ID: ${payment.id}`,
      `Booking ID: ${payment.bookingId}`,
      `Vehicle: ${payment.vehicleName}`,
      `Date: ${payment.date}`,
      `Payment Method: ${payment.method}`,
      `Status: ${payment.status}`,
      `Tax Included: $${payment.taxAmount}.00`,
      `Total Amount: $${payment.amount}.00`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${payment.id}-receipt.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Payments &amp; Invoices
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track transactions, inspect payment details, and download receipts.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs shrink-0">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span>Default: Visa •••• 4242</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total Paid</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            ${totals.paid.toLocaleString()}.00
          </p>
          <p className="mt-1 text-xs text-emerald-600 font-medium">
            All invoices settled
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Pending Dues</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            ${totals.pending.toLocaleString()}.00
          </p>
          <p className="mt-1 text-xs text-slate-400">No upcoming charges</p>
        </div>

        <div className="rounded-2xl bg-[#09111f] text-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-400">Refunded Amount</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-white">
            ${totals.refunded.toLocaleString()}.00
          </p>
          <p className="mt-1 text-xs text-blue-300 font-medium">
            Returned to original card
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0">
          {(['All', 'Paid', 'Pending', 'Refunded'] as const).map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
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
            placeholder="Search TXN ID, booking, vehicle..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Payment History Table */}
      <section className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-185">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 pl-6 pr-3">Transaction</th>
                <th className="py-3.5 px-3">Vehicle &amp; Booking</th>
                <th className="py-3.5 px-3">Method</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3">Amount</th>
                <th className="py-3.5 pl-3 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No payment records match your filter.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-4 pl-6 pr-3">
                      <p className="font-bold text-slate-900">{payment.id}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {payment.date}
                      </p>
                    </td>

                    <td className="py-4 px-3">
                      <p className="font-semibold text-slate-900">
                        {payment.vehicleName}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Booking: {payment.bookingId}
                      </p>
                    </td>

                    <td className="py-4 px-3 font-medium text-slate-700">
                      {payment.method}
                    </td>

                    <td className="py-4 px-3">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                          PAYMENT_BADGE[payment.status]
                        }`}
                      >
                        {payment.status}
                      </span>
                    </td>

                    <td className="py-4 px-3 font-bold text-slate-900">
                      ${payment.amount.toLocaleString()}.00
                    </td>

                    <td className="py-4 pl-3 pr-6 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedPayment(payment)}
                          className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadReceipt(payment)}
                          className="rounded-lg bg-blue-600 hover:bg-blue-700 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors cursor-pointer"
                        >
                          Receipt
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Payment Details Modal */}
      {selectedPayment && (
        <div
          onClick={() => setSelectedPayment(null)}
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 shadow-xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Payment Details
                </p>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  {selectedPayment.id}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Booking ID</span>
                <span className="font-semibold text-slate-900">
                  {selectedPayment.bookingId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Vehicle</span>
                <span className="font-semibold text-slate-900">
                  {selectedPayment.vehicleName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date</span>
                <span className="font-medium text-slate-700">
                  {selectedPayment.date}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Method</span>
                <span className="font-medium text-slate-700">
                  {selectedPayment.method}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Billing Email</span>
                <span className="font-medium text-slate-700">
                  {selectedPayment.billingEmail}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Tax Included</span>
                <span className="font-medium text-slate-700">
                  ${selectedPayment.taxAmount}.00
                </span>
              </div>
              <div className="pt-2.5 border-t border-slate-200/70 flex justify-between items-center">
                <span className="font-semibold text-slate-900">Total Amount</span>
                <span className="text-base font-bold text-slate-900">
                  ${selectedPayment.amount}.00
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleDownloadReceipt(selectedPayment)}
                className="rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                Download Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
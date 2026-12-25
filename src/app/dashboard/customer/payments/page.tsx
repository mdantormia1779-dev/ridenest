'use client';

import Link from 'next/link';
import React, { useCallback, useEffect, useMemo, useState } from 'react';

type PaymentStatus = 'Paid' | 'Pending' | 'Refunded';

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
  currency?: string;
}

interface PaymentsApiResponse {
  payments?: unknown[];
  data?: unknown[];
  defaultMethod?: string;
  summary?: {
    paid?: number;
    pending?: number;
    refunded?: number;
  };
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:5000';

const PAYMENT_BADGE: Record<PaymentStatus, string> = {
  Paid: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20',
  Pending: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20',
  Refunded: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-500/20',
};

function getAuthHeaders(): HeadersInit {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (typeof window === 'undefined') return headers;

  const directKeys = ['token', 'accessToken', 'authToken', 'ridenest_token'];
  for (const store of [window.localStorage, window.sessionStorage]) {
    for (const key of directKeys) {
      const val = store.getItem(key);
      if (val && val.trim() && val !== 'null' && val !== 'undefined') {
        headers.Authorization = `Bearer ${val.trim()}`;
        return headers;
      }
    }
  }

  for (const key of ['user', 'currentUser', 'authUser']) {
    const raw = window.localStorage.getItem(key);
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw) as { token?: string; accessToken?: string };
      const token = parsed?.token || parsed?.accessToken;
      if (token && token.trim()) {
        headers.Authorization = `Bearer ${token.trim()}`;
        return headers;
      }
    } catch {
      // Ignore malformed JSON
    }
  }

  return headers;
}

function normalizeStatus(raw: unknown): PaymentStatus {
  const s = String(raw || '').toLowerCase();
  if (s === 'paid' || s === 'valid' || s === 'validated' || s === 'completed') {
    return 'Paid';
  }
  if (s === 'refunded' || s === 'refund') {
    return 'Refunded';
  }
  return 'Pending';
}

function formatDateLabel(raw: unknown): string {
  if (!raw) return 'N/A';
  const d = new Date(String(raw));
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function normalizePaymentRecord(raw: unknown, idx: number): PaymentRecord {
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const vehicleObj =
    obj.vehicle && typeof obj.vehicle === 'object'
      ? (obj.vehicle as Record<string, unknown>)
      : null;

  const amount = Number(obj.amount ?? obj.totalAmount ?? obj.total ?? 0);
  const taxAmount = Number(obj.taxAmount ?? obj.tax ?? 0);

  const vehicleNameFromObj =
    typeof vehicleObj?.name === 'string' && vehicleObj.name.trim()
      ? vehicleObj.name.trim()
      : undefined;

  return {
    id: String(obj.tranId ?? obj.transactionId ?? obj.id ?? obj._id ?? `TXN-${idx + 1}`),
    bookingId: String(obj.bookingId ?? obj.bookingCode ?? obj.referenceId ?? 'N/A'),
    vehicleName: String(
      obj.vehicleName ?? vehicleNameFromObj ?? obj.productName ?? 'Vehicle Rental'
    ),
    date: formatDateLabel(obj.date ?? obj.createdAt ?? obj.paidAt),
    method: String(obj.method ?? obj.paymentMethod ?? obj.cardType ?? 'SSLCommerz'),
    amount: Number.isFinite(amount) ? amount : 0,
    status: normalizeStatus(obj.status ?? obj.paymentStatus),
    billingEmail: String(obj.billingEmail ?? obj.customerEmail ?? obj.userEmail ?? 'N/A'),
    taxAmount: Number.isFinite(taxAmount) ? taxAmount : 0,
    currency: typeof obj.currency === 'string' ? obj.currency : 'BDT',
  };
}

function sanitizePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, '-')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function buildReceiptPdfBlob(payment: PaymentRecord): Blob {
  const currency = (payment.currency || 'BDT').toUpperCase();
  const safeTax = Math.max(0, payment.taxAmount);
  const subtotal = Math.max(0, payment.amount - safeTax);

  const statusColor =
    payment.status === 'Paid'
      ? '0.06 0.55 0.36 rg'
      : payment.status === 'Refunded'
      ? '0.30 0.35 0.44 rg'
      : '0.78 0.47 0.04 rg';

  const lines: string[] = [];

  // Header banner (#09111f)
  lines.push('0.035 0.067 0.122 rg');
  lines.push('0 715 595 127 re f');

  // Accent bar (#2563eb)
  lines.push('0.145 0.388 0.922 rg');
  lines.push('0 710 595 5 re f');

  // Brand & title
  lines.push('BT');
  lines.push('/F2 24 Tf');
  lines.push('1 1 1 rg');
  lines.push('42 790 Td');
  lines.push('(RIDENEST) Tj');
  lines.push('/F1 10 Tf');
  lines.push('0.68 0.76 0.88 rg');
  lines.push('0 -18 Td');
  lines.push('(Official Payment Receipt & Invoice) Tj');
  lines.push('ET');

  // Right side receipt meta
  lines.push('BT');
  lines.push('/F2 11 Tf');
  lines.push('1 1 1 rg');
  lines.push('380 792 Td');
  lines.push(`(RECEIPT NO: ${sanitizePdfText(payment.id)}) Tj`);
  lines.push('/F1 10 Tf');
  lines.push('0.80 0.86 0.95 rg');
  lines.push('0 -18 Td');
  lines.push(`(Issued: ${sanitizePdfText(payment.date)}) Tj`);
  lines.push('ET');

  // Status pill
  lines.push(statusColor);
  lines.push('42 662 110 26 re f');
  lines.push('BT');
  lines.push('/F2 10 Tf');
  lines.push('1 1 1 rg');
  lines.push('54 671 Td');
  lines.push(`(STATUS: ${sanitizePdfText(payment.status.toUpperCase())}) Tj`);
  lines.push('ET');

  // Info cards background
  lines.push('0.973 0.980 0.988 rg');
  lines.push('42 525 511 115 re f');
  lines.push('0.886 0.910 0.941 RG');
  lines.push('1 w');
  lines.push('42 525 511 115 re S');

  // Section titles
  lines.push('BT');
  lines.push('/F2 9 Tf');
  lines.push('0.39 0.45 0.55 rg');
  lines.push('58 618 Td');
  lines.push('(BOOKING & CUSTOMER DETAILS) Tj');
  lines.push('265 0 Td');
  lines.push('(PAYMENT DETAILS) Tj');
  lines.push('ET');

  const leftRows = [
    `Booking ID: ${payment.bookingId}`,
    `Vehicle: ${payment.vehicleName}`,
    `Billing Email: ${payment.billingEmail}`,
  ];
  const rightRows = [
    `Transaction ID: ${payment.id}`,
    `Gateway / Method: ${payment.method}`,
    `Currency: ${currency}`,
  ];

  leftRows.forEach((row, idx) => {
    const y = 594 - idx * 22;
    lines.push('BT');
    lines.push('/F1 10.5 Tf');
    lines.push('0.06 0.09 0.16 rg');
    lines.push(`58 ${y} Td`);
    lines.push(`(${sanitizePdfText(row)}) Tj`);
    lines.push('ET');
  });

  rightRows.forEach((row, idx) => {
    const y = 594 - idx * 22;
    lines.push('BT');
    lines.push('/F1 10.5 Tf');
    lines.push('0.06 0.09 0.16 rg');
    lines.push(`323 ${y} Td`);
    lines.push(`(${sanitizePdfText(row)}) Tj`);
    lines.push('ET');
  });

  // Table header
  lines.push('0.035 0.067 0.122 rg');
  lines.push('42 456 511 32 re f');
  lines.push('BT');
  lines.push('/F2 10 Tf');
  lines.push('1 1 1 rg');
  lines.push('58 468 Td');
  lines.push('(Description) Tj');
  lines.push('295 0 Td');
  lines.push('(Method) Tj');
  lines.push('115 0 Td');
  lines.push('(Amount) Tj');
  lines.push('ET');

  // Table row
  lines.push('1 1 1 rg');
  lines.push('42 414 511 42 re f');
  lines.push('0.886 0.910 0.941 RG');
  lines.push('42 414 511 42 re S');
  lines.push('BT');
  lines.push('/F1 10.5 Tf');
  lines.push('0.06 0.09 0.16 rg');
  lines.push('58 431 Td');
  lines.push(`(Vehicle Rental - ${sanitizePdfText(payment.vehicleName)}) Tj`);
  lines.push('295 0 Td');
  lines.push(`(${sanitizePdfText(payment.method)}) Tj`);
  lines.push('115 0 Td');
  lines.push(`(${currency} ${subtotal.toFixed(2)}) Tj`);
  lines.push('ET');

  // Summary box
  lines.push('0.973 0.980 0.988 rg');
  lines.push('320 305 233 92 re f');
  lines.push('0.886 0.910 0.941 RG');
  lines.push('320 305 233 92 re S');

  lines.push('BT');
  lines.push('/F1 10.5 Tf');
  lines.push('0.39 0.45 0.55 rg');
  lines.push('336 372 Td');
  lines.push('(Subtotal) Tj');
  lines.push('115 0 Td');
  lines.push('0.06 0.09 0.16 rg');
  lines.push(`(${currency} ${subtotal.toFixed(2)}) Tj`);
  lines.push('ET');

  lines.push('BT');
  lines.push('/F1 10.5 Tf');
  lines.push('0.39 0.45 0.55 rg');
  lines.push('336 348 Td');
  lines.push('(Tax Included) Tj');
  lines.push('115 0 Td');
  lines.push('0.06 0.09 0.16 rg');
  lines.push(`(${currency} ${safeTax.toFixed(2)}) Tj`);
  lines.push('ET');

  lines.push('0.80 0.84 0.89 RG');
  lines.push('336 334 m 537 334 l S');

  lines.push('BT');
  lines.push('/F2 12 Tf');
  lines.push('0.035 0.067 0.122 rg');
  lines.push('336 315 Td');
  lines.push('(Total Paid) Tj');
  lines.push('95 0 Td');
  lines.push('0.145 0.388 0.922 rg');
  lines.push(`(${currency} ${payment.amount.toFixed(2)}) Tj`);
  lines.push('ET');

  // Footer note
  lines.push('0.886 0.910 0.941 RG');
  lines.push('42 92 m 553 92 l S');
  lines.push('BT');
  lines.push('/F1 9.5 Tf');
  lines.push('0.42 0.48 0.58 rg');
  lines.push('42 72 Td');
  lines.push('(Thank you for riding with RideNest. Keep this receipt for your booking and tax records.) Tj');
  lines.push('0 -16 Td');
  lines.push('(System-generated electronic receipt - support@ridenest.app) Tj');
  lines.push('ET');

  const contentStream = lines.join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [defaultMethod, setDefaultMethod] = useState<string>('SSLCommerz');
  const [apiSummary, setApiSummary] = useState<{
    paid: number;
    pending: number;
    refunded: number;
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unauthorized, setUnauthorized] = useState(false);

  const [statusFilter, setStatusFilter] = useState<'All' | PaymentStatus>('All');
  const [search, setSearch] = useState('');
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(null);

  const loadPayments = useCallback(async (isCancelled?: () => boolean) => {
    setError(null);
    setUnauthorized(false);

    try {
      const res = await fetch(`${API_BASE}/api/payments`, {
        method: 'GET',
        headers: getAuthHeaders(),
        credentials: 'include',
        cache: 'no-store',
      });

      if (isCancelled?.()) return;

      if (res.status === 404) {
        setPayments([]);
        setApiSummary(null);
        return;
      }

      const payload = (await res.json().catch(() => ({}))) as PaymentsApiResponse & {
        message?: string;
      };

      if (isCancelled?.()) return;

      if (res.status === 401 || res.status === 403) {
        setUnauthorized(true);
        setPayments([]);
        setApiSummary(null);
        setError(payload.message || 'Please log in to view your payment history.');
        return;
      }

      if (!res.ok) {
        throw new Error(payload.message || 'Failed to load payments from server.');
      }

      const rawList = Array.isArray(payload.payments)
        ? payload.payments
        : Array.isArray(payload.data)
        ? payload.data
        : Array.isArray(payload)
        ? (payload as unknown[])
        : [];

      setPayments(rawList.map((item, idx) => normalizePaymentRecord(item, idx)));

      if (typeof payload.defaultMethod === 'string' && payload.defaultMethod.trim()) {
        setDefaultMethod(payload.defaultMethod.trim());
      }

      if (payload.summary && typeof payload.summary === 'object') {
        setApiSummary({
          paid: Number(payload.summary.paid ?? 0),
          pending: Number(payload.summary.pending ?? 0),
          refunded: Number(payload.summary.refunded ?? 0),
        });
      } else {
        setApiSummary(null);
      }
    } catch (err) {
      if (isCancelled?.()) return;
      setError(err instanceof Error ? err.message : 'Unable to fetch payments.');
      setPayments([]);
    } finally {
      if (!isCancelled?.()) {
        setLoading(false);
      }
    }
  }, []);

  const handleRefresh = useCallback(() => {
    setLoading(true);
    void loadPayments();
  }, [loadPayments]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      await loadPayments(() => cancelled);
    })();
    return () => {
      cancelled = true;
    };
  }, [loadPayments]);

  const filteredPayments = useMemo(() => {
    return payments.filter((item) => {
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.bookingId.toLowerCase().includes(q) ||
        item.vehicleName.toLowerCase().includes(q) ||
        item.method.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [payments, statusFilter, search]);

  const displayCurrency = payments[0]?.currency || 'BDT';

  const totals = useMemo(() => {
    if (apiSummary) return apiSummary;
    const paid = payments
      .filter((p) => p.status === 'Paid')
      .reduce((sum, p) => sum + p.amount, 0);
    const pending = payments
      .filter((p) => p.status === 'Pending')
      .reduce((sum, p) => sum + p.amount, 0);
    const refunded = payments
      .filter((p) => p.status === 'Refunded')
      .reduce((sum, p) => sum + p.amount, 0);
    return { paid, pending, refunded };
  }, [payments, apiSummary]);

  const handleDownloadReceipt = (payment: PaymentRecord) => {
    const blob = buildReceiptPdfBlob(payment);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${payment.id}-receipt.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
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
            Track transactions, inspect payment details, and download PDF receipts.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>Gateway: {defaultMethod}</span>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-60 px-3.5 py-2.5 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            {loading ? 'Syncing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 flex items-center justify-between gap-3">
          <span>{error}</span>
          <div className="flex items-center gap-3 shrink-0">
            {unauthorized && (
              <Link href="/login" className="font-semibold underline">
                Log in
              </Link>
            )}
            <button
              type="button"
              onClick={handleRefresh}
              className="font-semibold underline cursor-pointer"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Total Paid</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {displayCurrency}{' '}
            {totals.paid.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
          <p className="mt-1 text-xs text-emerald-600 font-medium">
            Settled transactions
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-500">Pending Dues</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {displayCurrency}{' '}
            {totals.pending.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
          <p className="mt-1 text-xs text-slate-400">Awaiting gateway confirmation</p>
        </div>

        <div className="rounded-2xl bg-[#09111f] text-white p-5 shadow-xs">
          <p className="text-xs font-medium text-slate-400">Refunded Amount</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-white">
            {displayCurrency}{' '}
            {totals.refunded.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
          <p className="mt-1 text-xs text-blue-300 font-medium">
            Reversed / refunded records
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
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    Loading payment history...
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No payment records found.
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
                      {payment.currency || 'BDT'}{' '}
                      {payment.amount.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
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
                  {selectedPayment.currency || 'BDT'}{' '}
                  {selectedPayment.taxAmount.toFixed(2)}
                </span>
              </div>
              <div className="pt-2.5 border-t border-slate-200/70 flex justify-between items-center">
                <span className="font-semibold text-slate-900">Total Amount</span>
                <span className="text-base font-bold text-slate-900">
                  {selectedPayment.currency || 'BDT'}{' '}
                  {selectedPayment.amount.toFixed(2)}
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
                Download PDF Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { initialBookings } from "@/Components/dashbaord/owner/data/ownerMockData";
import { Booking } from "@/Components/dashbaord/owner/types/owner";

export default function BookingRequestsPage() {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);

  const updateStatus = (id: string, status: Booking["status"]) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Booking Requests</h1>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
            <tr>
              <th className="px-6 py-3">Customer</th>
              <th className="px-6 py-3">Vehicle</th>
              <th className="px-6 py-3">Dates</th>
              <th className="px-6 py-3">Payment</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {bookings.map((b) => (
              <tr key={b.id}>
                <td className="px-6 py-4 font-medium text-slate-900">{b.customerName}</td>
                <td className="px-6 py-4 text-slate-600">{b.vehicleName}</td>
                <td className="px-6 py-4 text-slate-600">
                  {b.startDate} → {b.endDate}
                </td>
                <td className="px-6 py-4">{b.paymentStatus}</td>
                <td className="px-6 py-4">{b.status}</td>
                <td className="px-6 py-4 text-right space-x-2">
                  <Link href={`/owner/bookings/${b.id}`} className="text-blue-600 text-xs font-medium">
                    Details
                  </Link>
                  <button
                    type="button"
                    onClick={() => updateStatus(b.id, "Approved")}
                    className="px-2.5 py-1 rounded bg-emerald-600 text-white text-xs"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(b.id, "Rejected")}
                    className="px-2.5 py-1 rounded border border-slate-200 text-xs"
                  >
                    Reject
                  </button>
                  {b.status === "Active" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(b.id, "Completed")}
                      className="px-2.5 py-1 rounded bg-blue-600 text-white text-xs"
                    >
                      Mark Rental as Completed
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
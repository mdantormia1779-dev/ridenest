"use client";

import React, { useMemo, useState } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Download,
  Lock,
  Loader2,
  Car,
  RotateCcw,
} from "lucide-react";
import { BookingDraft } from "@/Components/dashbaord/admin/types/driveshare";

const FLEET = [
  {
    id: "V-1",
    name: "Toyota Corolla Cross Hybrid",
    spec: "5 Seats • Automatic • Hybrid",
    dailyPrice: 65,
    image: "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?w=900&q=80",
    available: true,
  },
  {
    id: "V-2",
    name: "Tesla Model 3 RWD",
    spec: "5 Seats • Automatic • EV",
    dailyPrice: 95,
    image: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=900&q=80",
    available: true,
  },
];

const STEPS = [
  "1. Vehicle",
  "2. Dates",
  "3. Availability",
  "4. Info",
  "5. Price",
  "6. Confirm",
  "7. Checkout",
  "8. Verify",
  "9. Receipt",
];

export default function CompleteBookingCheckoutPage() {
  const [step, setStep] = useState(0);
  const [paymentOutcome, setPaymentOutcome] = useState<"idle" | "processing" | "success" | "failed">("idle");

  const [draft, setDraft] = useState<BookingDraft>({
    vehicleId: "V-1",
    pickupDate: "2026-12-26",
    returnDate: "2026-12-29",
    pickupLocation: "Dhaka Airport Terminal 2",
    driverName: "Md Antor Mia",
    driverEmail: "antor@driveshare.bd",
    driverPhone: "+880 1700-000000",
    licenseNumber: "DL-8849201",
    addInsurance: true,
    addChildSeat: false,
    paymentGateway: "SSLCommerz Sandbox",
  });

  const vehicle = useMemo(
    () => FLEET.find((v) => v.id === draft.vehicleId) ?? FLEET[0],
    [draft.vehicleId]
  );

  const days = useMemo(() => {
    const start = new Date(draft.pickupDate).getTime();
    const end = new Date(draft.returnDate).getTime();
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 1;
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  }, [draft.pickupDate, draft.returnDate]);

  const pricing = useMemo(() => {
    const subtotal = days * vehicle.dailyPrice;
    const insurance = draft.addInsurance ? days * 12 : 0;
    const childSeat = draft.addChildSeat ? days * 8 : 0;
    const additionalFees = insurance + childSeat;
    const securityDeposit = 150;
    const total = subtotal + additionalFees + securityDeposit;
    return { subtotal, additionalFees, securityDeposit, total };
  }, [days, vehicle.dailyPrice, draft.addInsurance, draft.addChildSeat]);

  const runPayment = (simulateFailure = false) => {
    setStep(7);
    setPaymentOutcome("processing");
    window.setTimeout(() => {
      if (simulateFailure) {
        setPaymentOutcome("failed");
      } else {
        const ref = `SSL-SBX-${Date.now().toString().slice(-6)}`;
        setDraft((prev) => ({ ...prev, transactionRef: ref }));
        setPaymentOutcome("success");
        setStep(8);
      }
    }, 1200);
  };

  const downloadReceipt = () => {
    const content = [
      "DRIVESHARE BOOKING RECEIPT",
      `Reference: ${draft.transactionRef ?? "PENDING"}`,
      `Vehicle: ${vehicle.name} (${vehicle.spec})`,
      `Driver: ${draft.driverName} (${draft.driverPhone})`,
      `Dates: ${draft.pickupDate} -> ${draft.returnDate} (${days} days)`,
      `Subtotal: $${pricing.subtotal.toFixed(2)}`,
      `Additional Fees: $${pricing.additionalFees.toFixed(2)}`,
      `Security Deposit: $${pricing.securityDeposit.toFixed(2)}`,
      `Total Paid: $${pricing.total.toFixed(2)}`,
      `Gateway: ${draft.paymentGateway}`,
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `driveshare-receipt-${draft.transactionRef ?? "booking"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto p-4 lg:p-6 space-y-5">
      {/* 9-Step Progress */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => idx < 8 && setStep(idx)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap ${
              step === idx
                ? "bg-[#0B1120] text-white"
                : step > idx
                ? "bg-emerald-50 text-emerald-700"
                : "bg-white border border-slate-200 text-slate-500"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Active Step Workspace */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          {step <= 2 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900">
                Select Vehicle &amp; Check Availability
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {FLEET.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDraft({ ...draft, vehicleId: item.id })}
                    className={`text-left rounded-xl border p-3 transition-all ${
                      draft.vehicleId === item.id
                        ? "border-blue-600 ring-2 ring-blue-500/20"
                        : "border-slate-200"
                    }`}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-32 w-full object-cover rounded-lg mb-2"
                    />
                    <p className="text-sm font-bold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.spec}</p>
                    <p className="text-xs font-semibold text-blue-600 mt-1">
                      ${item.dailyPrice}/day • Available
                    </p>
                  </button>
                ))}
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  type="date"
                  value={draft.pickupDate}
                  onChange={(e) => setDraft({ ...draft, pickupDate: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  type="date"
                  value={draft.returnDate}
                  onChange={(e) => setDraft({ ...draft, returnDate: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  value={draft.pickupLocation}
                  onChange={(e) => setDraft({ ...draft, pickupLocation: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="rounded-xl bg-blue-600 text-white px-4 py-2 text-xs font-semibold hover:bg-blue-700"
              >
                Availability Verified — Continue to Booking Info
              </button>
            </div>
          )}

          {step >= 3 && step <= 6 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900">
                Booking Information &amp; Checkout
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  value={draft.driverName}
                  onChange={(e) => setDraft({ ...draft, driverName: e.target.value })}
                  placeholder="Driver Full Name"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  value={draft.driverPhone}
                  onChange={(e) => setDraft({ ...draft, driverPhone: e.target.value })}
                  placeholder="Phone Number"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  value={draft.driverEmail}
                  onChange={(e) => setDraft({ ...draft, driverEmail: e.target.value })}
                  placeholder="Email Address"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
                <input
                  value={draft.licenseNumber}
                  onChange={(e) => setDraft({ ...draft, licenseNumber: e.target.value })}
                  placeholder="Driving License #"
                  className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
                />
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-slate-700">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={draft.addInsurance}
                    onChange={(e) => setDraft({ ...draft, addInsurance: e.target.checked })}
                  />
                  Collision Protection ($12/day)
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={draft.addChildSeat}
                    onChange={(e) => setDraft({ ...draft, addChildSeat: e.target.checked })}
                  />
                  Child Safety Seat ($8/day)
                </label>
              </div>

              <div className="rounded-xl border-2 border-blue-600/40 bg-blue-50/40 p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-blue-600" />
                  <div>
                    <p className="text-xs font-bold text-slate-900">SSLCommerz Sandbox</p>
                    <p className="text-[11px] text-slate-500">
                      256-bit TLS encrypted sandbox gateway for testing
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-blue-700 bg-blue-100 px-2.5 py-1 rounded-full">
                  Secure Payment
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => runPayment(false)}
                  className="rounded-xl bg-emerald-600 text-white px-4 py-2.5 text-xs font-semibold hover:bg-emerald-700"
                >
                  Confirm &amp; Pay ${pricing.total.toFixed(2)} (SSLCommerz Sandbox)
                </button>
                <button
                  type="button"
                  onClick={() => runPayment(true)}
                  className="rounded-xl border border-rose-200 text-rose-700 px-3.5 py-2.5 text-xs font-semibold hover:bg-rose-50"
                >
                  Simulate Payment Failed
                </button>
              </div>
            </div>
          )}

          {step === 7 && paymentOutcome === "processing" && (
            <div className="py-12 text-center space-y-2">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto" />
              <p className="text-sm font-bold text-slate-900">Verifying SSLCommerz Sandbox Payment...</p>
              <p className="text-xs text-slate-500">Do not close or refresh this window.</p>
            </div>
          )}

          {paymentOutcome === "failed" && (
            <div className="py-10 text-center space-y-3">
              <XCircle className="w-10 h-10 text-rose-600 mx-auto" />
              <h2 className="text-base font-bold text-slate-900">Payment Failed</h2>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                The sandbox gateway declined the transaction. No charge was captured.
              </p>
              <button
                type="button"
                onClick={() => {
                  setPaymentOutcome("idle");
                  setStep(6);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-4 py-2 text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Retry Payment
              </button>
            </div>
          )}

          {step === 8 && paymentOutcome === "success" && (
            <div className="py-8 space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-9 h-9 text-emerald-600 shrink-0" />
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Booking Confirmed &amp; Payment Verified
                  </h2>
                  <p className="text-xs text-slate-500 font-mono">
                    Txn Ref: {draft.transactionRef}
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 text-xs space-y-1.5">
                <p><span className="font-semibold">Renter:</span> {draft.driverName}</p>
                <p><span className="font-semibold">Pickup:</span> {draft.pickupLocation} ({draft.pickupDate})</p>
                <p><span className="font-semibold">Return:</span> {draft.returnDate}</p>
                <p><span className="font-semibold">Total Paid:</span> ${pricing.total.toFixed(2)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={downloadReceipt}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 text-white px-4 py-2 text-xs font-semibold hover:bg-blue-700"
                >
                  <Download className="w-3.5 h-3.5" /> Download Receipt
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Print PDF
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Mandatory Checkout Summary */}
        <aside className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 h-fit">
          <img
            src={vehicle.image}
            alt={vehicle.name}
            className="h-36 w-full object-cover rounded-xl"
          />
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">{vehicle.name}</h3>
              <p className="text-xs text-slate-500">{vehicle.spec}</p>
            </div>
            <Car className="w-4 h-4 text-slate-400 shrink-0" />
          </div>

          <div className="border-t border-slate-100 pt-3 text-xs space-y-2 tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate-500">Dates</span>
              <span className="font-medium">{draft.pickupDate} → {draft.returnDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Duration</span>
              <span className="font-medium">{days} days</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Daily Rate</span>
              <span className="font-medium">${vehicle.dailyPrice.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal</span>
              <span className="font-medium">${pricing.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Additional Fees</span>
              <span className="font-medium">${pricing.additionalFees.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Security Deposit</span>
              <span className="font-medium">${pricing.securityDeposit.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900">
              <span>Total Payment</span>
              <span>${pricing.total.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 rounded-xl px-3 py-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            Protected by DriveShare Escrow &amp; SSLCommerz
          </div>
        </aside>
      </div>
    </div>
  );
}
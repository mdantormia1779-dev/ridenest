"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  MessageSquare,
  HelpCircle,
  ArrowRight,
  Sparkles,
} from "lucide-react";

const CONTACT_CARDS = [
  {
    title: "Email Support",
    value: "support@driveshare.app",
    sub: "Replies within 2–4 hours",
    href: "mailto:support@driveshare.app",
    icon: Mail,
    badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
  },
  {
    title: "Phone & Emergency",
    value: "+880 1318964063",
    sub: "24/7 roadside assistance",
    href: "tel:+8801318964063",
    icon: Phone,
    badge: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
  },
  {
    title: "Main Office",
    value: "Banani, Dhaka 1213",
    sub: "House 24, Road 11, Block D",
    href: "#locations",
    icon: MapPin,
    badge: "bg-violet-50 text-violet-600 ring-1 ring-violet-200/70",
  },
  {
    title: "Support Hours",
    value: "Everyday, 9 AM – 11 PM",
    sub: "Live trip support is 24/7",
    href: "#faq",
    icon: Clock,
    badge: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
  },
];

const FAQS = [
  {
    q: "How quickly do I get a booking confirmation?",
    a: "Most bookings are confirmed instantly once payment succeeds through SSLCommerz or your selected payment method.",
  },
  {
    q: "When is the security deposit refunded?",
    a: "Security deposits are automatically released within 24–48 hours after the host marks your trip as completed with no reported damage.",
  },
  {
    q: "How can I list my car on DriveShare?",
    a: "Create an account as a Vehicle Owner, submit your car details and registration documents, and our admin team will review it within 24 hours.",
  },
];

const CITIES = [
  { city: "Dhaka (HQ)", address: "House 24, Road 11, Banani, Dhaka 1213" },
  { city: "Chattogram Hub", address: "GEC Circle, Nasirabad, Chattogram" },
  { city: "Sylhet Hub", address: "Zindabazar Main Road, Sylhet" },
  { city: "Rajshahi Hub", address: "Shaheb Bazar Zero Point, Rajshahi" },
];

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Booking Support");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200/80">
            <Sparkles className="w-3.5 h-3.5" />
            Contact DriveShare
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900">
            We&apos;re here to help you{" "}
            <span className="text-blue-600">get on the road</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Have a question about a booking, payment, vehicle listing, or
            partnership? Reach out to our team and we&apos;ll get back to you as
            soon as possible.
          </p>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CONTACT_CARDS.map(({ title, value, sub, href, icon: Icon, badge }) => (
            <a
              key={title}
              href={href}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md hover:border-blue-200 transition-all space-y-3"
            >
              <span className={`inline-flex p-2.5 rounded-xl ${badge}`}>
                <Icon className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {title}
                </p>
                <p className="text-sm font-bold text-slate-900 mt-0.5 break-all">
                  {value}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Form + FAQ Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <span className="p-2.5 rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                <MessageSquare className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Send us a message
                </h2>
                <p className="text-xs text-slate-500">
                  Fill out the form below and our support team will respond shortly.
                </p>
              </div>
            </div>

            {submitted && (
              <div className="mb-6 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-emerald-900">
                    Message sent successfully!
                  </p>
                  <p className="text-xs text-emerald-700 mt-0.5">
                    Thank you for contacting DriveShare. We&apos;ll reply to your
                    email shortly.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSubmitted(false);
                    }}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setSubmitted(false);
                    }}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Topic
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                >
                  <option value="Booking Support">Booking Support</option>
                  <option value="Payment & Refund">Payment &amp; Refund</option>
                  <option value="List My Vehicle">List My Vehicle (Host)</option>
                  <option value="Report an Issue">Report an Issue</option>
                  <option value="Partnership">Partnership &amp; Business</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Message
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    setSubmitted(false);
                  }}
                  placeholder="Tell us how we can help..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 resize-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 w-full sm:w-auto rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Send Message
              </button>
            </form>
          </div>

          {/* Right Column: FAQ & Locations */}
          <div className="lg:col-span-5 space-y-6">
            <div
              id="faq"
              className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-100">
                  <HelpCircle className="w-4 h-4" />
                </span>
                <h2 className="text-base font-bold text-slate-900">
                  Quick Answers
                </h2>
              </div>

              <div className="divide-y divide-slate-100">
                {FAQS.map((item) => (
                  <div key={item.q} className="py-3 first:pt-1 last:pb-0">
                    <h3 className="text-xs font-bold text-slate-900">
                      {item.q}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {item.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div
              id="locations"
              className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-violet-50 text-violet-600 ring-1 ring-violet-100">
                  <MapPin className="w-4 h-4" />
                </span>
                <h2 className="text-base font-bold text-slate-900">
                  Our Support Hubs
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                {CITIES.map((loc) => (
                  <div
                    key={loc.city}
                    className="rounded-xl bg-slate-50 border border-slate-200/70 px-3.5 py-2.5"
                  >
                    <p className="text-xs font-bold text-slate-900">
                      {loc.city}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {loc.address}
                    </p>
                  </div>
                ))}
              </div>

              <Link
                href="/vehicles"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 pt-1"
              >
                Explore available vehicles
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
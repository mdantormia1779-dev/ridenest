"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  BookOpen,
  CreditCard,
  Car,
  ShieldCheck,
  UserCheck,
  HelpCircle,
  ChevronDown,
  MessageSquare,
  Phone,
  ArrowRight,
  Sparkles,
} from "lucide-react";

type FaqCategory =
  | "All"
  | "Bookings"
  | "Payments"
  | "Hosts & Vehicles"
  | "Account & Safety";

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, "All">;
  question: string;
  answer: string;
}

const CATEGORIES: Array<{
  name: Exclude<FaqCategory, "All">;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  badge: string;
}> = [
  {
    name: "Bookings",
    description: "Reservations, pickup changes, extensions, and cancellations.",
    icon: BookOpen,
    badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
  },
  {
    name: "Payments",
    description: "SSLCommerz checkout, receipts, refunds, and deposits.",
    icon: CreditCard,
    badge: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
  },
  {
    name: "Hosts & Vehicles",
    description: "Listing a car, KYC approval, payouts, and vehicle care.",
    icon: Car,
    badge: "bg-violet-50 text-violet-600 ring-1 ring-violet-200/70",
  },
  {
    name: "Account & Safety",
    description: "Driver license checks, verification, and 24/7 roadside help.",
    icon: ShieldCheck,
    badge: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
  },
];

const FAQS: FaqItem[] = [
  {
    id: "faq-1",
    category: "Bookings",
    question: "How do I book a vehicle on DriveShare?",
    answer:
      "Browse available vehicles, choose your pickup and return dates, review the price breakdown, and complete the 9-step checkout wizard. Once payment is confirmed, you'll receive an instant booking confirmation and downloadable receipt.",
  },
  {
    id: "faq-2",
    category: "Bookings",
    question: "Can I cancel or reschedule my booking?",
    answer:
      "Yes. You can cancel or request date changes from your dashboard before the pickup time. Free cancellation is available up to 24 hours before pickup; later cancellations may incur a small fee depending on the host's policy.",
  },
  {
    id: "faq-3",
    category: "Payments",
    question: "Which payment methods are supported?",
    answer:
      "DriveShare supports secure online checkout via SSLCommerz (sandbox simulation during testing), major debit/credit cards, and local mobile banking options.",
  },
  {
    id: "faq-4",
    category: "Payments",
    question: "When will my security deposit be refunded?",
    answer:
      "Security deposits are automatically released within 24–48 hours after the trip is marked Completed by the vehicle owner and no damage or late fees are reported.",
  },
  {
    id: "faq-5",
    category: "Hosts & Vehicles",
    question: "How do I list my car and start earning?",
    answer:
      "Register as a Vehicle Owner, complete your profile verification (KYC), and submit your car photos, plate number, and daily rate. Our admin team reviews and approves new listings within 24 hours.",
  },
  {
    id: "faq-6",
    category: "Hosts & Vehicles",
    question: "What is the platform commission fee?",
    answer:
      "DriveShare currently charges a standard 10% platform service fee on completed bookings, so vehicle owners keep 90% of the gross rental earnings.",
  },
  {
    id: "faq-7",
    category: "Account & Safety",
    question: "Do I need a verified driving license to rent a car?",
    answer:
      "Yes. For the safety of our community, customers must hold a valid driving license. Admins review submitted license status before authorizing self-drive rentals.",
  },
  {
    id: "faq-8",
    category: "Account & Safety",
    question: "What should I do in case of a breakdown or emergency?",
    answer:
      "Ensure you are in a safe location first, then contact our 24/7 emergency roadside support line at +880 1700-000000 and notify your vehicle owner directly through your booking details.",
  },
];

export default function HelpCenterPage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<FaqCategory>("All");
  const [openId, setOpenId] = useState<string | null>(FAQS[0].id);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAQS.filter((item) => {
      const okCategory =
        activeCategory === "All" || item.category === activeCategory;
      const okQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return okCategory && okQuery;
    });
  }, [search, activeCategory]);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero Section with Search */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 text-center space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-200/80">
            <Sparkles className="w-3.5 h-3.5" />
            DriveShare Help Center
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900">
            How can we <span className="text-blue-600">help you</span> today?
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Search guides and frequently asked questions about bookings,
            payments, vehicle listings, and safety.
          </p>

          <div className="relative max-w-xl mx-auto pt-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 mt-1" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search e.g. refund, license, cancellation, SSLCommerz..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 bg-slate-50/80 text-sm text-slate-900 shadow-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>
        </div>
      </section>

      {/* Quick Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CATEGORIES.map(({ name, description, icon: Icon, badge }) => {
            const isActive = activeCategory === name;
            return (
              <button
                key={name}
                type="button"
                onClick={() =>
                  setActiveCategory((prev) => (prev === name ? "All" : name))
                }
                className={`text-left bg-white rounded-2xl border p-5 shadow-sm transition-all space-y-3 cursor-pointer ${
                  isActive
                    ? "border-blue-500 ring-2 ring-blue-500/20"
                    : "border-slate-200/90 hover:border-blue-200 hover:shadow-md"
                }`}
              >
                <span className={`inline-flex p-2.5 rounded-xl ${badge}`}>
                  <Icon className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">{name}</h2>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
              <HelpCircle className="w-4 h-4" />
            </span>
            <h2 className="text-lg font-bold text-slate-900">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="inline-flex flex-wrap items-center rounded-xl bg-slate-200/60 p-1 gap-0.5">
            {(
              [
                "All",
                "Bookings",
                "Payments",
                "Hosts & Vehicles",
                "Account & Safety",
              ] as FaqCategory[]
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeCategory === cat
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredFaqs.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <div className="space-y-1">
                    <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-blue-600">
                      {item.category}
                    </span>
                    <p className="text-sm font-bold text-slate-900">
                      {item.question}
                    </p>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-blue-600" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-0 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    <p className="pt-3">{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}

          {filteredFaqs.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200/90 p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800">
                No matching help articles found
              </p>
              <p className="text-xs text-slate-500">
                Try clearing your search keyword or switching to &ldquo;All&rdquo;
                categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("All");
                }}
                className="mt-2 inline-flex items-center px-3.5 py-1.5 rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Contact Support CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-lg">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400">
              <UserCheck className="w-4 h-4" />
              Still need help?
            </span>
            <h2 className="text-2xl font-bold tracking-tight">
              Our support team is ready to assist you
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Reach out for booking disputes, payment checks, or host
              onboarding. Emergency roadside help is available 24/7.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              Contact Support
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="tel:+8801318964063"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 transition-colors"
            >
              <Phone className="w-4 h-4" />
              +880 1318964063
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
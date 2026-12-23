"use client";

import Link from "next/link";
import React, { useState } from "react";

const Navbar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: "Rent Cars", href: "/rentcar" },
    { name: "Rent Motorcycles", href: "/rentcar" },
    { name: "How It Works", href: "/#how-it-works" },
    { name: "Host a Ride", href: "/#host-a-ride" },
    { name: "About", href: "/#about" },
    { name: "Help Center", href: "/#help-center" },
  ];

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const handleNavClick = (
  e: React.MouseEvent<HTMLAnchorElement>,
  href: string
) => {
  closeMobileMenu();

  if (
    href.startsWith("/#") &&
    typeof window !== "undefined" &&
    window.location.pathname === "/"
  ) {
    const targetId = href.replace("/#", "");
    const element = document.getElementById(targetId);

    if (element) {
      e.preventDefault();
      window.history.pushState(null, "", href);
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
};

  return (
    <header className="w-full bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left Side: Logo + Navigation Links */}
          <div className="flex items-center gap-8">
            {/* Brand Logo */}
            <Link
              href="/"
              onClick={closeMobileMenu}
              className="flex items-center gap-2 shrink-0"
            >
              <svg
                className="w-7 h-7 text-slate-700"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9" />
                <circle cx="12" cy="12" r="4" />
                <path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.6 5.6l3.5 3.5M14.9 14.9l3.5 3.5M18.4 5.6l-3.5 3.5M9.1 14.9l-3.5 3.5" />
              </svg>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                RideNest
              </span>
            </Link>

            {/* Desktop Nav Links */}
            <nav className="hidden lg:flex items-center gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right Side: Currency, Sign in, CTA Button */}
          <div className="hidden lg:flex items-center gap-5">
            {/* Language / Currency Selector */}
            <button
              type="button"
              className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <svg
                className="w-4 h-4 text-slate-500"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M2 12h20" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <span>EN / USD</span>
              <svg
                className="w-3.5 h-3.5 text-slate-500"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {/* Sign in */}
            <Link
              href="/login"
              className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
            >
              Sign in
            </Link>

            {/* Primary CTA Button */}
            <Link
              href="/#host-a-ride"
              onClick={(e) => handleNavClick(e, "/#host-a-ride")}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-md shadow-sm transition-colors"
            >
              List Your Ride
            </Link>
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="lg:hidden flex items-center">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-md text-slate-600 hover:text-slate-900 hover:bg-gray-100 cursor-pointer"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-gray-100 bg-white px-4 pt-3 pb-5 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="block text-sm font-medium text-slate-700 hover:text-blue-600 py-1"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-3 border-t border-gray-100 flex flex-col gap-3">
            <button
              type="button"
              className="flex items-center gap-2 text-sm font-medium text-slate-600 cursor-pointer"
            >
              <span>EN / USD</span>
            </button>
            <Link
              href="/login"
              onClick={closeMobileMenu}
              className="text-sm font-medium text-slate-700 hover:text-blue-600"
            >
              Sign in
            </Link>
            <Link
              href="/#host-a-ride"
              onClick={(e) => handleNavClick(e, "/#host-a-ride")}
              className="w-full text-center bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-md transition-colors"
            >
              List Your Ride
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import {
  AUTH_CHANGE_EVENT,
  clearAuthSession,
  getStoredToken,
  getStoredUser,
  setAuthSession,
} from "@/lib/auth-storage";
import { getCurrentUser, type AuthUser } from "@/services/auth.service";

const Navbar = () => {
  const router = useRouter();
  const pathname = usePathname();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const navLinks = [
    { name: "Rent Cars", href: "/rentcar" },
    { name: "Rent Motorcycles", href: "/rentcar" },
    { name: "How It Works", href: "/#how-it-works" },
    { name: "Host a Ride", href: "/#host-a-ride" },
    { name: "About", href: "/about" },
    { name: "Help Center", href: "/helpcenter" },
  ];

  const closeAllMenus = () => {
    setIsMobileMenuOpen(false);
    setIsProfileMenuOpen(false);
  };

  useEffect(() => {
    let cancelled = false;

    const verifySession = async () => {
      const token = getStoredToken();

      if (!token) {
        if (!cancelled) {
          setUser(null);
          setIsCheckingAuth(false);
        }
        return;
      }

      try {
        const res = await getCurrentUser(token);
        if (cancelled) return;

        if (res?.user) {
          setUser(res.user);
          setAuthSession(token, res.user);
        }
      } catch {
        if (cancelled) return;
        clearAuthSession();
        setUser(null);
      } finally {
        if (!cancelled) {
          setIsCheckingAuth(false);
        }
      }
    };

    void verifySession();

    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === "ridenest_token" ||
        e.key === "ridenest_user" ||
        e.key === null
      ) {
        setUser(getStoredUser());
        void verifySession();
      }
    };

    const handleAuthChange = () => {
      setUser(getStoredUser());
      void verifySession();
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener(AUTH_CHANGE_EVENT, handleAuthChange);

    return () => {
      cancelled = true;
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(AUTH_CHANGE_EVENT, handleAuthChange);
    };
  }, [pathname]);

  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
    closeAllMenus();
    router.push("/login");
    router.refresh();
  };

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    closeAllMenus();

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

  const dashboardHref =
    user?.role === "ADMIN"
      ? "/dashboard/admin"
      : user?.role === "OWNER"
      ? "/dashboard/owner"
      : "/dashboard/customer";

  const dashboardLabel =
    user?.role === "ADMIN"
      ? "Admin Dashboard"
      : user?.role === "OWNER"
      ? "Owner Dashboard"
      : "Dashboard";

  const userInitial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <header className="w-full bg-white border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left Side: Logo + Navigation Links */}
          <div className="flex items-center gap-8">
            <Link
              href="/"
              onClick={closeAllMenus}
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

          {/* Right Side: Currency, Profile / Sign in, CTA Button */}
          <div className="hidden lg:flex items-center gap-5">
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

            {isCheckingAuth && !user ? (
              <div className="h-8 w-20 rounded-md bg-slate-100 animate-pulse" />
            ) : user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsProfileMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3 text-sm font-medium text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    {userInitial}
                  </span>
                  <span className="max-w-28 truncate">{user.name}</span>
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

                {isProfileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white py-2 shadow-lg z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                      <span className="mt-1 inline-block rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                        {user.role}
                      </span>
                    </div>

                    <Link
                      href={dashboardHref}
                      onClick={closeAllMenus}
                      className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      {dashboardLabel}
                    </Link>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                Sign in
              </Link>
            )}

            <Link
              href={user?.role === "OWNER" ? "/dashboard/owner" : "/#host-a-ride"}
              onClick={(e) => {
                if (user?.role !== "OWNER") handleNavClick(e, "/#host-a-ride");
                else closeAllMenus();
              }}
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

            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={closeAllMenus}
                  className="flex items-center gap-2.5 rounded-lg bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                    {userInitial}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{dashboardLabel}</p>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={closeAllMenus}
                className="text-sm font-medium text-slate-700 hover:text-blue-600"
              >
                Sign in
              </Link>
            )}

            <Link
              href={user?.role === "OWNER" ? "/dashboard/owner" : "/#host-a-ride"}
              onClick={(e) => {
                if (user?.role !== "OWNER") handleNavClick(e, "/#host-a-ride");
                else closeAllMenus();
              }}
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
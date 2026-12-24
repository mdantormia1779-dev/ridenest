"use client";

import React, { useState } from "react";
import { Menu, X } from "lucide-react";
import AdminSidebar from "@/Components/dashbaord/admin/AdminSidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <AdminSidebar />
      </div>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between h-14 px-4 bg-[#0B1120] text-white border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 font-bold flex items-center justify-center text-sm">
            D
          </div>
          <span className="font-semibold text-sm">DriveShare Admin</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          className="p-2 rounded-lg text-slate-300 hover:bg-slate-800"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-2xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-60">
            <AdminSidebar />
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="px-10 py-4 lg:pl-74 lg:pr-10 lg:py-8 min-h-screen lg:h-screen lg:overflow-hidden">
        {children}
      </main>
    </div>
  );
}
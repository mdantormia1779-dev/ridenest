import React, { Suspense } from 'react';
import DashboardSidebar from '../../../Components/dashbaord/user/DashboardSidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      <Suspense fallback={<aside className="hidden lg:block w-64 bg-[#09111f] shrink-0" />}>
        <DashboardSidebar />
      </Suspense>

      <div className="flex-1 min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex-1 max-w-md">
            <input
              type="search"
              placeholder="Search rentals, vehicles, receipts..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 text-sm">
              🔔
              <span className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-rose-500" />
            </span>
            <div className="h-9 w-9 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
              AR
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
// app/owner/layout.tsx
import OwnerSidebar from "@/Components/dashbaord/owner/OwnerSidebar";
import React, { Suspense } from "react";

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <Suspense
        fallback={
          <aside className="fixed inset-y-0 left-0 z-40 w-64 bg-[#0B1120] border-r border-slate-800" />
        }
      >
        <OwnerSidebar />
      </Suspense>
      <main className="flex-1 ml-64 p-6 lg:p-8">{children}</main>
    </div>
  );
}
// app/owner/layout.tsx
import OwnerSidebar from "@/Components/dashbaord/owner/OwnerSidebar";
import React from "react";

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">
      <OwnerSidebar />
      <main className="flex-1 ml-64 p-6 lg:p-8">{children}</main>
    </div>
  );
}
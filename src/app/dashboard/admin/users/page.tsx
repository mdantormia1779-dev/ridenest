"use client";

import React, { useMemo, useState } from "react";
import { Search, ShieldBan, CheckCircle2 } from "lucide-react";
import { AdminUser, UserRole } from "@/Components/dashbaord/admin/types/driveshare";

const SEED_USERS: AdminUser[] = [
  { id: "U-101", name: "Nadia Islam", email: "nadia@mail.com", role: "CUSTOMER", status: "Active", tripsOrFleet: 12, joinedAt: "2026-01-10" },
  { id: "U-102", name: "Alex Mercer", email: "alex@fleet.io", role: "OWNER", status: "Active", tripsOrFleet: 18, joinedAt: "2025-11-04" },
  { id: "U-103", name: "Tariq Hasan", email: "tariq@mail.com", role: "CUSTOMER", status: "Blocked", tripsOrFleet: 2, joinedAt: "2026-04-19" },
  { id: "U-104", name: "Farhana Rahman", email: "farhana@admin.io", role: "ADMIN", status: "Active", tripsOrFleet: 0, joinedAt: "2025-08-01" },
];

export default function UserManagementPage({ fixedRole }: { fixedRole?: UserRole }) {
  const [users, setUsers] = useState<AdminUser[]>(SEED_USERS);
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      const roleOk = !fixedRole || u.role === fixedRole;
      const qOk = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      return roleOk && qOk;
    });
  }, [users, fixedRole, query]);

  const changeRole = (id: string, role: UserRole) =>
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));

  const toggleBlock = (id: string) =>
    setUsers((prev) =>
      prev.map((u) =>
        u.id === id ? { ...u, status: u.status === "Blocked" ? "Active" : "Blocked" } : u
      )
    );

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            {fixedRole === "CUSTOMER"
              ? "Customer Management"
              : fixedRole === "OWNER"
              ? "Vehicle Owner Management"
              : "User Management"}
          </h1>
          <p className="text-xs text-slate-500">View accounts, assign roles, and enforce access controls.</p>
        </div>
        <div className="relative w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name or email..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-[11px] uppercase text-slate-500 border-b border-slate-200">
            <tr>
              <th className="px-4 py-2.5">User</th>
              <th className="px-4 py-2.5">Role</th>
              <th className="px-4 py-2.5">Trips / Fleet</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-2.5">
                  <p className="font-semibold text-slate-900">{u.name}</p>
                  <p className="text-[11px] text-slate-400">{u.email}</p>
                </td>
                <td className="px-4 py-2.5">
                  <select
                    value={u.role}
                    onChange={(e) => changeRole(u.id, e.target.value as UserRole)}
                    className="rounded-lg border border-slate-200 px-2 py-1 text-xs bg-white"
                  >
                    <option value="CUSTOMER">CUSTOMER</option>
                    <option value="OWNER">OWNER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </td>
                <td className="px-4 py-2.5 tabular-nums">{u.tripsOrFleet}</td>
                <td className="px-4 py-2.5">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      u.status === "Active"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {u.status}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => toggleBlock(u.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 font-semibold hover:bg-slate-100"
                  >
                    {u.status === "Blocked" ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Unblock
                      </>
                    ) : (
                      <>
                        <ShieldBan className="w-3.5 h-3.5 text-rose-600" /> Block
                      </>
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
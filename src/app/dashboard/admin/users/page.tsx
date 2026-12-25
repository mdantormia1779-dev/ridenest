"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  ShieldBan,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Trash2,
  X,
  AlertTriangle,
} from "lucide-react";
import { AdminUser, UserRole } from "@/Components/dashbaord/admin/types/driveshare";
import { getStoredToken } from "@/lib/auth-storage";
import {
  fetchAdminUsers,
  updateAdminUserRole,
  updateAdminUserStatus,
  deleteAdminUser,
} from "@/services/admin-users.service";

export default function UserManagementPage({ fixedRole }: { fixedRole?: UserRole }) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [userToDelete, setUserToDelete] = useState<AdminUser | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Debounce search for API calls
  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => window.clearTimeout(t);
  }, [query]);

  useEffect(() => {
    let ignore = false;

    const run = async () => {
      const token = getStoredToken();
      if (!token) {
        if (!ignore) {
          setLoading(false);
          setFeedback({
            type: "error",
            text: "Please sign in again to view users.",
          });
        }
        return;
      }

      try {
        const list = await fetchAdminUsers(token, {
          role: fixedRole,
          search: debouncedQuery || undefined,
        });
        if (!ignore) {
          setUsers(list);
          setFeedback(null);
        }
      } catch (err) {
        if (!ignore) {
          setFeedback({
            type: "error",
            text: err instanceof Error ? err.message : "Failed to load users.",
          });
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    void run();

    return () => {
      ignore = true;
    };
  }, [fixedRole, debouncedQuery]);

  const handleRefresh = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setFeedback({
        type: "error",
        text: "Please sign in again to view users.",
      });
      return;
    }

    setRefreshing(true);
    setFeedback(null);

    try {
      const list = await fetchAdminUsers(token, {
        role: fixedRole,
        search: debouncedQuery || undefined,
      });
      setUsers(list);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to load users.",
      });
    } finally {
      setRefreshing(false);
    }
  }, [fixedRole, debouncedQuery]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      const roleOk = !fixedRole || u.role === fixedRole;
      const qOk =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      return roleOk && qOk;
    });
  }, [users, fixedRole, query]);

  const changeRole = async (id: string, nextRole: UserRole) => {
    const token = getStoredToken();
    if (!token) {
      setFeedback({ type: "error", text: "Session expired. Please sign in again." });
      return;
    }

    const prevUsers = users;
    setBusyId(id);
    setFeedback(null);
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, role: nextRole } : u))
    );

    try {
      const updated = await updateAdminUserRole(token, id, nextRole);
      if (updated) {
        setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updated } : u)));
      }
      setFeedback({ type: "success", text: "User role updated." });
    } catch (err) {
      setUsers(prevUsers);
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update role.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const toggleBlock = async (user: AdminUser) => {
    const token = getStoredToken();
    if (!token) {
      setFeedback({ type: "error", text: "Session expired. Please sign in again." });
      return;
    }

    const nextStatus: "Active" | "Blocked" =
      user.status === "Blocked" ? "Active" : "Blocked";
    const prevUsers = users;

    setBusyId(user.id);
    setFeedback(null);
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
    );

    try {
      const updated = await updateAdminUserStatus(token, user.id, nextStatus);
      if (updated) {
        setUsers((prev) =>
          prev.map((u) => (u.id === user.id ? { ...u, ...updated } : u))
        );
      }
      setFeedback({
        type: "success",
        text: `User ${nextStatus === "Blocked" ? "blocked" : "unblocked"}.`,
      });
    } catch (err) {
      setUsers(prevUsers);
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update status.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!userToDelete) return;

    const token = getStoredToken();
    if (!token) {
      setFeedback({ type: "error", text: "Session expired. Please sign in again." });
      setUserToDelete(null);
      return;
    }

    const target = userToDelete;
    const prevUsers = users;

    setDeleting(true);
    setBusyId(target.id);
    setFeedback(null);

    try {
      await deleteAdminUser(token, target.id);
      setUsers((prev) => prev.filter((u) => u.id !== target.id));
      setFeedback({
        type: "success",
        text: `"${target.name}" has been deleted.`,
      });
      setUserToDelete(null);
    } catch (err) {
      setUsers(prevUsers);
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to delete user.",
      });
    } finally {
      setDeleting(false);
      setBusyId(null);
    }
  };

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
          <p className="text-xs text-slate-500">
            View accounts, assign roles, and enforce access controls.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => {
                const next = e.target.value;
                setQuery(next);
                if (next.trim() !== debouncedQuery) {
                  setLoading(true);
                }
              }}
              placeholder="Search name or email..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs"
            />
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing || loading}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
            feedback.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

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
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading users...
                  </span>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                  No users found.
                </td>
              </tr>
            ) : (
              rows.map((u) => {
                const isBusy = busyId === u.id;
                return (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5">
                      <p className="font-semibold text-slate-900">{u.name}</p>
                      <p className="text-[11px] text-slate-400">{u.email}</p>
                    </td>
                    <td className="px-4 py-2.5">
                      <select
                        value={u.role}
                        disabled={isBusy}
                        onChange={(e) => changeRole(u.id, e.target.value as UserRole)}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-xs bg-white disabled:opacity-50"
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
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => toggleBlock(u)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 font-semibold hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
                        >
                          {isBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : u.status === "Blocked" ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Unblock
                            </>
                          ) : (
                            <>
                              <ShieldBan className="w-3.5 h-3.5 text-rose-600" /> Block
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setUserToDelete(u)}
                          aria-label={`Delete ${u.name}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50/60 text-rose-700 font-semibold hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Modal */}
      {userToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-user-modal-title"
          onClick={() => !deleting && setUserToDelete(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-100">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h2
                    id="delete-user-modal-title"
                    className="text-sm font-bold text-slate-900"
                  >
                    Delete User Account
                  </h2>
                  <p className="text-xs text-slate-500">
                    This action cannot be undone.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={deleting}
                onClick={() => setUserToDelete(null)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs">
              <p className="text-slate-600">
                Are you sure you want to permanently delete this user?
              </p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 truncate">
                    {userToDelete.name}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {userToDelete.email}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                  {userToDelete.role}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setUserToDelete(null)}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
              >
                {deleting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" />
                    Yes, Delete User
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
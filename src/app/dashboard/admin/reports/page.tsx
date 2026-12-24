"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  FileBarChart2,
  Download,
  Eye,
  Trash2,
  X,
  AlertTriangle,
  Plus,
  CheckCircle2,
  Clock,
  Archive,
  Calendar,
  FileSpreadsheet,
  TrendingUp,
} from "lucide-react";

type ReportCategory = "Revenue" | "Bookings" | "Fleet" | "Users" | "Payments";
type ReportStatus = "Ready" | "Generating" | "Archived";
type StatusFilter = "ALL" | ReportStatus;

interface ReportRecord {
  id: string;
  title: string;
  category: ReportCategory;
  period: string;
  generatedBy: string;
  generatedAt: string;
  fileSize: string;
  rowsCount: number;
  format: "CSV" | "PDF";
  status: ReportStatus;
  summaryNote: string;
}

const INITIAL_REPORTS: ReportRecord[] = [
  {
    id: "RPT-901",
    title: "December 2026 Monthly Revenue Report",
    category: "Revenue",
    period: "2026-12-01 to 2026-12-24",
    generatedBy: "System Admin",
    generatedAt: "2026-12-24",
    fileSize: "412 KB",
    rowsCount: 712,
    format: "CSV",
    status: "Ready",
    summaryNote: "Gross booking volume $98,450 with 10% platform commission ($9,845).",
  },
  {
    id: "RPT-902",
    title: "Active & Completed Bookings Audit",
    category: "Bookings",
    period: "2026-12-01 to 2026-12-24",
    generatedBy: "System Admin",
    generatedAt: "2026-12-23",
    fileSize: "288 KB",
    rowsCount: 486,
    format: "CSV",
    status: "Ready",
    summaryNote: "128 active rentals, 342 completed trips, 16 cancellations.",
  },
  {
    id: "RPT-903",
    title: "SSLCommerz Sandbox Settlement Ledger",
    category: "Payments",
    period: "2026-12-10 to 2026-12-24",
    generatedBy: "Farhana Rahman",
    generatedAt: "2026-12-24",
    fileSize: "194 KB",
    rowsCount: 215,
    format: "CSV",
    status: "Generating",
    summaryNote: "Compiling webhook verification refs and refund adjustments.",
  },
  {
    id: "RPT-904",
    title: "Q4 Vehicle Utilization & Approval Summary",
    category: "Fleet",
    period: "2026-10-01 to 2026-12-24",
    generatedBy: "System Admin",
    generatedAt: "2026-12-20",
    fileSize: "520 KB",
    rowsCount: 846,
    format: "PDF",
    status: "Ready",
    summaryNote: "846 total vehicles; 91% approval rate with EV category leading demand.",
  },
  {
    id: "RPT-905",
    title: "November 2026 User & Owner Growth",
    category: "Users",
    period: "2026-11-01 to 2026-11-30",
    generatedBy: "Farhana Rahman",
    generatedAt: "2026-12-01",
    fileSize: "165 KB",
    rowsCount: 384,
    format: "CSV",
    status: "Archived",
    summaryNote: "256 new customers and 28 verified vehicle owners onboarded in November.",
  },
];

const STATUS_STYLE: Record<ReportStatus, string> = {
  Ready: "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-600/20",
  Generating: "bg-amber-500/10 text-amber-700 ring-1 ring-amber-600/20",
  Archived: "bg-slate-200/70 text-slate-700 ring-1 ring-slate-300",
};

const CATEGORY_STYLE: Record<ReportCategory, string> = {
  Revenue: "bg-blue-50 text-blue-700",
  Bookings: "bg-indigo-50 text-indigo-700",
  Fleet: "bg-cyan-50 text-cyan-700",
  Users: "bg-violet-50 text-violet-700",
  Payments: "bg-emerald-50 text-emerald-700",
};

export default function AdminReportsPage() {
  const [reports, setReports] = useState<ReportRecord[]>(INITIAL_REPORTS);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | ReportCategory>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selected, setSelected] = useState<ReportRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ReportRecord | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<ReportCategory>("Revenue");
  const [newFormat, setNewFormat] = useState<"CSV" | "PDF">("CSV");
  const [newStartDate, setNewStartDate] = useState("2026-12-01");
  const [newEndDate, setNewEndDate] = useState("2026-12-24");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDeleteTarget(null);
        setSelected(null);
        setCreateOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      const okCategory = categoryFilter === "ALL" || r.category === categoryFilter;
      const okStatus = statusFilter === "ALL" || r.status === statusFilter;
      const okQuery =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.title.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.generatedBy.toLowerCase().includes(q);
      return okCategory && okStatus && okQuery;
    });
  }, [reports, search, categoryFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = reports.length;
    const ready = reports.filter((r) => r.status === "Ready").length;
    const generating = reports.filter((r) => r.status === "Generating").length;
    const archived = reports.filter((r) => r.status === "Archived").length;
    return { total, ready, generating, archived };
  }, [reports]);

  const downloadReport = (report: ReportRecord) => {
    const headers = ["Report ID", "Title", "Category", "Period", "Generated By", "Summary"];
    const row = [
      report.id,
      `"${report.title}"`,
      report.category,
      `"${report.period}"`,
      `"${report.generatedBy}"`,
      `"${report.summaryNote.replace(/"/g, '""')}"`,
    ];
    const csv = [headers.join(","), row.join(",")].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${report.id.toLowerCase()}-${report.category.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerateReport = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;

    const nextId = `RPT-${900 + reports.length + 1}`;
    const created: ReportRecord = {
      id: nextId,
      title: trimmed,
      category: newCategory,
      period: `${newStartDate} to ${newEndDate}`,
      generatedBy: "System Admin",
      generatedAt: "2026-12-24",
      fileSize: "240 KB",
      rowsCount: 312,
      format: newFormat,
      status: "Ready",
      summaryNote: `Generated ${newCategory.toLowerCase()} snapshot covering ${newStartDate} to ${newEndDate}.`,
    };

    setReports((prev) => [created, ...prev]);
    setNewTitle("");
    setCreateOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    setReports((prev) => prev.filter((r) => r.id !== targetId));
    if (selected?.id === targetId) {
      setSelected(null);
    }
    setDeleteTarget(null);
  };

  const summary = [
    {
      label: "Total Reports",
      value: String(stats.total),
      icon: FileBarChart2,
      bar: "from-blue-500 to-indigo-600",
      badge: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
    },
    {
      label: "Ready to Export",
      value: String(stats.ready),
      icon: CheckCircle2,
      bar: "from-emerald-400 to-emerald-600",
      badge: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
    },
    {
      label: "Generating",
      value: String(stats.generating),
      icon: Clock,
      bar: "from-amber-400 to-orange-500",
      badge: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
    },
    {
      label: "Archived",
      value: String(stats.archived),
      icon: Archive,
      bar: "from-slate-500 to-slate-700",
      badge: "bg-slate-100 text-slate-600 ring-1 ring-slate-200/70",
    },
  ];

  const tabs: StatusFilter[] = ["ALL", "Ready", "Generating", "Archived"];

  return (
    <div className="flex flex-col gap-3.5 min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              Reports
            </h1>
            <span className="hidden sm:inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 tabular-nums">
              {filteredReports.length} shown
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Generate, preview, download, and archive operational and financial reports.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-blue-700 transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Generate Report
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 shrink-0">
        {summary.map(({ label, value, icon: Icon, bar, badge }) => (
          <div
            key={label}
            className="relative overflow-hidden bg-white rounded-2xl border border-slate-200/90 px-4 py-3 shadow-2xs"
          >
            <span className={`absolute inset-x-0 top-0 h-0.5 bg-linear-to-r ${bar}`} />
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 truncate">
                  {label}
                </p>
                <p className="mt-1 text-lg font-bold tracking-tight text-slate-900 tabular-nums truncate">
                  {value}
                </p>
              </div>
              <span className={`p-2 rounded-xl shrink-0 ${badge}`}>
                <Icon className="w-4 h-4" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="bg-white p-2.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-56">
          <div className="relative flex-1 min-w-44 max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search report ID, title, author..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50/70 border border-slate-200/80 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as "ALL" | ReportCategory)
            }
            aria-label="Filter by category"
            className="px-3 py-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 text-xs font-medium text-slate-700 focus:bg-white focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            <option value="Revenue">Revenue</option>
            <option value="Bookings">Bookings</option>
            <option value="Payments">Payments</option>
            <option value="Fleet">Fleet</option>
            <option value="Users">Users</option>
          </select>
        </div>

        <div className="inline-flex flex-wrap items-center rounded-xl bg-slate-100 p-1 gap-0.5">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === tab
                  ? "bg-white text-slate-900 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab === "ALL" ? "All" : tab}
            </button>
          ))}
        </div>
      </div>

      {/* Reports Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="overflow-auto flex-1">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50/90 text-[11px] font-semibold uppercase tracking-wider text-slate-500 sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5">Report</th>
                <th className="px-4 py-2.5 hidden sm:table-cell">Category</th>
                <th className="px-4 py-2.5 hidden lg:table-cell">Period</th>
                <th className="px-4 py-2.5 hidden md:table-cell text-right">Rows / Size</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReports.map((r) => (
                <tr key={r.id} className="hover:bg-blue-50/35 transition-colors">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="p-2 rounded-xl bg-slate-100 text-slate-600 shrink-0">
                        <FileSpreadsheet className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">
                          {r.title}
                        </p>
                        <p className="text-[11px] text-slate-400 font-mono truncate">
                          {r.id} • {r.format} • {r.generatedAt}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 hidden sm:table-cell whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${CATEGORY_STYLE[r.category]}`}
                    >
                      {r.category}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 hidden lg:table-cell whitespace-nowrap text-slate-600 tabular-nums">
                    {r.period}
                  </td>
                  <td className="px-4 py-2.5 hidden md:table-cell text-right whitespace-nowrap text-slate-600 tabular-nums">
                    {r.rowsCount} rows • {r.fileSize}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${STATUS_STYLE[r.status]}`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelected(r)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-600 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        View
                      </button>

                      <button
                        type="button"
                        onClick={() => downloadReport(r)}
                        disabled={r.status === "Generating"}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-semibold hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        CSV
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(r)}
                        title="Delete report"
                        aria-label={`Delete ${r.id}`}
                        className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredReports.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    No reports match your search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Generate Report Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-2xs flex items-center justify-center p-4"
          onClick={() => setCreateOpen(false)}
        >
          <form
            onSubmit={handleGenerateReport}
            className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Generate New Report
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Create an exportable DriveShare snapshot.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Report Title
                </label>
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Weekly Fleet Revenue Summary"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as ReportCategory)
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="Revenue">Revenue</option>
                    <option value="Bookings">Bookings</option>
                    <option value="Payments">Payments</option>
                    <option value="Fleet">Fleet</option>
                    <option value="Users">Users</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Format
                  </label>
                  <select
                    value={newFormat}
                    onChange={(e) =>
                      setNewFormat(e.target.value as "CSV" | "PDF")
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="CSV">CSV</option>
                    <option value="PDF">PDF</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={newStartDate}
                    onChange={(e) => setNewStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={newEndDate}
                    onChange={(e) => setNewEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
              >
                Create Report
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Report Preview Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-2xs flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 w-full max-w-md p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <p className="text-[11px] font-mono text-slate-400">
                  {selected.id} • {selected.format}
                </p>
                <h2 className="text-sm font-bold text-slate-900">
                  {selected.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600">
              <p className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Period: <span className="font-medium text-slate-800">{selected.period}</span>
              </p>
              <p>
                <span className="font-semibold text-slate-800">Generated By:</span>{" "}
                {selected.generatedBy} ({selected.generatedAt})
              </p>
              <p>
                <span className="font-semibold text-slate-800">Dataset:</span>{" "}
                {selected.rowsCount} rows • {selected.fileSize}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 text-xs text-slate-700 leading-relaxed">
              {selected.summaryNote}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteTarget(selected)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadReport(selected)}
                  disabled={selected.status === "Generating"}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download CSV
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-60 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="relative overflow-hidden bg-white rounded-2xl border border-rose-200/80 w-full max-w-md shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="block h-1 w-full bg-linear-to-r from-rose-500 via-red-500 to-amber-500" />

            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200/80 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      Delete Report
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      This action cannot be undone.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  aria-label="Cancel delete"
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {deleteTarget.title}
                  </p>
                  <span className="text-[10px] font-mono font-semibold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200 shrink-0">
                    {deleteTarget.id}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  {deleteTarget.category} • {deleteTarget.period}
                </p>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Removing this report will permanently erase the generated file
                record from the{" "}
                <span className="font-semibold text-slate-800">DriveShare</span>{" "}
                admin archive.
              </p>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-xs font-semibold text-white shadow-xs hover:bg-rose-700 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
"use client";
import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, ChevronRight, Filter, Activity, Eye } from "lucide-react";
import { StatusPill, OutlinePill } from "@/components/UI";

export default function ScansPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const { data: scans = [], isLoading } = useQuery({
    queryKey: ["scans"],
    queryFn: async () => {
      const res = await fetch("/api/scans");
      if (!res.ok) throw new Error("Failed to fetch scans");
      return res.json();
    },
  });

  const filtered = scans.filter((s) => {
    const matchSearch =
      !search ||
      (s.patient_name &&
        s.patient_name.toLowerCase().includes(search.toLowerCase())) ||
      (s.patient_code &&
        s.patient_code.toLowerCase().includes(search.toLowerCase())) ||
      (s.scan_type && s.scan_type.toLowerCase().includes(search.toLowerCase()));
    const matchStatus = statusFilter === "All" || s.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const statuses = ["All", "Completed", "Processing", "Pending"];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <header className="flex items-end justify-between border-b border-[#E5E7EB] pb-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
            Patient Scans
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Browse and review all mammography scans.
          </p>
        </div>
        <a
          href="/analyze"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Activity size={16} />
          New AI Analysis
        </a>
      </header>

      {/* Filters */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={16}
          />
          <input
            type="text"
            placeholder="Search by patient name, ID, or scan type..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 w-full"
          />
        </div>
        <div className="flex gap-2">
          {statuses.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                statusFilter === s
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-600 border-[#E5E7EB] hover:bg-gray-50"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Scans", value: scans.length },
          {
            label: "Completed",
            value: scans.filter((s) => s.status === "Completed").length,
          },
          {
            label: "Processing",
            value: scans.filter((s) => s.status === "Processing").length,
          },
          {
            label: "Avg Confidence",
            value:
              scans.length > 0
                ? Math.round(
                    (scans.reduce(
                      (acc, s) => acc + (s.ai_confidence_score || 0),
                      0,
                    ) /
                      scans.length) *
                      100,
                  ) + "%"
                : "—",
          },
        ].map((s) => (
          <div
            key={s.label}
            className="bg-white border border-[#E5E7EB] rounded-xl p-5"
          >
            <p className="text-xs text-gray-500 mb-1">{s.label}</p>
            <p className="text-3xl font-semibold text-gray-900">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-gray-500 text-sm">
            Loading scans...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Activity size={32} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No scans found.</p>
            <a
              href="/analyze"
              className="mt-3 inline-block text-blue-600 text-sm hover:underline"
            >
              Run your first AI analysis
            </a>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-[#E5E7EB]">
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Modality
                </th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  AI Score
                </th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Summary
                </th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {filtered.map((scan) => (
                <tr
                  key={scan.id}
                  className="hover:bg-gray-50 transition-colors cursor-pointer group"
                  onClick={() => (window.location.href = `/scans/${scan.id}`)}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center text-xs font-semibold text-blue-600">
                        {scan.patient_name
                          ? scan.patient_name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .slice(0, 2)
                          : "?"}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {scan.patient_name || "Unknown"}
                        </p>
                        <p className="text-xs text-gray-500">
                          {scan.patient_code}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <OutlinePill>{scan.scan_type}</OutlinePill>
                  </td>
                  <td className="px-6 py-4">
                    {scan.ai_confidence_score != null ? (
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.round(scan.ai_confidence_score * 100)}%`,
                              background:
                                scan.ai_confidence_score > 0.75
                                  ? "#EF4444"
                                  : "#3B82F6",
                            }}
                          />
                        </div>
                        <span className="text-xs font-medium text-gray-900">
                          {Math.round(scan.ai_confidence_score * 100)}%
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <StatusPill status={scan.status} />
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {scan.processed_at
                      ? new Date(scan.processed_at).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="px-6 py-4 max-w-[200px]">
                    <p className="text-xs text-gray-500 truncate">
                      {scan.findings_summary || "—"}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center gap-1 justify-end">
                      <Eye
                        size={14}
                        className="text-gray-300 group-hover:text-blue-500 transition-colors"
                      />
                      <ChevronRight
                        size={16}
                        className="text-gray-300 group-hover:text-gray-600 transition-colors"
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

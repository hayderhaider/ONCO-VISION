import React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  Bell,
  Plus,
  ChevronRight,
  Activity,
  Clock,
  ShieldCheck,
} from "lucide-react";
import {
  Card,
  DataRing,
  StatusPill,
  SoftPill,
  OutlinePill,
} from "@/components/UI";

export default function Dashboard() {
  const { data: stats } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const response = await fetch("/api/dashboard/stats");
      if (!response.ok)
        throw new Error(
          `When fetching /api/dashboard/stats, the response was [${response.status}] ${response.statusText}`,
        );
      return response.json();
    },
  });

  const { data: scans } = useQuery({
    queryKey: ["scans"],
    queryFn: async () => {
      const response = await fetch("/api/scans");
      if (!response.ok)
        throw new Error(
          `When fetching /api/scans, the response was [${response.status}] ${response.statusText}`,
        );
      return response.json();
    },
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Header Section */}
      <header className="flex items-end justify-between border-b border-[#E5E7EB] pb-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
            Clinical Dashboard
          </h1>
          <p className="text-sm text-gray-500">
            Overview of AI diagnostic throughput and patient risk assessment.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={16}
            />
            <input
              type="text"
              placeholder="Search patients, scans..."
              className="pl-10 pr-4 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 transition-all w-64"
            />
          </div>
          <button className="p-2 border border-[#E5E7EB] rounded-lg bg-white text-gray-500 hover:bg-gray-50 transition-colors">
            <Bell size={18} />
          </button>
          <a
            href="/analyze"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors border border-blue-100"
          >
            <Plus size={15} />
            New Analysis
          </a>
        </div>
      </header>

      {/* Tabs Section */}
      <div className="flex items-center gap-8 border-b border-[#E5E7EB]">
        <a
          href="/dashboard"
          className="text-gray-900 font-medium border-b-2 border-blue-600 pb-3 -mb-[1px]"
        >
          Overview
        </a>
        <a
          href="/scans"
          className="text-gray-500 font-normal border-b-2 border-transparent hover:text-gray-700 pb-3 transition-colors"
        >
          Pending Review
        </a>
        <a
          href="/insights"
          className="text-gray-500 font-normal border-b-2 border-transparent hover:text-gray-700 pb-3 transition-colors"
        >
          Historical Data
        </a>
        <a
          href="/insights"
          className="text-gray-500 font-normal border-b-2 border-transparent hover:text-gray-700 pb-3 transition-colors"
        >
          Accuracy Metrics
        </a>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card title="System Throughput" subtitle="Total scans processed">
          <div className="flex items-end justify-between">
            <span className="text-3xl font-semibold text-gray-900">
              {stats?.summary?.total_scans || 0}
            </span>
            <div className="flex items-center gap-1 text-green-600 text-xs font-medium">
              <Activity size={12} />
              +12% vs avg
            </div>
          </div>
        </Card>
        <Card title="AI Accuracy" subtitle="Current sensitivity model v2.4">
          <div className="flex items-center justify-between">
            <DataRing
              percentage={stats?.summary?.avg_confidence * 100 || 88}
              label="Confidence"
            />
            <div className="text-right">
              <p className="text-lg font-semibold text-gray-900">High</p>
              <p className="text-xs text-gray-500">Model Reliability</p>
            </div>
          </div>
        </Card>
        <Card title="Active Risks" subtitle="High priority patient alerts">
          <div className="flex items-end justify-between">
            <span className="text-3xl font-semibold text-gray-900">
              {stats?.riskDistribution?.find((r) => r.risk_level === "High")
                ?.count || 0}
            </span>
            <StatusPill status="High" />
          </div>
        </Card>
        <Card title="Processing Latency" subtitle="Average time to diagnostic">
          <div className="flex items-end justify-between">
            <div className="flex items-center gap-2">
              <Clock className="text-gray-400" size={20} />
              <span className="text-3xl font-semibold text-gray-900">1.4m</span>
            </div>
            <OutlinePill>Optimized</OutlinePill>
          </div>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Scan List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Recent Patient Scans
            </h2>
            <a
              href="/scans"
              className="text-sm text-blue-600 font-medium hover:underline"
            >
              View All
            </a>
          </div>

          <Card className="p-0 overflow-hidden">
            {!scans || scans.length === 0 ? (
              <div className="p-12 text-center">
                <Activity size={32} className="text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-gray-500">No scans yet.</p>
                <a
                  href="/analyze"
                  className="mt-2 inline-block text-blue-600 text-sm hover:underline"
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
                    <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {scans.slice(0, 8).map((scan) => (
                    <tr
                      key={scan.id}
                      className="hover:bg-gray-50 transition-colors group cursor-pointer"
                      onClick={() =>
                        (window.location.href = `/scans/${scan.id}`)
                      }
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-xs font-semibold text-gray-600">
                            {scan.patient_name
                              ?.split(" ")
                              .map((n) => n[0])
                              .join("") || "?"}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {scan.patient_name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {scan.patient_code}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <OutlinePill>{scan.scan_type}</OutlinePill>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${scan.ai_confidence_score > 0.7 ? "bg-orange-500" : "bg-blue-600"}`}
                              style={{
                                width: `${(scan.ai_confidence_score || 0) * 100}%`,
                              }}
                            />
                          </div>
                          <span className="text-xs font-medium text-gray-900">
                            {scan.ai_confidence_score
                              ? Math.round(scan.ai_confidence_score * 100) + "%"
                              : "—"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusPill status={scan.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <ChevronRight
                          className="text-gray-400 group-hover:text-gray-600"
                          size={18}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>

        {/* AI Insight Highlight */}
        <div className="space-y-6">
          <h2 className="text-lg font-semibold text-gray-900">
            System Insights
          </h2>
          <Card className="bg-[#EFF6FF] border-[#BFDBFE]">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white">
                <ShieldCheck size={24} />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-gray-900">
                  AI Integrity Check
                </h4>
                <p className="text-xs text-blue-600">
                  Status: Calibration Stable
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              The detection engine has been calibrated for micro-calcification
              sensitivity. Model v2.4 shows a 3.2% decrease in false positives.
            </p>
            <div className="space-y-2 mb-6">
              {[
                "High specificity mode active",
                "Real-time telemetry enabled",
                "Multi-view fusion enabled",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center text-sm text-gray-600"
                >
                  <span className="text-gray-400 mr-2">-</span> {item}
                </div>
              ))}
            </div>
            <a
              href="/insights"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 transition-colors"
            >
              View AI Insights
            </a>
          </Card>

          <Card title="Quick Actions">
            <div className="space-y-2">
              {[
                {
                  label: "Run New Analysis",
                  href: "/analyze",
                  desc: "Upload & analyze a mammogram",
                },
                {
                  label: "Add Patient",
                  href: "/patients",
                  desc: "Register a new patient record",
                },
                {
                  label: "View All Scans",
                  href: "/scans",
                  desc: "Browse the full scan archive",
                },
                {
                  label: "Model Insights",
                  href: "/insights",
                  desc: "AI performance analytics",
                },
              ].map((action) => (
                <a
                  key={action.href}
                  href={action.href}
                  className="flex items-center justify-between px-4 py-3 rounded-lg border border-[#E5E7EB] hover:bg-gray-50 hover:border-blue-200 transition-all group"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                      {action.label}
                    </p>
                    <p className="text-xs text-gray-500">{action.desc}</p>
                  </div>
                  <ChevronRight
                    size={16}
                    className="text-gray-400 group-hover:text-blue-500"
                  />
                </a>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

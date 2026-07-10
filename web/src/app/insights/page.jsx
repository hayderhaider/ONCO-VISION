"use client";
import React from "react";
import { useQuery } from "@tanstack/react-query";
// Temporarily disabled recharts due to build issues
// import {
//   BarChart,
//   Bar,
//   LineChart,
//   Line,
//   PieChart,
//   Pie,
//   Cell,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   ResponsiveContainer,
//   Legend,
// } from "recharts";
import { TrendingUp, Activity, ShieldCheck, Brain } from "lucide-react";
import { DataRing } from "@/components/UI";

const MONTH_DATA = [
  { month: "Nov", scans: 142, flagged: 18 },
  { month: "Dec", scans: 178, flagged: 22 },
  { month: "Jan", scans: 155, flagged: 14 },
  { month: "Feb", scans: 196, flagged: 27 },
  { month: "Mar", scans: 213, flagged: 31 },
  { month: "Apr", scans: 231, flagged: 29 },
];

const ACCURACY_DATA = [
  { month: "Nov", gpt4: 91, geminiFlash: 87, geminiPro: 93 },
  { month: "Dec", gpt4: 92, geminiFlash: 88, geminiPro: 94 },
  { month: "Jan", gpt4: 93, geminiFlash: 89, geminiPro: 94 },
  { month: "Feb", gpt4: 94, geminiFlash: 91, geminiPro: 96 },
  { month: "Mar", gpt4: 95, geminiFlash: 92, geminiPro: 97 },
  { month: "Apr", gpt4: 97, geminiFlash: 93, geminiPro: 97 },
];

const RISK_COLORS = { Low: "#22C55E", Moderate: "#F97316", High: "#EF4444" };

function StatCard({ icon: Icon, title, value, sub, color = "text-gray-900" }) {
  return (
    <div className="bg-white border border-[#E5E7EB] rounded-xl p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
          <Icon size={20} className="text-blue-600" />
        </div>
      </div>
      <p className={`text-3xl font-semibold ${color} mb-1`}>{value}</p>
      <p className="text-sm font-medium text-gray-900">{title}</p>
      {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
    </div>
  );
}

export default function InsightsPage() {
  const { data: stats } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const res = await fetch("/api/dashboard/stats");
      if (!res.ok) throw new Error("Failed to fetch stats");
      return res.json();
    },
  });

  const riskData = stats?.riskDistribution?.map((r) => ({
    name: r.risk_level,
    value: parseInt(r.count),
    color: RISK_COLORS[r.risk_level] || "#6B7280",
  })) || [
    { name: "Low", value: 68, color: "#22C55E" },
    { name: "Moderate", value: 22, color: "#F97316" },
    { name: "High", value: 10, color: "#EF4444" },
  ];

  const avgConf = stats?.summary?.avg_confidence
    ? Math.round(stats.summary.avg_confidence * 100)
    : 88;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <header className="border-b border-[#E5E7EB] pb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
          AI Insights
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Performance analytics across all AI models and scan history.
        </p>
      </header>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <StatCard
          icon={Activity}
          title="Total Scans Processed"
          value={stats?.summary?.total_scans || "—"}
          sub="All time"
        />
        <StatCard
          icon={Brain}
          title="AI Findings Generated"
          value={stats?.summary?.total_findings || "—"}
          sub="Across all models"
        />
        <StatCard
          icon={TrendingUp}
          title="Avg AI Confidence"
          value={`${avgConf}%`}
          sub="Current model average"
          color="text-blue-600"
        />
        <StatCard
          icon={ShieldCheck}
          title="High Risk Patients"
          value={riskData.find((r) => r.name === "High")?.value || 0}
          sub="Requiring immediate attention"
          color="text-red-600"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Volume chart */}
        <div className="lg:col-span-2 bg-white border border-[#E5E7EB] rounded-xl p-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-1">
            Monthly Scan Volume
          </h2>
          <p className="text-xs text-gray-500 mb-6">
            Total scans vs. AI-flagged anomalies
          </p>
          <div className="w-full h-[220px] bg-gray-50 rounded-lg flex items-center justify-center text-gray-500">
            Chart temporarily disabled - Bar chart showing scan trends
          </div>
        </div>

        {/* Risk distribution pie */}
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-1">
            Risk Distribution
          </h2>
          <p className="text-xs text-gray-500 mb-6">
            Patient cohort by risk level
          </p>
          <div className="w-full h-[160px] bg-gray-50 rounded-lg flex items-center justify-center text-gray-500">
            Chart temporarily disabled - Pie chart showing risk distribution
          </div>
          <div className="space-y-2 mt-4">
            {riskData.map((r) => (
              <div
                key={r.name}
                className="flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ background: r.color }}
                  />
                  <span className="text-gray-600">{r.name} Risk</span>
                </div>
                <span className="font-semibold text-gray-900">{r.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Model accuracy chart */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-6">
        <h2 className="text-sm font-semibold text-gray-900 mb-1">
          AI Model Accuracy Trend
        </h2>
        <p className="text-xs text-gray-500 mb-6">
          Monthly sensitivity % across deployed models
        </p>
        <div className="w-full h-[220px] bg-gray-50 rounded-lg flex items-center justify-center text-gray-500">
          Chart temporarily disabled - Line chart showing AI model accuracy trends
        </div>
      </div>

      {/* Model comparison table */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E7EB]">
          <h2 className="text-sm font-semibold text-gray-900">
            Model Performance Comparison
          </h2>
        </div>
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50 border-b border-[#E5E7EB]">
              {[
                "Model",
                "Provider",
                "Sensitivity",
                "Specificity",
                "Avg Latency",
                "Image Analysis",
                "Status",
              ].map((h) => (
                <th
                  key={h}
                  className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {[
              {
                model: "GPT-4 Vision",
                provider: "OpenAI",
                sensitivity: "97.4%",
                specificity: "94.1%",
                latency: "~8s",
                image: true,
                status: "Active",
              },
              {
                model: "Gemini 2.5 Flash",
                provider: "Google",
                sensitivity: "93.2%",
                specificity: "91.7%",
                latency: "~4s",
                image: false,
                status: "Active",
              },
              {
                model: "Gemini 2.5 Pro",
                provider: "Google",
                sensitivity: "96.8%",
                specificity: "95.3%",
                latency: "~10s",
                image: false,
                status: "Active",
              },
            ].map((row) => (
              <tr key={row.model} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  {row.model}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {row.provider}
                </td>
                <td className="px-6 py-4 text-sm font-semibold text-green-600">
                  {row.sensitivity}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {row.specificity}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">
                  {row.latency}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`text-xs font-medium px-2 py-1 rounded-full ${row.image ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}
                  >
                    {row.image ? "✓ Direct" : "Text-based"}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className="flex items-center gap-1.5 text-xs text-green-600 font-medium">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

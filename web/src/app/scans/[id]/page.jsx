import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Maximize2,
  Share2,
  Download,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Layers,
  Clock,
  Activity,
} from "lucide-react";
import {
  Card,
  StatusPill,
  SoftPill,
  OutlinePill,
  DataRing,
} from "@/components/UI";

export default function ScanReview({ params }) {
  const { id } = params;
  const [activeLayer, setActiveLayer] = useState("raw");

  const { data: scan, isLoading } = useQuery({
    queryKey: ["scan", id],
    queryFn: async () => {
      const response = await fetch(`/api/scans?id=${id}`);
      if (!response.ok)
        throw new Error(
          `When fetching /api/scans, the response was [${response.status}] ${response.statusText}`,
        );
      const data = await response.json();
      return data[0] || {};
    },
  });

  if (isLoading)
    return (
      <div className="p-8 text-gray-500 font-inter">
        Loading diagnostic data...
      </div>
    );

  return (
    <div className="flex flex-col h-screen overflow-hidden font-inter">
      {/* Top Review Bar */}
      <header className="h-16 border-b border-[#E5E7EB] bg-white flex items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <a
            href="/scans"
            className="p-2 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <ArrowLeft size={18} className="text-gray-500" />
          </a>
          <div className="h-8 w-[1px] bg-gray-200" />
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              {scan?.patient_name || "Scan Analysis"}
            </h2>
            <p className="text-xs text-gray-500">
              ID: {scan?.patient_code || "N/A"} • {scan?.scan_type}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <OutlinePill icon={Clock}>Analyzed 2m ago</OutlinePill>
          <div className="h-8 w-[1px] bg-gray-200" />
          <button className="p-2 text-gray-500 hover:text-gray-900 transition-colors">
            <Share2 size={18} />
          </button>
          <button className="p-2 text-gray-500 hover:text-gray-900 transition-colors">
            <Download size={18} />
          </button>
          <SoftPill icon={CheckCircle2}>Confirm Finding</SoftPill>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Tool Panel */}
        <div className="w-64 border-r border-[#E5E7EB] bg-white p-6 space-y-8 overflow-auto">
          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Analysis Layers
            </h3>
            <div className="space-y-1">
              {[
                { id: "raw", label: "Raw DICOM", icon: Layers },
                { id: "heatmap", label: "AI Heatmap", icon: Zap },
                { id: "calc", label: "Calcifications", icon: Activity },
              ].map((layer) => (
                <button
                  key={layer.id}
                  onClick={() => setActiveLayer(layer.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all ${
                    activeLayer === layer.id
                      ? "bg-blue-50 text-blue-600 font-medium border border-blue-100"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <layer.icon size={16} />
                  {layer.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              AI Confidence
            </h3>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-[#E5E7EB]">
              <DataRing
                percentage={(scan?.ai_confidence_score || 0.82) * 100}
                label=""
              />
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">
                  Categorized
                </p>
                <p className="text-xs text-orange-600 font-medium">BI-RADS 4</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Primary Findings
            </h3>
            <div className="space-y-3">
              <div className="p-3 border border-[#E5E7EB] rounded-lg bg-white space-y-2">
                <div className="flex items-center gap-2 text-orange-600">
                  <AlertTriangle size={14} />
                  <span className="text-xs font-semibold">Mass Detected</span>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Irregular morphology in the upper outer quadrant with
                  spiculated margins.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Viewer */}
        <div className="flex-1 bg-[#111827] flex flex-col relative">
          <div className="absolute top-4 left-4 z-10 flex gap-2">
            <div className="bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full text-white text-[10px] font-medium border border-white/10 uppercase tracking-widest">
              Modality: Digital Mammography
            </div>
            <div className="bg-blue-600/50 backdrop-blur-md px-3 py-1.5 rounded-full text-white text-[10px] font-medium border border-blue-400/20 uppercase tracking-widest">
              AI Powered Overlay
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center p-8 overflow-hidden">
            <div className="relative max-w-full max-h-full aspect-[3/4] shadow-2xl">
              <img
                src="https://raw.createusercontent.com/040620e3-f898-4c88-a3a0-004521b2751c/"
                alt="Mammography Scan"
                className={`w-full h-full object-contain transition-all duration-500 ${
                  activeLayer === "heatmap"
                    ? "brightness-125 contrast-125"
                    : "grayscale"
                }`}
              />
              {/* Mock Heatmap Overlay */}
              {activeLayer === "heatmap" && (
                <div className="absolute inset-0 bg-blue-500/20 mix-blend-overlay heatmap-pulse" />
              )}
              {activeLayer === "calc" && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-16 h-16 border-2 border-dashed border-orange-500 rounded-full ping-animation opacity-75" />
                  <div className="w-4 h-4 bg-orange-500 rounded-full shadow-[0_0_15px_rgba(234,88,12,0.8)]" />
                </div>
              )}
            </div>
          </div>

          <div className="h-12 bg-black/40 border-t border-white/10 flex items-center justify-center gap-6 px-6">
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-gray-400 uppercase">
                Windowing
              </span>
              <div className="w-32 h-1 bg-gray-700 rounded-full overflow-hidden">
                <div className="w-1/2 h-full bg-blue-500" />
              </div>
            </div>
            <div className="flex items-center gap-4 text-white/50">
              <Maximize2
                size={14}
                className="cursor-pointer hover:text-white"
              />
              <Layers size={14} className="cursor-pointer hover:text-white" />
            </div>
          </div>
        </div>

        {/* Right: Meta Panel */}
        <div className="w-80 border-l border-[#E5E7EB] bg-[#F9FAFB] p-6 space-y-8 overflow-auto">
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-900">
              Diagnostic Summary
            </h3>
            <Card className="p-4 space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase">
                  AI Opinion
                </label>
                <p className="text-sm text-gray-600 leading-relaxed italic">
                  "Significant correlation with historical malignant patterns.
                  Recommendation: Immediate ultrasound follow-up."
                </p>
              </div>
              <div className="pt-4 border-t border-[#E5E7EB] space-y-3">
                <h4 className="text-xs font-semibold text-gray-900">
                  Detected Features
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center text-xs text-gray-600">
                    <span className="text-gray-400 mr-2">-</span> Architectural
                    distortion
                  </div>
                  <div className="flex items-center text-xs text-gray-600">
                    <span className="text-gray-400 mr-2">-</span> Secondary
                    venous congestion
                  </div>
                  <div className="flex items-center text-xs text-gray-600">
                    <span className="text-gray-400 mr-2">-</span> Axillary
                    adenopathy
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-900">System Logs</h3>
            <div className="space-y-4 pl-4 border-l border-[#E5E7EB]">
              {[
                {
                  time: "14:02",
                  event: "AI Analysis Complete",
                  type: "success",
                },
                { time: "14:01", event: "Feature Extraction", type: "info" },
                {
                  time: "14:00",
                  event: "Dicom De-identification",
                  type: "info",
                },
              ].map((log, i) => (
                <div key={i} className="relative">
                  <div className="absolute -left-[21px] top-1 w-2 h-2 bg-white border border-[#E5E7EB] rounded-full" />
                  <p className="text-[10px] font-medium text-gray-400">
                    {log.time}
                  </p>
                  <p className="text-xs text-gray-600">{log.event}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes heatmapPulse {
          0% { opacity: 0.1; }
          50% { opacity: 0.4; }
          100% { opacity: 0.1; }
        }
        @keyframes ping {
          75%, 100% { transform: scale(2); opacity: 0; }
        }
        .heatmap-pulse {
          animation: heatmapPulse 2s ease-in-out infinite;
        }
        .ping-animation {
          animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
        }
      `}</style>
    </div>
  );
}

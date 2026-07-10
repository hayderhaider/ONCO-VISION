"use client";
import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  FileText,
  Users,
  Activity,
  Settings,
  FlaskConical,
  ChevronRight,
} from "lucide-react";

const menuItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/dashboard",
  },
  {
    id: "analyze",
    label: "AI Analysis",
    icon: FlaskConical,
    href: "/analyze",
    badge: "NEW",
  },
  { id: "scans", label: "Patient Scans", icon: FileText, href: "/scans" },
  { id: "patients", label: "Patients", icon: Users, href: "/patients" },
  { id: "insights", label: "AI Insights", icon: Activity, href: "/insights" },
  { id: "settings", label: "Settings", icon: Settings, href: "/settings" },
];

export default function Sidebar() {
  const [active, setActive] = useState("dashboard");

  useEffect(() => {
    const path = window.location.pathname;
    const match = menuItems.find((m) => path.startsWith(m.href));
    if (match) setActive(match.id);
  }, []);

  return (
    <div className="w-64 border-r border-[#E5E7EB] h-screen bg-white flex flex-col flex-shrink-0">
      <div className="p-6 border-b border-[#E5E7EB]">
        <a
          href="/"
          className="flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
            M
          </div>
          <span className="text-xl font-semibold tracking-tight text-gray-900">
            MammoAI
          </span>
        </a>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => (
          <a
            key={item.id}
            href={item.href}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-md transition-colors ${
              active === item.id
                ? "bg-blue-50 text-blue-600 font-medium"
                : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <item.icon size={18} />
            <span className="flex-1">{item.label}</span>
            {item.badge && (
              <span className="text-[9px] font-bold px-1.5 py-0.5 bg-blue-600 text-white rounded-full">
                {item.badge}
              </span>
            )}
          </a>
        ))}
      </nav>

      <div className="p-4 border-t border-[#E5E7EB]">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
            DR
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium text-gray-900 truncate">
              Dr. Aris Thorne
            </p>
            <p className="text-xs text-gray-500 truncate">Chief Radiologist</p>
          </div>
          <ChevronRight size={14} className="text-gray-400" />
        </div>
      </div>
    </div>
  );
}

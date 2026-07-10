import React from "react";

export function DataRing({ percentage, label, color = "#EA580C" }) {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-12 h-12">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="24"
            cy="24"
            r={radius}
            stroke="#F3F4F6"
            strokeWidth="3"
            fill="transparent"
          />
          <circle
            cx="24"
            cy="24"
            r={radius}
            stroke={color}
            strokeWidth="3"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[10px] font-semibold text-gray-900">
            {Math.round(percentage)}%
          </span>
        </div>
      </div>
      {label && (
        <span className="text-xs text-gray-500 font-medium">{label}</span>
      )}
    </div>
  );
}

export function StatusPill({ status, type = "status" }) {
  const colors = {
    High: "bg-red-500",
    Moderate: "bg-orange-500",
    Low: "bg-green-500",
    Completed: "bg-green-500",
    Processing: "bg-blue-500",
    Pending: "bg-gray-400",
  };

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-full px-3 py-1 text-xs text-gray-700 inline-flex items-center gap-1.5">
      <div
        className={`w-1.5 h-1.5 rounded-full ${colors[status] || "bg-gray-400"}`}
      />
      {status}
    </div>
  );
}

export function SoftPill({ children, icon: Icon }) {
  return (
    <button className="bg-blue-50 text-blue-600 rounded-full px-3 py-1.5 text-sm font-medium inline-flex items-center gap-1.5 hover:bg-blue-100 transition-colors">
      {Icon && <Icon size={14} />}
      {children}
    </button>
  );
}

export function OutlinePill({ children, icon: Icon }) {
  return (
    <div className="bg-white border border-[#E5E7EB] rounded-full px-3 py-1 text-xs text-gray-700 inline-flex items-center gap-1.5">
      {Icon && <Icon size={12} />}
      {children}
    </div>
  );
}

export function Card({ title, subtitle, children, className = "" }) {
  return (
    <div
      className={`bg-white rounded-xl border border-[#E5E7EB] p-6 ${className}`}
    >
      {(title || subtitle) && (
        <div className="mb-6 flex flex-col gap-1">
          {title && (
            <h3 className="text-base font-semibold text-gray-900">{title}</h3>
          )}
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  );
}

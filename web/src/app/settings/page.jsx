"use client";
import React, { useState } from "react";
import { User, Bell, Shield, Cpu, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import {
  getNotificationPermissionStatus,
  requestNotificationPermission,
  sendBrowserNotification,
} from "../utils/notifications";

function Section({ title, children }) {
  return (
    <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-[#E5E7EB] bg-gray-50">
        <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
      </div>
      <div className="p-6 space-y-5">{children}</div>
    </div>
  );
}

function Field({ label, sub, children }) {
  return (
    <div className="flex items-start justify-between gap-8">
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-900">{label}</p>
        {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
      </div>
      <div className="w-64 shrink-0">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        checked ? "bg-blue-600" : "bg-gray-200"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

export default function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [profile, setProfile] = useState({
    name: "Dr. Aris Thorne",
    role: "Chief Radiologist",
    email: "aris.thorne@mammoai.clinic",
    institution: "Meridian Medical Center",
  });
  const [aiSettings, setAiSettings] = useState({
    defaultModel: "gpt-vision",
    autoSave: true,
    confirmBeforeReport: true,
    showConfidenceScores: true,
  });
  const [notifications, setNotifications] = useState({
    highRiskAlerts: true,
    scanComplete: true,
    weeklyDigest: false,
    modelUpdates: true,
  });
  const [notificationPermission, setNotificationPermission] = useState("default");

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleRequestPermission = async () => {
    const result = await requestNotificationPermission();
    setNotificationPermission(result);
    if (result === 'granted') {
      toast.success('Browser notifications enabled.');
    } else if (result === 'denied') {
      toast.error('Browser notifications denied.');
    } else {
      toast('Browser notification permission is not supported.');
    }
  };

  const handleTestNotification = async () => {
    const granted = await sendBrowserNotification({
      title: 'MammoAI Alert',
      body: 'This is a test notification from the web app.',
    });
    if (granted) {
      toast.success('Notification delivered.');
    } else {
      toast('Unable to deliver browser notification.');
    }
  };

  const handleCheckPermission = async () => {
    const status = await getNotificationPermissionStatus();
    setNotificationPermission(status);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <header className="border-b border-[#E5E7EB] pb-6 flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
            Settings
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your profile, AI preferences, and notifications.
          </p>
        </div>
        <button
          onClick={handleSave}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
            saved
              ? "bg-green-600 text-white"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {saved ? (
            <>
              <CheckCircle size={16} /> Saved!
            </>
          ) : (
            "Save Changes"
          )}
        </button>
      </header>

      {/* Profile */}
      <Section title="Profile">
        <Field label="Full Name" sub="Your display name across the platform">
          <input
            type="text"
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </Field>
        <Field label="Clinical Role">
          <select
            value={profile.role}
            onChange={(e) => setProfile({ ...profile, role: e.target.value })}
            className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option>Chief Radiologist</option>
            <option>Radiologist</option>
            <option>Radiology Resident</option>
            <option>Breast Imaging Specialist</option>
            <option>Clinical Administrator</option>
          </select>
        </Field>
        <Field label="Email Address">
          <input
            type="email"
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </Field>
        <Field label="Institution">
          <input
            type="text"
            value={profile.institution}
            onChange={(e) =>
              setProfile({ ...profile, institution: e.target.value })
            }
            className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </Field>
      </Section>

      {/* AI Model */}
      <Section title="AI Model Preferences">
        <Field
          label="Default Analysis Model"
          sub="Pre-selected model when opening the AI Analysis page"
        >
          <select
            value={aiSettings.defaultModel}
            onChange={(e) =>
              setAiSettings({ ...aiSettings, defaultModel: e.target.value })
            }
            className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="gpt-vision">GPT-4 Vision (Recommended)</option>
            <option value="gemini-flash">Gemini 2.5 Flash (Fast)</option>
            <option value="gemini-pro">Gemini 2.5 Pro (Structured)</option>
          </select>
        </Field>
        <Field
          label="Auto-save Analysis Results"
          sub="Automatically save AI findings to the patient record"
        >
          <Toggle
            checked={aiSettings.autoSave}
            onChange={(v) => setAiSettings({ ...aiSettings, autoSave: v })}
          />
        </Field>
        <Field
          label="Confirm Before Finalizing Report"
          sub="Show a review step before locking the finding"
        >
          <Toggle
            checked={aiSettings.confirmBeforeReport}
            onChange={(v) =>
              setAiSettings({ ...aiSettings, confirmBeforeReport: v })
            }
          />
        </Field>
        <Field
          label="Show AI Confidence Scores"
          sub="Display per-finding confidence percentages in the UI"
        >
          <Toggle
            checked={aiSettings.showConfidenceScores}
            onChange={(v) =>
              setAiSettings({ ...aiSettings, showConfidenceScores: v })
            }
          />
        </Field>
      </Section>

      {/* Notifications */}
      <Section title="Notifications">
        <Field label="Browser Notification Permission">
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-700">{notificationPermission}</span>
            <button
              onClick={handleRequestPermission}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Enable
            </button>
            <button
              onClick={handleCheckPermission}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
            >
              Check
            </button>
          </div>
        </Field>
        <Field label="Send Test Notification">
          <button
            onClick={handleTestNotification}
            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
          >
            Send Test
          </button>
        </Field>
        <Field
          label="High Risk Alerts"
          sub="Get notified immediately when a High risk patient is flagged"
        >
          <Toggle
            checked={notifications.highRiskAlerts}
            onChange={(v) =>
              setNotifications({ ...notifications, highRiskAlerts: v })
            }
          />
        </Field>
        <Field
          label="Scan Complete Notifications"
          sub="Alert when an AI analysis finishes processing"
        >
          <Toggle
            checked={notifications.scanComplete}
            onChange={(v) =>
              setNotifications({ ...notifications, scanComplete: v })
            }
          />
        </Field>
        <Field
          label="Weekly Digest"
          sub="Summary email of all scans and findings each Monday"
        >
          <Toggle
            checked={notifications.weeklyDigest}
            onChange={(v) =>
              setNotifications({ ...notifications, weeklyDigest: v })
            }
          />
        </Field>
        <Field
          label="Model Update Alerts"
          sub="Get notified when AI models are updated or recalibrated"
        >
          <Toggle
            checked={notifications.modelUpdates}
            onChange={(v) =>
              setNotifications({ ...notifications, modelUpdates: v })
            }
          />
        </Field>
      </Section>

      {/* Compliance */}
      <Section title="Compliance & Security">
        <div className="grid grid-cols-2 gap-4">
          {[
            {
              icon: Shield,
              label: "HIPAA Compliant",
              desc: "All data is encrypted at rest and in transit",
              status: "Enabled",
            },
            {
              icon: Cpu,
              label: "FDA 510(k)",
              desc: "System cleared for clinical AI-CAD use",
              status: "Cleared",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="p-4 border border-[#E5E7EB] rounded-xl bg-gray-50"
            >
              <div className="flex items-center gap-2 mb-2">
                <item.icon size={16} className="text-blue-600" />
                <p className="text-sm font-medium text-gray-900">
                  {item.label}
                </p>
              </div>
              <p className="text-xs text-gray-500 mb-3">{item.desc}</p>
              <span className="text-xs font-semibold text-green-600 flex items-center gap-1">
                <CheckCircle size={12} /> {item.status}
              </span>
            </div>
          ))}
        </div>
        <div className="pt-2">
          <p className="text-xs text-gray-400">
            - All AI outputs are advisory only and require radiologist
            confirmation before clinical use.
            <br />- Patient data never leaves your jurisdiction. SOC 2 Type II
            certified infrastructure.
          </p>
        </div>
      </Section>
    </div>
  );
}

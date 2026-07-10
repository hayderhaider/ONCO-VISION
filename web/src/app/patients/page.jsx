"use client";
import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Search,
  Plus,
  UserRound,
  ChevronRight,
  X,
  AlertCircle,
  Trash2,
  Calendar,
  FileText,
} from "lucide-react";
import { StatusPill, OutlinePill } from "@/components/UI";

const RISK_OPTIONS = ["Low", "Moderate", "High"];

function AddPatientModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    name: "",
    patient_id: "",
    age: "",
    risk_level: "Low",
  });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.patient_id) {
      setError("Name and Patient ID are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          age: form.age ? parseInt(form.age) : null,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create patient");
      }
      const patient = await res.json();
      onSave(patient);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 border border-[#E5E7EB]">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            Add New Patient
          </h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg text-gray-500"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Jane Doe"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Patient ID *
            </label>
            <input
              type="text"
              placeholder="e.g. PT-2026-001"
              value={form.patient_id}
              onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
              className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Age
              </label>
              <input
                type="number"
                placeholder="e.g. 52"
                min="18"
                max="120"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Risk Level
              </label>
              <select
                value={form.risk_level}
                onChange={(e) =>
                  setForm({ ...form, risk_level: e.target.value })
                }
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
              >
                {RISK_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-[#E5E7EB] rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-60"
            >
              {saving ? "Saving..." : "Add Patient"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function PatientsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const {
    data: patients = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["patients"],
    queryFn: async () => {
      const res = await fetch("/api/patients");
      if (!res.ok) throw new Error("Failed to fetch patients");
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await fetch(`/api/patients?id=${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["patients"]);
      setDeleteId(null);
    },
  });

  const filtered = patients.filter((p) => {
    const matchSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.patient_id.toLowerCase().includes(search.toLowerCase());
    const matchRisk = riskFilter === "All" || p.risk_level === riskFilter;
    return matchSearch && matchRisk;
  });

  const handleSavePatient = () => {
    queryClient.invalidateQueries(["patients"]);
    setShowModal(false);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {showModal && (
        <AddPatientModal
          onClose={() => setShowModal(false)}
          onSave={handleSavePatient}
        />
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 border border-[#E5E7EB]">
            <h3 className="text-base font-semibold text-gray-900 mb-2">
              Remove Patient?
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              This will permanently delete the patient record and all associated
              scans.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 py-2.5 border border-[#E5E7EB] rounded-lg text-sm text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteMutation.mutate(deleteId)}
                disabled={deleteMutation.isPending}
                className="flex-1 py-2.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-60"
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex items-end justify-between border-b border-[#E5E7EB] pb-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900">
            Patients
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage patient records and exam history.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <Plus size={16} />
          Add Patient
        </button>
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
            placeholder="Search by name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 w-full"
          />
        </div>
        <div className="flex gap-2">
          {["All", "Low", "Moderate", "High"].map((r) => (
            <button
              key={r}
              onClick={() => setRiskFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                riskFilter === r
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-600 border-[#E5E7EB] hover:bg-gray-50"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: "Total Patients",
            value: patients.length,
            color: "text-gray-900",
          },
          {
            label: "High Risk",
            value: patients.filter((p) => p.risk_level === "High").length,
            color: "text-red-600",
          },
          {
            label: "Moderate Risk",
            value: patients.filter((p) => p.risk_level === "Moderate").length,
            color: "text-orange-600",
          },
          {
            label: "Low Risk",
            value: patients.filter((p) => p.risk_level === "Low").length,
            color: "text-green-600",
          },
        ].map((s) => (
          <div
            key={s.label}
            className="bg-white border border-[#E5E7EB] rounded-xl p-5"
          >
            <p className="text-xs text-gray-500 mb-1">{s.label}</p>
            <p className={`text-3xl font-semibold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-gray-500 text-sm">
            Loading patients...
          </div>
        ) : error ? (
          <div className="p-12 text-center text-red-500 text-sm">
            Error loading patients.
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <UserRound size={32} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No patients found.</p>
            <button
              onClick={() => setShowModal(true)}
              className="mt-3 text-blue-600 text-sm hover:underline"
            >
              Add your first patient
            </button>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-[#E5E7EB]">
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Patient ID
                </th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Age
                </th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Risk Level
                </th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Exam
                </th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Scans
                </th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {filtered.map((patient) => (
                <tr
                  key={patient.id}
                  className="hover:bg-gray-50 transition-colors group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-blue-50 rounded-full flex items-center justify-center text-xs font-semibold text-blue-600">
                        {patient.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)}
                      </div>
                      <p className="text-sm font-medium text-gray-900">
                        {patient.name}
                      </p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <OutlinePill>{patient.patient_id}</OutlinePill>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {patient.age || "—"}
                  </td>
                  <td className="px-6 py-4">
                    <StatusPill status={patient.risk_level} />
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    <span className="flex items-center gap-1.5">
                      <Calendar size={13} className="text-gray-400" />
                      {patient.last_exam_date
                        ? new Date(patient.last_exam_date).toLocaleDateString()
                        : "Never"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    <span className="flex items-center gap-1.5">
                      <FileText size={13} className="text-gray-400" />
                      {patient.scan_count || 0}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 justify-end">
                      <a
                        href={`/scans?patientId=${patient.id}`}
                        className="p-1.5 text-gray-400 hover:text-blue-600 transition-colors"
                        title="View scans"
                      >
                        <ChevronRight size={16} />
                      </a>
                      <button
                        onClick={() => setDeleteId(patient.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
                        title="Delete patient"
                      >
                        <Trash2 size={15} />
                      </button>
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

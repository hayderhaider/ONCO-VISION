"use client";
import React, { useState, useRef } from "react";

const BACKEND_URL = import.meta.env.VITE_ONCO_BACKEND_URL || "/api/onco/process";

export default function AnalyzePage() {
  const [file, setFile] = useState(null);
  const [previewSrc, setPreviewSrc] = useState(null);
  const [patientId, setPatientId] = useState("");
  const [model, setModel] = useState("onco-vision-v2-balanced-300");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);

  const handleFileSelect = (event) => {
    const selectedFile = event.target.files?.[0] ?? null;
    setError(null);
    setResult(null);
    setFile(selectedFile);

    if (!selectedFile) {
      setPreviewSrc(null);
      return;
    }

    if (selectedFile.name.toLowerCase().endsWith(".dcm")) {
      setPreviewSrc(null);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => setPreviewSrc(e.target.result);
    reader.readAsDataURL(selectedFile);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setResult(null);

    if (!file) {
      setError("Please select a file to upload.");
      return;
    }
    if (!patientId) {
      setError("Please enter a patient id.");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file, file.name);
      formData.append("model", model);

      const url = `${BACKEND_URL}?patient_id=${encodeURIComponent(patientId)}`;
      const response = await fetch(url, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`Server error ${response.status}: ${text}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      console.error(err);
      setError(err.message || "Upload failed.");
    } finally {
      setLoading(false);
    }
  };

  const formatDetectionLabel = (label) => {
    if (label === 1 || label === "1") return "Malignant";
    if (label === 0 || label === "0") return "Benign";
    return String(label || "Unknown");
  };

  const formatCoordinates = (polygon) => {
    if (!Array.isArray(polygon) || polygon.length === 0) return "Coordinates unavailable";

    const points = polygon
      .map((point) => {
        if (!Array.isArray(point) || point.length < 2) return null;
        return [Number(point[0]), Number(point[1])];
      })
      .filter(Boolean);

    if (points.length === 4) {
      const xs = Array.from(new Set(points.map(([x]) => x))).sort((a, b) => a - b);
      const ys = Array.from(new Set(points.map(([, y]) => y))).sort((a, b) => a - b);
      if (xs.length === 2 && ys.length === 2) {
        return `Region: x=${xs[0]}-${xs[1]}, y=${ys[0]}-${ys[1]}`;
      }
    }

    const text = points.map(([x, y]) => `(${x},${y})`).join(" → ");
    return text ? `Coordinates: ${text}` : "Coordinates unavailable";
  };

  const finalPrediction = () => {
    if (!result?.ensemble_results) return { label: "-", score: "-" };
    const values = Object.values(result.ensemble_results);
    const first = values[0] ?? { label: "-", score: null };
    return { label: formatDetectionLabel(first.label), score: typeof first.score === "number" ? first.score.toFixed(4) : "-" };
  };

  const renderVotingRows = () => {
    if (!result?.ensemble_results) return <p className="text-sm text-slate-500">No votes available yet.</p>;

    return (
      <div className="space-y-3">
        {Object.entries(result.ensemble_results).map(([key, value]) => (
          <div key={key} className="grid grid-cols-[1.2fr_0.9fr_0.8fr_1.3fr] items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm">
            <div>
              <p className="font-semibold text-slate-900">{key}</p>
            </div>
            <div>
              <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${value?.label === "MALIGNANT" ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
                {formatDetectionLabel(value?.label)}
              </span>
            </div>
            <div className="text-slate-700">{typeof value?.score === "number" ? value.score.toFixed(4) : "-"}</div>
            <div className="text-slate-500">{value?.polygon ? "Coordinates available" : "No coords"}</div>
          </div>
        ))}
      </div>
    );
  };

  const renderDetections = () => {
    if (!Array.isArray(result?.detections) || result.detections.length === 0) {
      return <p className="text-sm text-slate-500">No detection data returned for this scan.</p>;
    }

    return (
      <div className="space-y-3">
        {result.detections.map((det, index) => (
          <div key={index} className="rounded-2xl border border-slate-200 bg-white p-4 text-sm shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-slate-900">Detection {index + 1}</p>
                <p className="text-xs text-slate-500">Label: {formatDetectionLabel(det.label)}</p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">Confidence {typeof det.conf === "number" ? det.conf.toFixed(4) : "-"}</span>
            </div>
            <div className="mt-3 rounded-2xl bg-slate-950 p-3 text-xs text-slate-100">
              <p className="font-semibold">Coordinates</p>
              <div className="mt-2 truncate overflow-hidden whitespace-nowrap text-xs text-slate-200">
                {formatCoordinates(det.polygon)}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const { label: finalLabel, score: finalScore } = finalPrediction();

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="mx-auto min-h-screen max-w-[1920px] px-4 py-4">
        <header className="mb-4 flex flex-col gap-4 rounded-[2rem] bg-white/95 px-5 py-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Radiology Review</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Scan dashboard</h1>
            <p className="mt-1 max-w-3xl text-sm text-slate-600">Fast medical review with large image focus and compact model voting details.</p>
          </div>
          <div className="rounded-2xl bg-slate-50 px-4 py-3 text-xs text-slate-600 shadow-sm">Backend: {BACKEND_URL}</div>
        </header>

        <main className="grid min-w-0 gap-6 md:grid-cols-2 xl:grid-cols-[350px_minmax(0,1fr)_320px]">
          <aside className="flex min-h-0 flex-col gap-4 rounded-[2rem] bg-white p-5 shadow-sm">
            <div className="space-y-2 border-b border-slate-200 pb-4">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Scan input</p>
              <h2 className="text-xl font-semibold text-slate-900">Patient information</h2>
            </div>

            <div className="flex min-h-0 flex-1 flex-col gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase text-slate-600">Patient ID</label>
                <input
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  placeholder="patient-1234"
                  className="h-11 w-full rounded-[1.5rem] border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase text-slate-600">Choose model</label>
                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="h-11 w-full rounded-[1.5rem] border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
                >
                  <option value="onco-vision-v2-balanced-300">onco-vision-v2-balanced-300</option>
                  <option value="yolo11m">yolo11m</option>
                  <option value="yolo26n">yolo26n</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase text-slate-600">Upload scan</label>
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*,.dcm"
                  onChange={handleFileSelect}
                  className="h-11 w-full rounded-[1.5rem] border border-slate-200 bg-slate-50 px-4 text-sm text-slate-900"
                />
                <p className="text-xs text-slate-500">Supported: JPG, PNG, DICOM (.dcm).</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex h-11 items-center justify-center rounded-[1.5rem] bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Analyzing..." : "Run"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setPreviewSrc(null);
                    setResult(null);
                    setError(null);
                    setPatientId("");
                    setModel("onco-vision-v2-balanced-300");
                    if (inputRef.current) inputRef.current.value = null;
                  }}
                  className="flex h-11 items-center justify-center rounded-[1.5rem] border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
                >
                  Reset
                </button>
              </div>

              <div className="rounded-[1.75rem] border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                <p className="font-semibold text-slate-900">Preview</p>
                <div className="mt-3 overflow-hidden rounded-[1.5rem] bg-black">
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    {previewSrc ? (
                      <img src={previewSrc} alt="scan preview" className="h-full w-full object-contain" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-center text-slate-500">
                        Select an image to preview.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {error && (
                <div className="rounded-[1.5rem] border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                  {error}
                </div>
              )}
            </div>
          </aside>

          <section className="flex min-h-0 flex-col gap-4 rounded-[2rem] bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Results</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">Analysis output</h2>
              </div>
              <div className="rounded-full bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-600">
                {loading ? "Processing" : "Ready"}
              </div>
            </div>
            <div className="min-h-0 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Result image</p>
              <div className="mt-4 aspect-[16/10] w-full overflow-hidden rounded-[1.5rem] bg-black">
                {result?.image_b64 ? (
                  <img src={result.image_b64} alt="overlay" className="h-full w-full object-contain" />
                ) : (
                  <div className="flex h-full items-center justify-center text-center text-slate-500">
                    Select an image and run analysis to preview the result.
                  </div>
                )}
              </div>
            </div>
          </section>

          <div className="flex min-h-0 flex-col gap-4 xl:col-span-1">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Final prediction</p>
              <p className="mt-4 text-4xl font-semibold text-slate-900">{finalLabel}</p>
              <p className="mt-3 text-sm text-slate-600">
                Score: <span className="font-semibold text-slate-900">{finalScore}</span>
              </p>
            </div>

            <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Voting results</p>
                <span className="text-xs text-slate-500">Vertical list</span>
              </div>
              <div className="mt-4 space-y-3">{renderVotingRows()}</div>
            </div>

            <div className="rounded-[2rem] border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Detection details</p>
                <span className="text-xs text-slate-500">Compact view</span>
              </div>
              <div className="mt-4 space-y-3">{renderDetections()}</div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
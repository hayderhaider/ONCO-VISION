"use client";
import React, { useState, useEffect, useRef } from "react";
import {
  ChevronRight,
  Shield,
  Zap,
  Brain,
  Eye,
  Award,
  ArrowRight,
  CheckCircle,
  Activity,
  BarChart3,
  Microscope,
  Lock,
} from "lucide-react";

const FEATURES = [
  {
    icon: Brain,
    title: "Neural Detection Engine",
    desc: "Proprietary deep-learning architecture trained on 4.2M annotated mammograms, achieving sub-millimeter lesion localization with 97.4% sensitivity.",
    tag: "Core AI",
  },
  {
    icon: Eye,
    title: "Multi-View Fusion",
    desc: "Simultaneous analysis of CC and MLO projections with cross-view attention mechanisms, eliminating blind-spot artifacts and reducing recall rates.",
    tag: "Imaging",
  },
  {
    icon: Zap,
    title: "Sub-90 Second Reports",
    desc: "Automated preliminary findings delivered in under 90 seconds. Radiologists receive structured, prioritized worklists with severity-ranked anomalies.",
    tag: "Workflow",
  },
  {
    icon: Shield,
    title: "FDA 510(k) Cleared",
    desc: "Fully cleared for clinical use. HIPAA-compliant infrastructure with end-to-end encryption, SOC 2 Type II audit certification, and HL7 FHIR integration.",
    tag: "Compliance",
  },
  {
    icon: BarChart3,
    title: "Adaptive Learning Loop",
    desc: "Continuous model refinement using radiologist feedback signals. Performance improves with every institution's unique patient demographics and scanner fleet.",
    tag: "Intelligence",
  },
  {
    icon: Microscope,
    title: "Micro-Calcification Mapping",
    desc: "Cluster detection with spatial probability maps. Each finding is graded using the BI-RADS lexicon with AI-confidence overlays for rapid triage.",
    tag: "Precision",
  },
];

const STATS = [
  { value: "97.4%", label: "Sensitivity Rate", sub: "vs. 79.2% unaided" },
  { value: "4.2M", label: "Training Cases", sub: "Globally diverse cohort" },
  { value: "< 90s", label: "Report Latency", sub: "Preliminary AI findings" },
  { value: "340+", label: "Partner Clinics", sub: "Across 28 countries" },
];

const TESTIMONIALS = [
  {
    quote:
      "MammoAI has fundamentally transformed our workflow. We've seen a 38% reduction in recall rates and our radiologists consistently flag it as the most impactful tool in the department.",
    name: "Dr. Elara Voss",
    role: "Director of Breast Imaging, Meridian Medical Center",
    initials: "EV",
  },
  {
    quote:
      "The confidence overlay is what sets this apart. I'm not replacing my judgment — I'm augmenting it. The AI finds things, I confirm and contextualise. It's a genuine clinical partnership.",
    name: "Prof. James Okafor",
    role: "Consultant Radiologist, University Hospital",
    initials: "JO",
  },
  {
    quote:
      "Implementation was seamless. Our PACS integration was live within 48 hours, and the structured reporting format has cut our documentation time in half.",
    name: "Dr. Priya Nair",
    role: "Chief Medical Informatics Officer, Atlas Health Network",
    initials: "PN",
  },
];

function CountUp({ target, suffix = "", duration = 2000 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const isFloat = target.toString().includes(".");
          const numericTarget = parseFloat(target);
          const steps = 60;
          const stepDuration = duration / steps;
          let step = 0;
          const timer = setInterval(() => {
            step++;
            const progress = step / steps;
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = numericTarget * eased;
            setCount(isFloat ? current.toFixed(1) : Math.floor(current));
            if (step >= steps) {
              clearInterval(timer);
              setCount(target);
            }
          }, stepDuration);
        }
      },
      { threshold: 0.5 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target, duration]);

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
}

export default function HomePage() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-white text-slate-900 font-inter overflow-x-hidden min-h-screen">
      {/* ── NAV ── */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
        style={{
          background: scrollY > 40 ? "rgba(255,255,255,0.96)" : "transparent",
          backdropFilter: scrollY > 40 ? "blur(16px)" : "none",
          borderBottom:
            scrollY > 40 ? "1px solid rgba(18,183,106,0.12)" : "none",
        }}
      >
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between py-5">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-base"
              style={{
                background:
                  "linear-gradient(135deg, #12B76A 0%, #86EFAC 60%, #12B76A 100%)",
              }}
            >
              M
            </div>
            <span className="text-lg font-semibold tracking-tight text-slate-900">
              MammoAI
            </span>
            <span
              className="text-[10px] font-medium px-2 py-0.5 rounded-full ml-1"
              style={{
                background: "rgba(16,185,129,0.15)",
                color: "#0F766E",
                border: "1px solid rgba(16,185,129,0.3)",
              }}
            >
              FDA CLEARED
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <a
              href="/platform"
              className="text-sm text-slate-500 hover:text-slate-900 transition-colors"
            >
              Platform
            </a>
            <a
              href="/clinical-evidence"
              className="text-sm text-slate-500 hover:text-slate-900 transition-colors"
            >
              Clinical Evidence
            </a>
            <a
              href="/integration"
              className="text-sm text-slate-500 hover:text-slate-900 transition-colors"
            >
              Integration
            </a>
            <a
              href="/compliance"
              className="text-sm text-slate-500 hover:text-slate-900 transition-colors"
            >
              Compliance
            </a>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/signin"
              className="text-sm text-slate-600 hover:text-slate-900 transition-colors hidden md:block"
            >
              Sign In
            </a>
            <a
              href="/request-access"
              className="text-sm font-semibold px-5 py-2.5 rounded-lg transition-all hover:opacity-90"
              style={{
                background: "linear-gradient(135deg, #12B76A 0%, #86EFAC 100%)",
                color: "#ffffff",
              }}
            >
              Request Access
            </a>
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        {/* Background grid */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(rgba(16,185,129,0.04) 1px, transparent 1px),
              linear-gradient(90deg, rgba(16,185,129,0.04) 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px",
          }}
        />
        {/* Radial glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% 30%, rgba(16,185,129,0.08) 0%, transparent 70%)",
          }}
        />
        {/* Orbs */}
        <div
          className="absolute w-[600px] h-[600px] rounded-full pointer-events-none"
          style={{
            top: "-10%",
            right: "-10%",
            background:
              "radial-gradient(circle, rgba(16,185,129,0.06) 0%, transparent 70%)",
            transform: `translateY(${scrollY * 0.1}px)`,
          }}
        />
        <div
          className="absolute w-[400px] h-[400px] rounded-full pointer-events-none"
          style={{
            bottom: "5%",
            left: "-8%",
            background:
              "radial-gradient(circle, rgba(16,185,129,0.05) 0%, transparent 70%)",
          }}
        />

        <div className="relative max-w-7xl mx-auto px-6 flex flex-col items-center text-center gap-8">
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium"
            style={{
              background: "rgba(16,185,129,0.08)",
              border: "1px solid rgba(16,185,129,0.2)",
              color: "#0F766E",
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: "#059669", animation: "pulse 2s infinite" }}
            />
            Trusted by 340+ leading radiology departments worldwide
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-7xl font-semibold tracking-tight leading-[1.05] text-slate-950">
            Precision Imaging.
            <br />
            <span className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-500 bg-clip-text text-transparent">
              Intelligence Defined.
            </span>
          </h1>

          {/* Sub */}
          <p className="text-lg md:text-xl text-slate-600 max-w-2xl leading-relaxed">
            MammoAI is the clinical-grade AI-CAD platform redefining breast
            cancer detection. Sub-90 second reports. 97.4% sensitivity. Built
            for radiologists who demand more.
          </p>

          {/* Step flow */}
          <div className="grid gap-4 mt-8 md:grid-cols-3">
            {[
              {
                title: "Step 1",
                label: "Upload Image",
                description:
                  "Securely submit mammogram images and DICOM files to begin automated clinical review.",
              },
              {
                title: "Step 2",
                label: "AI Scan",
                description:
                  "Our engine scans the full study in under 90 seconds with sensitivity-optimized detection.",
              },
              {
                title: "Step 3",
                label: "Get Results",
                description:
                  "Receive structured findings, confidence overlays, and an action-ready radiology summary.",
              },
            ].map((step) => (
              <div
                key={step.label}
                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 font-semibold mb-4">
                  {step.title}
                </div>
                <h3 className="text-xl font-semibold text-slate-950 mb-2">
                  {step.label}
                </h3>
                <p className="text-sm leading-6 text-slate-600">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          {/* Floating UI Card */}
          <div className="relative mt-12 w-full max-w-4xl">
            {/* Main card */}
            <div
              className="rounded-2xl overflow-hidden"
              style={{
                background: "#F8FAFC",
                border: "1px solid rgba(15,23,42,0.08)",
                boxShadow: "0 20px 40px rgba(15,23,42,0.08)",
              }}
            >
              {/* Fake toolbar */}
              <div
                className="flex items-center gap-2 px-4 py-3"
                style={{
                  background: "#EFF6FF",
                  borderBottom: "1px solid rgba(15,23,42,0.08)",
                }}
              >
                <div className="w-2.5 h-2.5 rounded-full bg-red-500 opacity-60" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500 opacity-60" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 opacity-60" />
                <div
                  className="ml-4 text-xs px-3 py-1 rounded-md"
                  style={{
                    background: "rgba(15,23,42,0.04)",
                    color: "#475569",
                  }}
                >
                  mammoai.clinical — Patient LCC-4401 — AI Analysis
                </div>
              </div>

              {/* Fake dashboard screenshot */}
              <div className="p-6 flex gap-6">
                {/* Left panel - scan */}
                <div
                  className="flex-1 rounded-xl aspect-square max-w-[240px] relative overflow-hidden flex items-center justify-center"
                  style={{ background: "#0F172A" }}
                >
                  <div className="relative">
                    {/* Fake scan rings */}
                    {[80, 60, 40, 20].map((size, i) => (
                      <div
                        key={i}
                        className="absolute rounded-full border"
                        style={{
                          width: size * 2,
                          height: size * 2,
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%,-50%)",
                          borderColor: `rgba(16,185,129,${0.08 + i * 0.06})`,
                        }}
                      />
                    ))}
                    <div
                      className="w-16 h-16 rounded-full relative z-10"
                      style={{
                        background:
                          "radial-gradient(circle, rgba(16,185,129,0.35) 0%, rgba(16,185,129,0.08) 70%)",
                        border: "1px solid rgba(16,185,129,0.4)",
                      }}
                    >
                      <div
                        className="absolute inset-2 rounded-full"
                        style={{
                          background:
                            "radial-gradient(circle, rgba(16,185,129,0.55) 0%, transparent 70%)",
                        }}
                      />
                    </div>
                    {/* Crosshair */}
                    <div
                      className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-px"
                      style={{ background: "rgba(16,185,129,0.25)" }}
                    />
                    <div
                      className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px"
                      style={{ background: "rgba(16,185,129,0.25)" }}
                    />
                  </div>
                  <div
                    className="absolute top-2 left-2 text-[9px] font-mono px-2 py-1 rounded"
                    style={{
                      background: "rgba(16,185,129,0.12)",
                      color: "#047857",
                      border: "1px solid rgba(16,185,129,0.2)",
                    }}
                  >
                    AI OVERLAY ACTIVE
                  </div>
                </div>

                {/* Right panel - findings */}
                <div className="flex-1 flex flex-col gap-4">
                  <div>
                    <p
                      className="text-[10px] font-medium mb-2"
                      style={{ color: "#0F766E" }}
                    >
                      AI FINDINGS — CONFIDENCE 94.2%
                    </p>
                    {[
                      {
                        label: "Spiculated Mass",
                        confidence: 94,
                        color: "#059669",
                      },
                      {
                        label: "Micro-Calcification Cluster",
                        confidence: 87,
                        color: "#16A34A",
                      },
                      {
                        label: "Asymmetric Density",
                        confidence: 72,
                        color: "#22C55E",
                      },
                    ].map((f) => (
                      <div key={f.label} className="mb-3">
                        <div className="flex justify-between text-[10px] mb-1">
                          <span className="text-slate-500">{f.label}</span>
                          <span style={{ color: f.color }}>
                            {f.confidence}%
                          </span>
                        </div>
                        <div
                          className="h-1 rounded-full"
                          style={{ background: "rgba(15,23,42,0.08)" }}
                        >
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${f.confidence}%`,
                              background: f.color,
                              boxShadow: `0 0 6px ${f.color}40`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div
                    className="rounded-lg p-3 mt-auto"
                    style={{
                      background: "rgba(16,185,129,0.08)",
                      border: "1px solid rgba(16,185,129,0.2)",
                    }}
                  >
                    <p
                      className="text-[9px] font-semibold mb-1"
                      style={{ color: "#0F766E" }}
                    >
                      BI-RADS CLASSIFICATION
                    </p>
                    <p className="text-2xl font-bold text-slate-950">
                      4C{" "}
                      <span className="text-xs font-normal text-slate-500">
                        High Suspicion
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating badge cards */}
            <div
              className="absolute -left-6 top-1/3 hidden md:block px-4 py-3 rounded-xl text-xs"
              style={{
                background: "#F8FAFC",
                border: "1px solid rgba(15,23,42,0.08)",
                boxShadow: "0 8px 32px rgba(15,23,42,0.08)",
              }}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ background: "#16A34A" }}
                />
                <span className="text-slate-700">Scan processed in</span>
              </div>
              <p className="font-bold text-slate-950 text-lg mt-0.5">84s</p>
            </div>

            <div
              className="absolute -right-6 bottom-1/4 hidden md:block px-4 py-3 rounded-xl text-xs"
              style={{
                background: "#F8FAFC",
                border: "1px solid rgba(15,23,42,0.08)",
                boxShadow: "0 8px 32px rgba(15,23,42,0.08)",
              }}
            >
              <p className="text-slate-700 mb-1">Model Accuracy</p>
              <p className="font-bold text-slate-950 text-lg">97.4%</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="py-24 relative">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, transparent 0%, rgba(16,185,129,0.08) 50%, transparent 100%)",
          }}
        />
        <div className="max-w-7xl mx-auto px-6">
          <div
            className="rounded-2xl p-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-center"
            style={{
              background: "#F8FAFC",
              border: "1px solid rgba(15,23,42,0.08)",
            }}
          >
            {STATS.map((stat, i) => (
              <div
                key={i}
                className="rounded-3xl p-6"
                style={{ background: "rgba(255,255,255,0.85)" }}
              >
                <p className="text-4xl md:text-5xl font-semibold mb-1 text-emerald-700">
                  {stat.value}
                </p>
                <p className="text-sm font-semibold text-slate-900 mb-1">
                  {stat.label}
                </p>
                <p className="text-xs text-slate-500">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16 space-y-4">
            <div
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium"
              style={{
                background: "rgba(16,185,129,0.08)",
                border: "1px solid rgba(16,185,129,0.2)",
                color: "#0F766E",
              }}
            >
              Platform Capabilities
            </div>
            <h2 className="text-4xl md:text-5xl font-semibold tracking-tight text-slate-950">
              Every Layer. Engineered
              <br />
              for Clinical Excellence.
            </h2>
            <p className="text-slate-600 max-w-xl mx-auto text-base leading-relaxed">
              From raw DICOM acquisition to structured radiologist report — a
              unified pipeline designed for precision at every stage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <div
                key={i}
                className="group p-7 rounded-2xl transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: "#F8FAFC",
                  border: "1px solid rgba(15,23,42,0.08)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(16,185,129,0.08)";
                  e.currentTarget.style.borderColor = "rgba(16,185,129,0.2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "#F8FAFC";
                  e.currentTarget.style.borderColor = "rgba(15,23,42,0.08)";
                }}
              >
                <div className="flex items-start justify-between mb-5">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center"
                    style={{
                      background: "rgba(16,185,129,0.1)",
                      border: "1px solid rgba(16,185,129,0.2)",
                    }}
                  >
                    <f.icon size={20} style={{ color: "#0F766E" }} />
                  </div>
                  <span
                    className="text-[10px] font-medium px-2.5 py-1 rounded-full"
                    style={{
                      background: "rgba(15,23,42,0.04)",
                      color: "#475569",
                      border: "1px solid rgba(15,23,42,0.08)",
                    }}
                  >
                    {f.tag}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-slate-950 mb-2">
                  {f.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="py-24 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 50% 50%, rgba(16,185,129,0.08) 0%, transparent 70%)",
          }}
        />
        <div className="max-w-4xl mx-auto px-6 text-center">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium mb-10"
            style={{
              background: "rgba(16,185,129,0.08)",
              border: "1px solid rgba(16,185,129,0.2)",
              color: "#059669",
            }}
          >
            Clinical Voices
          </div>

          <div className="relative min-h-[180px]">
            {TESTIMONIALS.map((t, i) => (
              <div
                key={i}
                className="absolute inset-0 transition-all duration-700"
                style={{
                  opacity: i === activeTestimonial ? 1 : 0,
                  transform:
                    i === activeTestimonial
                      ? "translateY(0)"
                      : "translateY(12px)",
                  pointerEvents: i === activeTestimonial ? "all" : "none",
                }}
              >
                <blockquote className="text-xl md:text-2xl font-light text-slate-900 leading-relaxed mb-8">
                  "{t.quote}"
                </blockquote>
                <div className="flex items-center justify-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold"
                    style={{
                      background:
                        "linear-gradient(135deg, #059669 0%, #34D399 100%)",
                      color: "#ffffff",
                    }}
                  >
                    {t.initials}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-semibold text-slate-950">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center gap-2 mt-8">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveTestimonial(i)}
                className="rounded-full transition-all duration-300"
                style={{
                  width: i === activeTestimonial ? 24 : 8,
                  height: 8,
                  background:
                    i === activeTestimonial
                      ? "linear-gradient(90deg, #059669, #34D399)"
                      : "rgba(15,23,42,0.15)",
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── TRUST STRIP ── */}
      <section
        className="py-16 border-y"
        style={{ borderColor: "rgba(15,23,42,0.08)" }}
      >
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-xs text-slate-500 font-medium mb-8 uppercase tracking-widest">
            Certifications & Compliance
          </p>
          <div className="flex flex-wrap items-center justify-center gap-10">
            {[
              "FDA 510(k) Cleared",
              "HIPAA Compliant",
              "SOC 2 Type II",
              "CE Mark",
              "HL7 FHIR Ready",
              "ISO 13485",
            ].map((label) => (
              <div
                key={label}
                className="flex items-center gap-2 text-sm font-medium"
                style={{ color: "#475569" }}
              >
                <CheckCircle size={14} style={{ color: "#059669" }} />
                {label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-32 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 60% 80% at 50% 50%, rgba(16,185,129,0.08) 0%, transparent 70%)",
          }}
        />
        <div className="max-w-3xl mx-auto px-6 text-center space-y-8">
          <h2 className="text-4xl md:text-6xl font-semibold tracking-tight leading-tight text-slate-950">
            The Future of Breast
            <br />
            Imaging Starts Here.
          </h2>
          <p className="text-slate-600 text-lg leading-relaxed">
            Join 340+ institutions redefining their diagnostic standard. Request
            a clinical evaluation and see MammoAI working with your scanners,
            your data, your workflow.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="/dashboard"
              className="inline-flex items-center gap-2 px-10 py-4 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02]"
              style={{
                background:
                  "linear-gradient(135deg, #059669 0%, #10B981 60%, #059669 100%)",
                color: "#ffffff",
                boxShadow: "0 0 60px rgba(16,185,129,0.25)",
              }}
            >
              Open Dashboard Now
              <ArrowRight size={16} />
            </a>
            <a
              href="#"
              className="inline-flex items-center gap-2 px-10 py-4 rounded-xl font-semibold text-sm text-slate-700 hover:text-slate-900 transition-colors"
              style={{ border: "1px solid rgba(15,23,42,0.08)" }}
            >
              Schedule Demo
            </a>
          </div>
          <div className="flex items-center justify-center gap-6 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <Lock size={12} style={{ color: "#059669" }} />
              Enterprise-grade security
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle size={12} style={{ color: "#059669" }} />
              No commitment required
            </span>
            <span className="flex items-center gap-1.5">
              <Zap size={12} style={{ color: "#059669" }} />
              Live within 48 hours
            </span>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer
        className="py-10 border-t"
        style={{ borderColor: "rgba(15,23,42,0.08)" }}
      >
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-md flex items-center justify-center text-white font-bold text-xs"
              style={{
                background: "linear-gradient(135deg, #059669 0%, #10B981 100%)",
              }}
            >
              M
            </div>
            <span className="text-sm font-semibold text-slate-950">MammoAI</span>
          </div>
          <p className="text-xs text-slate-500">
            © 2026 MammoAI Clinical Technologies. All rights reserved. For
            clinical use only.
          </p>
          <div className="flex gap-6">
            {["Privacy", "Terms", "HIPAA Policy"].map((l) => (
              <a
                key={l}
                href="#"
                className="text-xs text-slate-500 hover:text-slate-900 transition-colors"
              >
                {l}
              </a>
            ))}
          </div>
        </div>
      </footer>

      <style jsx global>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        .hero-animate {
          animation: fadeSlideUp 0.8s ease-out forwards;
        }
      `}</style>
    </div>
  );
}

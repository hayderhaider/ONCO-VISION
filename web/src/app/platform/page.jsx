export default function PlatformPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 font-inter py-20 px-6">
      <div className="max-w-5xl mx-auto space-y-10">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-10 shadow-xl">
          <h1 className="text-4xl font-semibold mb-4">Platform</h1>
          <p className="text-slate-600 leading-7">
            MammoAI is built as a secure, clinical-grade imaging platform that connects acquisition, AI review, and radiologist reporting in one seamless workflow.
          </p>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold mb-3">Unified Dashboard</h2>
            <p className="text-slate-600 leading-7">
              Centralized case management lets radiologists sort, filter, and prioritize studies from a single intuitive workspace.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold mb-3">Structured Reporting</h2>
            <p className="text-slate-600 leading-7">
              Automatically generated findings and BI-RADS recommendations reduce documentation time and improve reporting consistency.
            </p>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold mb-4">Why MammoAI</h2>
          <ul className="space-y-4 text-slate-600">
            <li className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
              <strong className="text-emerald-700">Real-time study review</strong> for faster clinical decisions.
            </li>
            <li className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
              <strong className="text-emerald-700">Seamless hospital integration</strong> with PACS, EMR, and cloud workflows.
            </li>
            <li className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
              <strong className="text-emerald-700">Data-driven performance</strong> with continuous learning from every partner site.
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}

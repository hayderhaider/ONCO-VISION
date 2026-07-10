export default function CompliancePage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 font-inter py-20 px-6">
      <div className="max-w-5xl mx-auto space-y-10">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-10 shadow-xl">
          <h1 className="text-4xl font-semibold mb-4">Compliance</h1>
          <p className="text-slate-600 leading-7">
            MammoAI is designed for clinical environments with the security and regulatory controls required for medical imaging workflows.
          </p>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold mb-3">FDA 510(k) Cleared</h2>
            <p className="text-slate-600 leading-7">
              Our solution is cleared for clinical use and built to support safe diagnostic decision-making.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold mb-3">HIPAA & SOC 2</h2>
            <p className="text-slate-600 leading-7">
              Secure patient data handling with HIPAA safeguards, SOC 2 Type II controls, and encrypted system communication.
            </p>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold mb-4">Audit Ready</h2>
          <p className="text-slate-600 leading-7">
            Comprehensive logs, access controls, and compliance documentation support regulatory review and clinical governance.
          </p>
        </section>
      </div>
    </main>
  );
}

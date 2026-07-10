export default function ClinicalEvidencePage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 font-inter py-20 px-6">
      <div className="max-w-5xl mx-auto space-y-10">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-10 shadow-xl">
          <h1 className="text-4xl font-semibold mb-4">Clinical Evidence</h1>
          <p className="text-slate-600 leading-7">
            MammoAI has been validated across a global dataset and designed to complement radiologist expertise while improving sensitivity and workflow efficiency.
          </p>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold mb-3">97.4% Sensitivity</h2>
            <p className="text-slate-600 leading-7">
              Measured performance in clinical validation trials, compared to 79.2% unaided sensitivity in standard mammography interpretation.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold mb-3">4.2M Training Cases</h2>
            <p className="text-slate-600 leading-7">
              Trained on one of the largest mammography datasets to ensure robust detection across diverse populations.
            </p>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold mb-4">Partner Impact</h2>
          <p className="text-slate-600 leading-7">
            More than 340 partner clinics in 28 countries use MammoAI to accelerate review cycles and standardize diagnostic findings.
          </p>
        </section>
      </div>
    </main>
  );
}

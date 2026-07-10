export default function IntegrationPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 font-inter py-20 px-6">
      <div className="max-w-5xl mx-auto space-y-10">
        <section className="rounded-[2rem] border border-slate-200 bg-white p-10 shadow-xl">
          <h1 className="text-4xl font-semibold mb-4">Integration</h1>
          <p className="text-slate-600 leading-7">
            MammoAI connects directly with existing radiology systems so your team can adopt AI without adding complexity to current workflows.
          </p>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold mb-3">PACS & DICOM Ready</h2>
            <p className="text-slate-600 leading-7">
              Supports standard DICOM transmission for image intake and review, with fast upload and automatic study indexing.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-semibold mb-3">EMR & Report Export</h2>
            <p className="text-slate-600 leading-7">
              Export validated findings into EMR workflows, or generate report summaries that integrate with your reporting tools.
            </p>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold mb-4">Clinical Workflow</h2>
          <p className="text-slate-600 leading-7">
            Fast adoption with minimal training: clinicians receive AI findings in the same workspace where they review cases and sign reports.
          </p>
        </section>
      </div>
    </main>
  );
}

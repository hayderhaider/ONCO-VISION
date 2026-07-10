'use client';

import useAuth from '@/utils/useAuth';

export default function RequestAccessPage() {
  const { signInWithGoogle } = useAuth();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 font-inter py-20 px-6">
      <div className="max-w-3xl mx-auto rounded-[2rem] border border-slate-200 bg-white p-10 shadow-xl">
        <h1 className="text-4xl font-semibold mb-4">Request Access</h1>
        <p className="text-slate-600 mb-8">
          Submit your request to join the MammoAI partner network. We will review your institution and get back to you with next steps.
        </p>
        <button
          type="button"
          onClick={() => signInWithGoogle({ callbackUrl: '/dashboard' })}
          className="mb-6 flex w-full items-center justify-center gap-3 rounded-3xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-slate-50"
        >
          <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-100 text-slate-700">
            G
          </span>
          Continue with Google
        </button>
        <div className="flex items-center justify-center text-xs text-slate-400 uppercase tracking-[0.2em] mb-6">
          <span className="h-px flex-1 bg-slate-200" />
          <span className="mx-3">or</span>
          <span className="h-px flex-1 bg-slate-200" />
        </div>
        <form className="space-y-5">
          <label className="block text-sm font-medium text-slate-700">
            Name
            <input
              type="text"
              placeholder="Dr. Jordan Lee"
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Institution
            <input
              type="text"
              placeholder="St. Mary’s Radiology"
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Email address
            <input
              type="email"
              placeholder="you@clinic.com"
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
          <button
            type="button"
            className="w-full rounded-3xl bg-emerald-700 px-5 py-4 text-sm font-semibold text-white transition hover:bg-emerald-800"
            onClick={() => alert('Request submitted. A MammoAI team member will contact you shortly.')}
          >
            Submit Request
          </button>
        </form>
      </div>
    </main>
  );
}

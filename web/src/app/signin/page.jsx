'use client';

import useAuth from '@/utils/useAuth';

export default function SignInPage() {
  const { signInWithGoogle } = useAuth();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 font-inter py-20 px-6">
      <div className="max-w-3xl mx-auto rounded-[2rem] border border-slate-200 bg-white p-10 shadow-xl">
        <h1 className="text-4xl font-semibold mb-4">Sign In to MammoAI</h1>
        <p className="text-slate-600 mb-8">
          Access your clinician dashboard, review AI findings, and manage cases from one secure portal.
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
            Email address
            <input
              type="email"
              placeholder="you@clinic.com"
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Password
            <input
              type="password"
              placeholder="Enter your password"
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
          <button
            type="button"
            className="w-full rounded-3xl bg-emerald-700 px-5 py-4 text-sm font-semibold text-white transition hover:bg-emerald-800"
            onClick={() => window.location.assign('/dashboard')}
          >
            Continue to Dashboard
          </button>
        </form>
        <p className="mt-6 text-sm text-slate-500">
          Don’t have access yet? Request it from the menu or visit the Request Access page.
        </p>
      </div>
    </main>
  );
}

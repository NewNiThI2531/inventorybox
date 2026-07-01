import Link from "next/link";

export default function SettingsPage() {
  return (
    <main className="min-h-svh bg-[#f6f7f9] px-4 py-6 text-slate-950 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-4xl rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <Link href="/dashboard" className="text-sm font-semibold text-emerald-700">
          Back to dashboard
        </Link>
        <h1 className="mt-3 text-3xl font-bold">Settings</h1>
        <div className="mt-5 grid gap-3">
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="font-semibold">Login</p>
            <p className="mt-1 text-sm text-slate-500">
              Simple password login is enabled.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="font-semibold">Storage</p>
            <p className="mt-1 text-sm text-slate-500">
              Google Sheet and Drive connection will be added later.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

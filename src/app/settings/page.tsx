import { BackToDashboardLink } from "../../components/layout/back-to-dashboard-link";
import { ThemeToggle } from "../../components/layout/theme-toggle";

export default function SettingsPage() {
  return (
    <main className="app-page px-4 py-6 sm:px-6 lg:px-8">
      <section className="app-panel mx-auto max-w-4xl rounded-2xl p-5">
        <div className="flex items-center justify-between gap-3">
          <BackToDashboardLink />
          <ThemeToggle />
        </div>
        <h1 className="mt-3 text-3xl font-bold">Settings</h1>
        <div className="mt-5 grid gap-3">
          <div className="app-soft-panel rounded-xl p-4">
            <p className="font-semibold">Login</p>
            <p className="mt-1 text-sm text-slate-500">
              Simple password login is enabled.
            </p>
          </div>
          <div className="app-soft-panel rounded-xl p-4">
            <p className="font-semibold">Storage</p>
            <p className="mt-1 text-sm text-slate-500">
              Supabase stores text data. Cloudinary stores item images.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

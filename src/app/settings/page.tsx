import { BackToDashboardLink } from "../../components/layout/back-to-dashboard-link";
import { ThemeToggle } from "../../components/layout/theme-toggle";

export default function SettingsPage() {
  return (
    <main className="app-page px-4 py-6 sm:px-6 lg:px-8">
      <section className="app-panel mx-auto max-w-4xl rounded-xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <BackToDashboardLink />
          <ThemeToggle />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[var(--app-text)] sm:text-3xl">
          Settings
        </h1>
        <div className="mt-5 grid gap-3">
          <div className="app-soft-panel rounded-lg p-4">
            <p className="font-semibold text-[var(--app-text)]">Login</p>
            <p className="mt-1 text-sm text-[var(--app-muted)]">
              Private password login is enabled.
            </p>
          </div>
          <div className="app-soft-panel rounded-lg p-4">
            <p className="font-semibold text-[var(--app-text)]">Storage</p>
            <p className="mt-1 text-sm text-[var(--app-muted)]">
              Neon PostgreSQL stores item records. Cloudinary stores item images.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

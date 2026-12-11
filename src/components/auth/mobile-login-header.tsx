import type { Dictionary } from "../../i18n/dictionaries";
import { LockKeyhole } from "lucide-react";

type MobileLoginHeaderProps = {
  app: Dictionary["app"];
  t: Dictionary["login"];
};

export function MobileLoginHeader({ app, t }: MobileLoginHeaderProps) {
  return (
    <header className="w-full max-w-[460px] lg:hidden">
      {/* Compact brand block for small screens where the desktop preview is hidden. */}
      <div className="flex items-center gap-3">
        <div className="grid size-10 shrink-0 place-items-center rounded-md bg-[#1A477A] text-white">
          <LockKeyhole className="size-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[var(--app-text)]">
            {app.name}
          </p>
          <p className="truncate text-xs text-[var(--app-muted)]">
            {app.tagline}
          </p>
        </div>
      </div>

      <div className="app-soft-panel mt-5 rounded-lg p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--app-accent)]">
          {t.privateWorkspace}
        </p>
        <h1 className="mt-1.5 text-2xl font-bold leading-tight text-[var(--app-text)] sm:text-3xl">
          {t.heading}
        </h1>
      </div>
    </header>
  );
}

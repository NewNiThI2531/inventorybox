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
        <div className="grid size-11 shrink-0 place-items-center rounded-lg bg-[#0C2C5B] text-white shadow-[0_8px_20px_rgba(12,44,91,0.14)]">
          <LockKeyhole className="size-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-950">
            {app.name}
          </p>
          <p className="truncate text-xs text-slate-500">
            {app.tagline}
          </p>
        </div>
      </div>

      <div className="app-soft-panel mt-7 rounded-2xl p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#3381B1]">
          {t.privateWorkspace}
        </p>
        <h1 className="mt-2 text-2xl font-bold leading-tight text-slate-950 sm:text-3xl">
          {t.heading}
        </h1>
      </div>
    </header>
  );
}

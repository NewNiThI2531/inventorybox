import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { LanguageToggle } from "../components/layout/language-toggle";
import { ThemeToggle } from "../components/layout/theme-toggle";
import {
  CuteDashboardIcon,
  type CuteDashboardIconName,
} from "../components/ui/cute-dashboard-icon";
import { getServerDictionary } from "../i18n/server";

export default async function HomePage() {
  const { locale, t } = await getServerDictionary();
  const stats: Array<{
    label: string;
    value: string;
    iconName: CuteDashboardIconName;
    cardTone: string;
    tone: string;
    dot: string;
  }> = [
    {
      label: t.landing.stats.items,
      value: "0",
      iconName: "items",
      cardTone: "tone-card-blue",
      tone: "tone-icon-blue",
      dot: "bg-[#4F8FAF]",
    },
    {
      label: t.landing.stats.notes,
      value: "0",
      iconName: "notes",
      cardTone: "tone-card-gold",
      tone: "tone-icon-gold",
      dot: "bg-[#D9AD4A]",
    },
    {
      label: t.landing.stats.running,
      value: "0 km",
      iconName: "running",
      cardTone: "tone-card-orange",
      tone: "tone-icon-orange",
      dot: "bg-[#D98A5F]",
    },
    {
      label: t.landing.stats.bills,
      value: "0",
      iconName: "bills",
      cardTone: "tone-card-charcoal",
      tone: "tone-icon-charcoal",
      dot: "bg-[#5F7180]",
    },
  ];

  return (
    <main className="app-page">
      <nav className="sticky top-0 z-20 border-b border-[var(--app-border)] bg-[var(--app-glass-bg)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-3 text-lg font-bold text-[var(--app-text)]"
          >
            <span className="grid size-9 place-items-center rounded-md bg-[#1A477A] text-xs font-black tracking-wide text-white">
              IB
            </span>
            InventoryBox
          </Link>

          <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
            <LanguageToggle currentLocale={locale} />
            <ThemeToggle />
            <Link
              href="/login"
              className="app-primary-action inline-flex h-10 items-center rounded-md px-4 font-semibold transition"
            >
              {t.landing.login}
            </Link>
          </div>
        </div>
      </nav>

      <section className="mx-auto grid min-h-[calc(100svh-4.5rem)] max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:py-14">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--app-accent)]">
            <Sparkles className="size-3.5" aria-hidden="true" />
            {t.landing.demoEyebrow}
          </p>

          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-[var(--app-text)] sm:text-5xl">
            {t.landing.featuresTitle}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-8 text-[var(--app-muted)] sm:text-lg">
            {t.landing.description}
          </p>

          <div className="mt-8">
            <Link
              href="/login"
              className="app-primary-action group inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold transition focus:outline-none focus:ring-4 focus:ring-[#1A477A]/20"
            >
              {t.landing.login}
              <ArrowRight
                className="size-4 transition group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        <DashboardPreview stats={stats} />
      </section>
    </main>
  );
}

function DashboardPreview({
  stats,
}: {
  stats: Array<{
    label: string;
    value: string;
    iconName: CuteDashboardIconName;
    cardTone: string;
    tone: string;
    dot: string;
  }>;
}) {
  return (
    <section
      id="preview"
      className="w-full overflow-hidden rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] shadow-[var(--app-shadow-strong)] lg:max-w-[42rem] lg:justify-self-end"
    >
      <div className="flex items-center justify-between bg-[#162336] px-5 py-3.5 text-white">
        <div>
          <p className="text-sm font-semibold">Dashboard Preview</p>
          <p className="mt-0.5 text-xs text-slate-300">
            Private data preview
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-white/30" />
          <span className="size-2 rounded-full bg-white/30" />
          <span className="size-2 rounded-full bg-white/30" />
        </div>
      </div>

      <div className="grid bg-[var(--app-surface-soft)] md:grid-cols-[108px_1fr]">
        <aside className="hidden bg-[#162336] px-3 py-5 text-white md:block">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Menu
          </p>
          <div className="mt-4 grid gap-1.5 text-[13px]">
            {["Dashboard", "Items", "Notes", "Running"].map((item) => (
              <div
                key={item}
                className={`rounded-md px-3 py-2 ${
                  item === "Dashboard"
                    ? "bg-white/15 font-semibold text-white"
                    : "text-slate-300"
                }`}
              >
                {item}
              </div>
            ))}
          </div>
        </aside>

        <div className="p-4 sm:p-5">
          <div className="grid grid-cols-2 gap-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className={`min-h-[6.75rem] rounded-lg border p-3.5 ${stat.cardTone}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`cute-icon cute-icon-small grid size-9 place-items-center rounded-md ${stat.tone}`}
                  >
                    <CuteDashboardIcon
                      name={stat.iconName}
                      className="relative z-10 size-7"
                    />
                  </div>
                  <span className={`mt-1 size-2 rounded-full ${stat.dot}`} />
                </div>
                <p className="mt-3 min-h-4 text-[11px] font-semibold uppercase leading-4 tracking-wide text-[var(--app-muted)]">
                  {stat.label}
                </p>
                <p className="mt-1 whitespace-nowrap text-2xl font-bold leading-none tracking-tight tabular-nums text-[var(--app-text)]">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <section className="rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[var(--app-text)]">
                  Year running
                </p>
                <span className="rounded-md bg-[var(--app-signal-info-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--app-signal-info)]">
                  Ready
                </span>
              </div>
              <div className="mt-4 flex h-24 items-end gap-2 rounded-md bg-[var(--app-surface-muted)] px-3 pb-3 pt-4 sm:gap-3">
                {[28, 42, 35, 58, 48, 64, 52].map((height, index) => (
                  <div
                    key={index}
                    className="w-full rounded-t-sm bg-[var(--app-primary)] opacity-85"
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}

import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Dumbbell,
  Eye,
  NotebookPen,
  Package,
  Route,
  Sparkles,
} from "lucide-react";
import { LanguageToggle } from "../components/layout/language-toggle";
import { ThemeToggle } from "../components/layout/theme-toggle";
import { getServerDictionary } from "../i18n/server";

export default async function HomePage() {
  const { locale, t } = await getServerDictionary();
  const stats = [
    {
      label: t.landing.stats.items,
      value: "24",
      icon: Package,
      cardTone: "tone-card-blue",
      tone: "tone-icon-blue",
      dot: "bg-[#3381B1]",
    },
    {
      label: t.landing.stats.notes,
      value: "8",
      icon: NotebookPen,
      cardTone: "tone-card-gold",
      tone: "tone-icon-gold",
      dot: "bg-[#F3BC3C]",
    },
    {
      label: t.landing.stats.running,
      value: "29.7 km",
      icon: Route,
      cardTone: "tone-card-orange",
      tone: "tone-icon-orange",
      dot: "bg-[#F18846]",
    },
    {
      label: t.landing.stats.bills,
      value: "4",
      icon: CalendarClock,
      cardTone: "tone-card-charcoal",
      tone: "tone-icon-charcoal",
      dot: "bg-[#374756]",
    },
  ];
  const features = [
    {
      title: t.landing.features.items.title,
      text: t.landing.features.items.text,
      href: "/items",
      metric: "24 items",
      note: "Low stock: 5",
      icon: Package,
      cardTone: "tone-card-blue",
      tone: "tone-icon-blue",
    },
    {
      title: t.landing.features.notes.title,
      text: t.landing.features.notes.text,
      href: "/notes",
      metric: "8 notes",
      note: "2 updated",
      icon: NotebookPen,
      cardTone: "tone-card-gold",
      tone: "tone-icon-gold",
    },
    {
      title: t.landing.features.running.title,
      text: t.landing.features.running.text,
      href: "/running",
      metric: "29.7 km",
      note: "This year",
      icon: Dumbbell,
      cardTone: "tone-card-orange",
      tone: "tone-icon-orange",
    },
    {
      title: t.landing.features.bills.title,
      text: t.landing.features.bills.text,
      href: "/bills",
      metric: "4 bills",
      note: "2 unpaid",
      icon: CalendarClock,
      cardTone: "tone-card-charcoal",
      tone: "tone-icon-charcoal",
    },
  ];

  return (
    <main className="app-page">
      <nav className="sticky top-0 z-20 border-b border-[var(--app-border)] bg-[var(--app-surface)]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-3 text-lg font-bold text-[var(--app-primary)]"
          >
            <span className="grid size-10 place-items-center rounded-lg bg-[#0C2C5B] text-sm font-black text-white">
              IB
            </span>
            InventoryBox
          </Link>

          <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
            <LanguageToggle currentLocale={locale} />
            <ThemeToggle />
            <Link
              href="/login"
              className="app-primary-action inline-flex h-10 items-center rounded-xl px-4 font-bold transition hover:-translate-y-0.5"
            >
              {t.landing.login}
            </Link>
          </div>
        </div>
      </nav>

      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:py-16">
        <div>
          <p className="inline-flex items-center gap-2 text-sm font-bold text-[var(--app-secondary)]">
            <Sparkles className="size-4" aria-hidden="true" />
            {t.landing.eyebrow}
          </p>

          <h1 className="mt-4 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-[var(--app-primary)] sm:text-5xl">
            {t.landing.title}
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-8 text-[var(--app-muted)] sm:text-lg">
            {t.landing.description}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/login"
              className="app-primary-action group inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold transition hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-[#3381B1]/25"
            >
              {t.landing.loginCta}
              <ArrowRight
                className="size-4 transition group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>

            <a
              href="#preview"
              className="app-secondary-action inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold transition hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-[#3381B1]/20"
            >
              <Eye className="size-4" aria-hidden="true" />
              {t.landing.previewCta}
            </a>
          </div>
        </div>

        <DashboardPreview stats={stats} />
      </section>

      <section
        id="features"
        className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:pb-20"
      >
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold text-[var(--app-secondary)]">
              {t.landing.demoEyebrow}
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--app-primary)]">
              {t.landing.featuresTitle}
            </h2>
            <p className="mt-1 text-sm text-[var(--app-muted)]">
              {t.landing.featuresDescription}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {features.map((feature) => (
            <Link
              key={feature.title}
              href={feature.href}
              className={`group rounded-2xl border p-5 shadow-[0_14px_32px_rgba(12,44,91,0.1)] transition hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(12,44,91,0.14)] ${feature.cardTone}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`grid size-10 place-items-center rounded-lg transition group-hover:scale-105 ${feature.tone}`}
                >
                  <feature.icon className="size-5" aria-hidden="true" />
                </div>
                <span className="rounded-full bg-white/55 px-2.5 py-1 text-xs font-black text-[#0C2C5B] shadow-sm ring-1 ring-white/50">
                  {feature.metric}
                </span>
              </div>
              <h3 className="mt-4 font-bold text-[var(--app-primary)]">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[var(--app-muted)]">
                {feature.text}
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-[#0C2C5B]/10 pt-3 text-xs font-bold text-[#0C2C5B]">
                <span>{feature.note}</span>
                <span className="transition group-hover:translate-x-0.5">
                  Open
                </span>
              </div>
            </Link>
          ))}
        </div>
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
    icon: typeof Package;
    cardTone: string;
    tone: string;
    dot: string;
  }>;
}) {
  return (
    <section
      id="preview"
      className="w-full overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[var(--app-surface)] shadow-[0_20px_55px_rgba(12,44,91,0.16)] lg:max-w-[42rem] lg:justify-self-end"
    >
      <div className="flex items-center justify-between bg-[#0C2C5B] px-5 py-4 text-white">
        <div>
          <p className="text-sm font-bold">Dashboard Preview</p>
          <p className="mt-0.5 text-xs font-semibold text-[#A8D3E8]">
            Live mock data
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-2 shadow-inner ring-1 ring-white/15">
          <span className="size-2.5 rounded-full bg-[#F18846] shadow-[0_0_12px_rgba(241,136,70,0.75)]" />
          <span className="size-2.5 rounded-full bg-[#F3BC3C] shadow-[0_0_12px_rgba(243,188,60,0.7)]" />
          <span className="size-2.5 rounded-full bg-[#54B4F0] shadow-[0_0_12px_rgba(84,180,240,0.7)]" />
        </div>
      </div>

      <div className="grid bg-[var(--app-surface-soft)] md:grid-cols-[104px_1fr]">
        <aside className="hidden bg-[#0C2C5B] px-3 py-5 text-white md:block">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[#A8D3E8]">
            Menu
          </p>
          <div className="mt-4 grid gap-2 text-[13px]">
            {["Dashboard", "Items", "Notes", "Running"].map((item) => (
              <div
                key={item}
                className={`rounded-lg px-3 py-2 ${
                  item === "Dashboard"
                    ? "bg-white text-[#0C2C5B] shadow-sm"
                    : "text-slate-300/90"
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
                className={`min-h-[7rem] rounded-xl border p-3.5 shadow-[0_10px_24px_rgba(12,44,91,0.08)] ${stat.cardTone}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`grid size-8 place-items-center rounded-lg shadow-[0_6px_14px_rgba(12,44,91,0.08)] ${stat.tone}`}
                  >
                    <stat.icon className="size-4" aria-hidden="true" />
                  </div>
                  <span
                    className={`mt-1 size-2.5 rounded-full shadow-[0_0_0_4px_rgba(220,230,240,0.75)] ${stat.dot}`}
                  />
                </div>
                <p className="mt-3 min-h-4 text-[10px] font-black uppercase leading-4 tracking-wide text-[#607086]">
                  {stat.label}
                </p>
                <p className="mt-1 whitespace-nowrap text-2xl font-black leading-none tracking-tight text-[#0C2C5B]">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <section className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] p-4 shadow-[0_10px_24px_rgba(12,44,91,0.07)]">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-[#0C2C5B]">
                  Year running
                </p>
                <span className="rounded-full bg-[#E8F3F8] px-2.5 py-1 text-xs font-bold text-[#3381B1]">
                  +12%
                </span>
              </div>
              <div className="mt-4 flex h-24 items-end gap-2 rounded-lg bg-[#F7FBFD] px-3 pb-3 pt-4 sm:gap-3">
                {[42, 56, 36, 68, 54, 76, 62].map((height, index) => (
                  <div
                    key={index}
                    className="w-full rounded-t bg-gradient-to-t from-[#0C2C5B] to-[#54B4F0] shadow-[0_4px_12px_rgba(51,129,177,0.2)]"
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

import Link from "next/link";
import {
  CalendarClock,
  Dumbbell,
  FileText,
  NotebookPen,
  Package,
  Plus,
  Receipt,
  Settings,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { LogoutButton } from "../../components/dashboard/logout-button";
import { LanguageToggle } from "../../components/layout/language-toggle";
import { ThemeToggle } from "../../components/layout/theme-toggle";
import { getServerDictionary } from "../../i18n/server";

const recentItems = [
  ["Facial cleanser", "Skincare", "เหลือ 1 ขวด"],
  ["Laundry detergent", "Home", "เหลือ 2 ถุง"],
  ["Notebook", "Work", "พร้อมใช้"],
];

const upcomingBills = [
  ["Internet", "1,099 THB", "Due 05 Jul"],
  ["Electricity", "820 THB", "Due 12 Jul"],
  ["iCloud", "35 THB", "Due 18 Jul"],
];

export default async function DashboardPage() {
  const { locale, t } = await getServerDictionary();
  const summaryCards = [
    {
      label: "Items",
      value: "24",
      detail: t.dashboard.summary.itemsDetail,
      accent: "bg-[#3381B1]",
      icon: Package,
      cardTone: "tone-card-blue",
      iconTone: "tone-icon-blue",
    },
    {
      label: "Notes",
      value: "8",
      detail: t.dashboard.summary.notesDetail,
      accent: "bg-[#F3BC3C]",
      icon: NotebookPen,
      cardTone: "tone-card-gold",
      iconTone: "tone-icon-gold",
    },
    {
      label: "Expenses",
      value: "3,250",
      detail: t.dashboard.summary.expensesDetail,
      accent: "bg-[#F18846]",
      icon: Wallet,
      cardTone: "tone-card-orange",
      iconTone: "tone-icon-orange",
    },
    {
      label: "Bills",
      value: "4",
      detail: t.dashboard.summary.billsDetail,
      accent: "bg-[#374756]",
      icon: CalendarClock,
      cardTone: "tone-card-charcoal",
      iconTone: "tone-icon-charcoal",
    },
  ];
  const quickLinks = [
    {
      label: "Items",
      href: "/items",
      description: t.dashboard.links.items,
      icon: Package,
      cardTone: "tone-card-blue",
      tone: "tone-icon-blue",
    },
    {
      label: "Notes",
      href: "/notes",
      description: t.dashboard.links.notes,
      icon: NotebookPen,
      cardTone: "tone-card-gold",
      tone: "tone-icon-gold",
    },
    {
      label: "Expenses",
      href: "/expenses",
      description: t.dashboard.links.expenses,
      icon: Receipt,
      cardTone: "tone-card-orange",
      tone: "tone-icon-orange",
    },
    {
      label: "Bills",
      href: "/bills",
      description: t.dashboard.links.bills,
      icon: CalendarClock,
      cardTone: "tone-card-charcoal",
      tone: "tone-icon-charcoal",
    },
    {
      label: "Running",
      href: "/running",
      description: t.dashboard.links.running,
      icon: TrendingUp,
      cardTone: "tone-card-blue",
      tone: "tone-icon-blue",
    },
    {
      label: "Workouts",
      href: "/workouts",
      description: t.dashboard.links.workouts,
      icon: Dumbbell,
      cardTone: "tone-card-gold",
      tone: "tone-icon-gold",
    },
  ];

  return (
    <main className="app-page">
      <div className="app-shell">
        {/* Top navigation */}
        <header className="app-panel flex flex-col gap-4 rounded-2xl px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#0C2C5B] text-sm font-black text-white shadow-sm">
              IB
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-950">
                {t.app.name}
              </p>
              <p className="text-xs text-slate-500">{t.app.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageToggle currentLocale={locale} />
            <ThemeToggle />
            <Link
              href="/settings"
              className="app-secondary-action inline-flex h-10 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition hover:-translate-y-0.5"
            >
              <Settings className="size-4" aria-hidden="true" />
              {t.common.settings}
            </Link>
            <LogoutButton
              label={t.common.logout}
              pendingLabel={t.common.loggingOut}
            />
          </div>
        </header>

        {/* Page heading */}
        <section className="relative overflow-hidden rounded-2xl border border-[#173E73] bg-[#0C2C5B] px-5 py-6 text-white shadow-[0_18px_40px_rgba(12,44,91,0.18)] sm:px-6 lg:px-8 lg:py-8">
          <div className="pointer-events-none absolute -right-16 -top-16 size-52 rounded-full bg-[#3381B1]/25 blur-3xl" />
          <div className="pointer-events-none absolute bottom-0 right-24 size-40 rounded-full bg-[#F3BC3C]/12 blur-2xl" />
          <div className="relative grid gap-6 lg:grid-cols-[1fr_360px] lg:items-center">
            <div>
              <p className="inline-flex items-center gap-2 text-sm font-medium text-[#A8D3E8]">
                <Sparkles className="size-4" aria-hidden="true" />
                {t.dashboard.today}
              </p>
              <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight sm:text-4xl">
                {t.dashboard.title}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                {t.dashboard.description}
              </p>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/items"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#F3BC3C] px-5 text-sm font-bold text-[#0C2C5B] shadow-[0_8px_18px_rgba(243,188,60,0.18)] transition hover:-translate-y-0.5 hover:bg-[#F4C85A] sm:w-auto"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  {t.dashboard.addItem}
                </Link>
                <Link
                  href="/expenses"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/35 bg-white/20 px-5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(0,0,0,0.12)] backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/25 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/25 sm:w-auto"
                >
                  <Receipt className="size-4" aria-hidden="true" />
                  Expenses
                </Link>
              </div>
            </div>

            <div className="rounded-xl border border-white/15 bg-white/[0.08] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.08)] backdrop-blur">
              <div className="flex items-center justify-between">
                <p className="inline-flex items-center gap-2 text-sm font-bold">
                  <Target className="size-4 text-[#A8D3E8]" aria-hidden="true" />
                  {t.dashboard.todayFocus}
                </p>
                <span className="rounded-full bg-[#F3BC3C]/15 px-2.5 py-1 text-xs font-bold text-[#F3BC3C]">
                  Live mock
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Summary cards */}
        <section className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
          {summaryCards.map((card) => (
            <div
              key={card.label}
              className={`rounded-2xl border p-5 shadow-[0_14px_32px_rgba(12,44,91,0.1)] transition hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(12,44,91,0.14)] ${card.cardTone}`}
            >
              <div className="flex items-center justify-between gap-4">
                <div
                  className={`grid size-10 place-items-center rounded-lg shadow-sm ${card.iconTone}`}
                >
                  <card.icon className="size-5" aria-hidden="true" />
                </div>
                <span className={`size-2.5 rounded-full ${card.accent}`} />
              </div>
              <p className="mt-4 text-sm font-medium text-slate-500">
                {card.label}
              </p>
              <p className="mt-4 text-3xl font-bold tracking-tight text-slate-950">
                {card.value}
              </p>
              <p className="mt-2 text-sm text-slate-500">{card.detail}</p>
            </div>
          ))}
        </section>

        <div className="grid gap-6 2xl:grid-cols-[1fr_340px]">
          {/* Main content */}
          <section className="grid gap-6">
            <div className="app-panel rounded-2xl p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-950">
                    {t.dashboard.quickAccess}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {t.dashboard.quickAccessDescription}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
                {quickLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`group rounded-2xl border p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(12,44,91,0.12)] ${link.cardTone}`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`grid size-11 shrink-0 place-items-center rounded-xl shadow-sm ring-1 ring-[#C8DCEB] transition group-hover:scale-105 ${link.tone}`}
                      >
                        <link.icon className="size-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-950">
                          {link.label}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {link.description}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="app-panel rounded-2xl p-5">
              <h2 className="inline-flex items-center gap-2 text-lg font-bold text-slate-950">
                <Package className="size-5 text-[#3381B1]" aria-hidden="true" />
                {t.dashboard.recentItems}
              </h2>

              <div className="mt-4 divide-y divide-slate-100">
                {recentItems.map(([name, category, status]) => (
                  <div
                    key={name}
                    className="grid gap-2 py-4 sm:grid-cols-[1fr_140px_140px] sm:items-center"
                  >
                    <p className="font-medium text-slate-950">{name}</p>
                    <p className="text-sm text-slate-500">{category}</p>
                    <p className="text-sm font-medium text-slate-700">
                      {status}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Side content */}
          <aside className="grid gap-6">
            <div className="app-panel rounded-2xl p-5">
              <h2 className="inline-flex items-center gap-2 text-lg font-bold text-slate-950">
                <CalendarClock
                  className="size-5 text-[#F18846]"
                  aria-hidden="true"
                />
                {t.dashboard.upcomingBills}
              </h2>

              <div className="mt-4 grid gap-3">
                {upcomingBills.map(([name, amount, dueDate]) => (
                  <div
                    key={name}
                    className="rounded-xl border border-[var(--app-border)] bg-[var(--app-surface-soft)] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-950">{name}</p>
                        <p className="mt-1 text-sm text-slate-500">
                          {dueDate}
                        </p>
                      </div>
                      <p className="text-sm font-bold text-slate-950">
                        {amount}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="app-panel rounded-2xl p-5">
              <p className="inline-flex items-center gap-2 text-sm font-bold text-[#0C2C5B]">
                <FileText className="size-4" aria-hidden="true" />
                {t.dashboard.nextStep}
              </p>
              <p className="mt-2 text-sm leading-6 text-[#374756]">
                {t.dashboard.nextStepDescription}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

import Link from "next/link";
import {
  CalendarClock,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
} from "lucide-react";
import { LogoutButton } from "../../components/dashboard/logout-button";
import { LanguageToggle } from "../../components/layout/language-toggle";
import { ThemeToggle } from "../../components/layout/theme-toggle";
import {
  CuteDashboardIcon,
  type CuteDashboardIconName,
} from "../../components/ui/cute-dashboard-icon";
import { getServerDictionary } from "../../i18n/server";
import { getDataBackend } from "../../lib/api/data-backend";
import { isNeonConfigured } from "../../lib/neon/config";
import {
  countNeonRecords,
  listNeonRecords,
} from "../../lib/neon/records";
import {
  billMapper,
  expenseMapper,
  itemMapper,
} from "../../lib/supabase/mappers";
import {
  countSupabaseRecords,
  listSupabaseRecords,
} from "../../lib/supabase/records";
import type { MonthlyBill } from "../../types/bill";
import type { ExpenseRecord } from "../../types/expense";
import type { PersonalItem } from "../../types/item";

export const dynamic = "force-dynamic";

type SummaryCard = {
  label: string;
  value: string;
  detail: string;
  accent: string;
  iconName: CuteDashboardIconName;
  cardTone: string;
  iconTone: string;
};

type QuickLink = {
  label: string;
  href: string;
  description: string;
  iconName: CuteDashboardIconName;
  cardTone: string;
  tone: string;
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDueDate(date: string) {
  if (!date) {
    return "-";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "2-digit",
  }).format(new Date(`${date}T00:00:00`));
}

export default async function DashboardPage() {
  const { locale, t } = await getServerDictionary();
  const currentMonth = new Date().toISOString().slice(0, 7);
  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1, 1);
  const nextMonthKey = nextMonth.toISOString().slice(0, 7);
  const backend = getDataBackend();
  const useNeon =
    (backend === "neon" || backend === "auto") && isNeonConfigured();
  const countRecords = useNeon ? countNeonRecords : countSupabaseRecords;
  const listRecords = useNeon ? listNeonRecords : listSupabaseRecords;

  const [
    itemCount,
    noteCount,
    expensesThisMonthRows,
    unpaidBillCount,
    recentItems,
    upcomingBills,
  ] = await Promise.all([
    countRecords("items"),
    countRecords("notes"),
    listRecords<ExpenseRecord>("expenses", expenseMapper, {
      filters: [
        { column: "date", operator: "gte", value: `${currentMonth}-01` },
        { column: "date", operator: "lt", value: `${nextMonthKey}-01` },
      ],
    }),
    countRecords("bills", [
      { column: "status", operator: "eq", value: "unpaid" },
    ]),
    listRecords<PersonalItem>("items", itemMapper, {
      order: { column: "created_at", ascending: false },
      limit: 3,
    }),
    listRecords<MonthlyBill>("bills", billMapper, {
      filters: [{ column: "status", operator: "eq", value: "unpaid" }],
      order: { column: "due_date", ascending: true },
      limit: 3,
    }),
  ]);
  const expensesThisMonth = expensesThisMonthRows
    .reduce((sum, expense) => sum + expense.amount, 0);
  const shopBasketLabel = locale === "th" ? "ตะกร้าซื้อของ" : "Shop basket";
  const pendingCartLabel = locale === "th" ? "รายการรอจ่าย" : "Pending cart";
  const summaryCards: SummaryCard[] = [
    {
      label: "Items",
      value: String(itemCount),
      detail: t.dashboard.summary.itemsDetail,
      accent: "bg-[#4F8FAF]",
      iconName: "items",
      cardTone: "tone-card-blue",
      iconTone: "tone-icon-blue",
    },
    {
      label: "Notes",
      value: String(noteCount),
      detail: t.dashboard.summary.notesDetail,
      accent: "bg-[#D9AD4A]",
      iconName: "notes",
      cardTone: "tone-card-gold",
      iconTone: "tone-icon-gold",
    },
    {
      label: "Expenses",
      value: formatCurrency(expensesThisMonth),
      detail: t.dashboard.summary.expensesDetail,
      accent: "bg-[#D98A5F]",
      iconName: "expenses",
      cardTone: "tone-card-orange",
      iconTone: "tone-icon-orange",
    },
    {
      label: "Bills",
      value: String(unpaidBillCount),
      detail: t.dashboard.summary.billsDetail,
      accent: "bg-[#5F7180]",
      iconName: "bills",
      cardTone: "tone-card-charcoal",
      iconTone: "tone-icon-charcoal",
    },
  ];
  const quickLinks: QuickLink[] = [
    {
      label: "Items",
      href: "/items",
      description: t.dashboard.links.items,
      iconName: "items",
      cardTone: "tone-card-blue",
      tone: "tone-icon-blue",
    },
    {
      label: "Notes",
      href: "/notes",
      description: t.dashboard.links.notes,
      iconName: "notes",
      cardTone: "tone-card-gold",
      tone: "tone-icon-gold",
    },
    {
      label: "Expenses",
      href: "/expenses",
      description: t.dashboard.links.expenses,
      iconName: "expenses",
      cardTone: "tone-card-orange",
      tone: "tone-icon-orange",
    },
    {
      label: "Bills",
      href: "/bills",
      description: t.dashboard.links.bills,
      iconName: "bills",
      cardTone: "tone-card-charcoal",
      tone: "tone-icon-charcoal",
    },
    {
      label: "Running",
      href: "/running",
      description: t.dashboard.links.running,
      iconName: "running",
      cardTone: "tone-card-blue",
      tone: "tone-icon-blue",
    },
    {
      label: "Workouts",
      href: "/workouts",
      description: t.dashboard.links.workouts,
      iconName: "workouts",
      cardTone: "tone-card-gold",
      tone: "tone-icon-gold",
    },
  ];

  return (
    <main className="app-page">
      <div className="app-shell">
        {/* Top navigation */}
        <header className="app-panel flex flex-col gap-4 rounded-xl px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-3">
            <div className="grid size-9 shrink-0 place-items-center rounded-md bg-[#1A477A] text-xs font-black tracking-wide text-white">
              IB
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--app-text)]">
                {t.app.name}
              </p>
              <p className="text-xs text-[var(--app-muted)]">{t.app.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageToggle currentLocale={locale} />
            <ThemeToggle />
            <Link
              href="/settings"
              className="app-secondary-action inline-flex h-10 items-center gap-2 rounded-md px-3.5 py-2 text-sm font-semibold transition"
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

        {/* Primary actions */}
        <section className="app-panel grid gap-4 rounded-xl p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--app-accent)]">
              InventoryBox
            </p>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-[var(--app-text)] sm:text-2xl">
              {locale === "th" ? "แดชบอร์ดของวันนี้" : "Today dashboard"}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--app-muted)]">
              {locale === "th"
                ? "เปิดตะกร้าซื้อของ รายการรอจ่าย และรายจ่ายได้จากจุดเดียว"
                : "Open your shopping basket, pending cart, and expenses from one place."}
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <Link
              href="/items/cart"
              className="app-button-primary inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition"
            >
              <ShoppingCart className="size-4" aria-hidden="true" />
              {shopBasketLabel}
            </Link>
            <Link
              href="/items/pending"
              className="app-secondary-action inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition"
            >
              <ShoppingCart className="size-4" aria-hidden="true" />
              {pendingCartLabel}
            </Link>
            <Link
              href="/expenses"
              className="app-secondary-action inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition"
            >
              <Receipt className="size-4" aria-hidden="true" />
              Expenses
            </Link>
          </div>
        </section>

        {/* Summary cards */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {summaryCards.map((card) => (
            <div
              key={card.label}
              className={`rounded-lg border p-3.5 transition sm:p-4 ${card.cardTone}`}
            >
              <div className="flex items-center justify-between gap-1.5 sm:gap-4">
                <div
                  className={`cute-icon cute-icon-small grid size-8 place-items-center rounded-md sm:size-9 ${card.iconTone}`}
                >
                  <CuteDashboardIcon
                    name={card.iconName}
                    className="relative z-10 size-6 sm:size-7"
                  />
                </div>
                <span className={`size-2 rounded-full ${card.accent}`} />
              </div>
              <p className="mt-2 text-[11px] font-semibold leading-tight text-[var(--app-muted)] sm:mt-3 sm:text-xs">
                {card.label}
              </p>
              <p className="mt-1 text-lg font-bold tracking-tight tabular-nums text-[var(--app-text)] sm:mt-1.5 sm:text-2xl">
                {card.value}
              </p>
              <p className="mt-1 line-clamp-1 text-[11px] leading-4 text-[var(--app-muted)] sm:text-xs">
                {card.detail}
              </p>
            </div>
          ))}
        </section>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          {/* Main content */}
          <section className="grid gap-5">
            <div className="app-panel rounded-xl p-4 sm:p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-[var(--app-text)]">
                    {t.dashboard.quickAccess}
                  </h2>
                  <p className="mt-0.5 text-sm text-[var(--app-muted)]">
                    {t.dashboard.quickAccessDescription}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {quickLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`group rounded-lg border p-3.5 transition ${link.cardTone}`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`cute-icon grid size-11 shrink-0 place-items-center rounded-md ${link.tone}`}
                      >
                        <CuteDashboardIcon
                          name={link.iconName}
                          className="relative z-10 size-8"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--app-text)]">
                          {link.label}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--app-muted)] sm:text-sm">
                          {link.description}
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <div className="app-panel rounded-xl p-4 sm:p-5">
              <h2 className="inline-flex items-center gap-2 text-lg font-bold text-[var(--app-text)]">
                <span className="cute-icon cute-icon-small tone-icon-blue grid size-8 place-items-center rounded-md">
                  <Package
                    className="relative z-10 size-4"
                    aria-hidden="true"
                  />
                </span>
                {t.dashboard.recentItems}
              </h2>

              <div className="mt-4 divide-y divide-[var(--app-border)]">
                {recentItems.length > 0 ? (
                  recentItems.map((item) => (
                    <div
                      key={item.id}
                      className="grid gap-2 py-3.5 sm:grid-cols-[1fr_140px_140px] sm:items-center"
                    >
                      <p className="font-medium text-[var(--app-text)]">{item.name}</p>
                      <p className="text-sm text-[var(--app-muted)]">{item.category}</p>
                      <p className="text-sm font-medium text-[var(--app-muted)]">
                        {item.status}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-[var(--app-border)] bg-[var(--app-surface-soft)] p-4 text-sm text-[var(--app-muted)]">
                    {locale === "th"
                      ? "ยังไม่มีข้อมูลของใช้ เพิ่มรายการแรกได้จากหน้า Items"
                      : "No items yet. Add your first item from the Items page."}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Side content */}
          <aside className="grid content-start gap-5">
            <div className="app-panel rounded-xl p-4 sm:p-5">
              <h2 className="inline-flex items-center gap-2 text-lg font-bold text-[var(--app-text)]">
                <span className="cute-icon cute-icon-small tone-icon-orange grid size-8 place-items-center rounded-md">
                  <CalendarClock
                    className="relative z-10 size-4"
                    aria-hidden="true"
                  />
                </span>
                {t.dashboard.upcomingBills}
              </h2>

              <div className="mt-4 grid gap-2.5">
                {upcomingBills.length > 0 ? (
                  upcomingBills.map((bill) => (
                    <div
                      key={bill.id}
                      className="rounded-lg border border-[var(--app-border)] bg-[var(--app-surface-soft)] p-3.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-[var(--app-text)]">
                            {bill.name}
                          </p>
                          <p className="mt-1 text-xs text-[var(--app-muted)] sm:text-sm">
                            Due {formatDueDate(bill.dueDate)}
                          </p>
                        </div>
                        <p className="text-sm font-bold tabular-nums text-[var(--app-accent)]">
                          {formatCurrency(bill.amount)} THB
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-[var(--app-border)] bg-[var(--app-surface-soft)] p-4 text-sm text-[var(--app-muted)]">
                    {locale === "th"
                      ? "ยังไม่มีบิลที่ต้องจ่าย"
                      : "No unpaid bills yet."}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

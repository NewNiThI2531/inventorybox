import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  Package,
  Settings,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";
import { LogoutButton } from "../../components/dashboard/logout-button";
import { LanguageToggle } from "../../components/layout/language-toggle";
import { ThemeToggle } from "../../components/layout/theme-toggle";
import { getServerDictionary } from "../../i18n/server";
import { getDataBackend } from "../../lib/api/data-backend";
import { isNeonConfigured } from "../../lib/neon/config";
import { countNeonRecords, listNeonRecords } from "../../lib/neon/records";
import { itemMapper } from "../../lib/supabase/mappers";
import {
  countSupabaseRecords,
  listSupabaseRecords,
} from "../../lib/supabase/records";
import type { PersonalItem } from "../../types/item";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { locale, t } = await getServerDictionary();
  const isTh = locale === "th";
  const backend = getDataBackend();
  const useNeon =
    (backend === "neon" || backend === "auto") && isNeonConfigured();
  const countRecords = useNeon ? countNeonRecords : countSupabaseRecords;
  const listRecords = useNeon ? listNeonRecords : listSupabaseRecords;

  const [itemCount, pendingCartCount, recentItems] = await Promise.all([
    countRecords("items"),
    countRecords("shopping_cart_items"),
    listRecords<PersonalItem>("items", itemMapper, {
      order: { column: "created_at", ascending: false },
      limit: 6,
    }),
  ]);

  const quickLinks = [
    {
      label: isTh ? "คลังของใช้ทั้งหมด" : "All Items",
      href: "/items",
      description: isTh
        ? "ดู แก้ไข เพิ่มของใช้ รูปภาพ ราคา และบาร์โค้ด"
        : "View, add, and manage your items, photos, and barcodes",
      icon: Package,
      tone: "tone-icon-blue",
    },
    {
      label: isTh ? "ตะกร้าซื้อของ" : "Shop Basket",
      href: "/items/cart",
      description: isTh
        ? "หยิบของเข้าตะกร้าตอนเดินซื้อของ"
        : "Add items to your basket while shopping",
      icon: ShoppingCart,
      tone: "tone-icon-gold",
    },
    {
      label: isTh ? "รายการรอจ่าย" : "Pending Cart",
      href: "/items/pending",
      description: isTh
        ? "ตรวจสอบยอดและยืนยันนำของเข้าคลัง"
        : "Review pending items and checkout to inventory",
      icon: ShoppingBag,
      tone: "tone-icon-orange",
    },
    {
      label: isTh ? "รายการซื้อของ" : "Shopping List",
      href: "/items/shopping",
      description: isTh
        ? "เช็กรายการของที่ต้องซื้อเพิ่ม"
        : "Check items you need to buy next",
      icon: ClipboardList,
      tone: "tone-icon-charcoal",
    },
  ];

  return (
    <main className="app-page">
      <div className="app-shell">
        {/* Top navigation */}
        <header className="app-panel flex flex-col gap-4 rounded-lg px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-center gap-3">
            <div className="grid size-9 shrink-0 place-items-center rounded bg-[#1A477A] text-xs font-black tracking-wide text-white">
              IB
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--app-text)]">
                {t.app.name}
              </p>
              <p className="text-xs text-[var(--app-muted)]">
                {isTh ? "บันทึกของใช้ส่วนตัว" : "Personal item inventory"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageToggle currentLocale={locale} />
            <ThemeToggle />
            <Link
              href="/settings"
              className="app-secondary-action inline-flex h-9 items-center gap-2 rounded px-3.5 py-2 text-sm font-semibold transition"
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
        <section className="app-panel grid gap-4 rounded-lg border-l-4 border-l-[var(--app-primary)] p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--app-accent)]">
              InventoryBox · Items
            </p>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-[var(--app-text)] sm:text-2xl">
              {isTh ? "คลังของใช้ส่วนตัว" : "Personal Items"}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--app-muted)]">
              {isTh
                ? "จัดการของใช้ทั้งหมด ตะกร้าซื้อของ และรายการรอจ่ายได้จากจุดเดียว"
                : "Manage all your saved items, shopping basket, and pending cart from one place."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/items"
              className="app-button-primary inline-flex h-10 items-center justify-center gap-2 rounded px-4 text-sm font-semibold transition"
            >
              <Package className="size-4" aria-hidden="true" />
              {isTh ? "เปิดคลังของใช้" : "Open Items"}
            </Link>
            <Link
              href="/items/cart"
              className="app-secondary-action inline-flex h-10 items-center justify-center gap-2 rounded px-4 text-sm font-semibold transition"
            >
              <ShoppingCart className="size-4" aria-hidden="true" />
              {isTh ? "ตะกร้าซื้อของ" : "Shop Basket"}
            </Link>
            <Link
              href="/items/pending"
              className="app-secondary-action inline-flex h-10 items-center justify-center gap-2 rounded px-4 text-sm font-semibold transition"
            >
              <ShoppingBag className="size-4" aria-hidden="true" />
              {isTh ? "รายการรอจ่าย" : "Pending Cart"}
              {pendingCartCount > 0 ? (
                <span className="rounded-sm bg-[var(--app-accent)] px-1.5 py-0.5 text-xs font-bold tabular-nums text-white">
                  {pendingCartCount}
                </span>
              ) : null}
            </Link>
          </div>
        </section>

        {/* Summary cards */}
        <section className="grid grid-cols-2 gap-3">
          <Link
            href="/items"
            className="app-panel rounded-lg border-t-2 border-t-[var(--app-signal-info)] p-4 transition hover:border-[var(--app-border-strong)]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="cute-icon tone-icon-blue grid size-9 place-items-center rounded">
                <Package className="size-4" aria-hidden="true" />
              </span>
              <span className="size-2 rounded-full bg-[var(--app-signal-info)]" />
            </div>
            <p className="mt-3 text-xs font-semibold text-[var(--app-muted)]">
              {isTh ? "ของใช้ทั้งหมด" : "Total Items"}
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums text-[var(--app-text)]">
              {itemCount}
            </p>
            <p className="mt-1 text-xs text-[var(--app-muted)]">
              {t.dashboard.summary.itemsDetail}
            </p>
          </Link>

          <Link
            href="/items/pending"
            className="app-panel rounded-lg border-t-2 border-t-[var(--app-accent)] p-4 transition hover:border-[var(--app-border-strong)]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="cute-icon tone-icon-orange grid size-9 place-items-center rounded">
                <ShoppingBag className="size-4" aria-hidden="true" />
              </span>
              <span className="size-2 rounded-full bg-[var(--app-accent)]" />
            </div>
            <p className="mt-3 text-xs font-semibold text-[var(--app-muted)]">
              {isTh ? "รายการรอจ่าย" : "Pending Cart"}
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums text-[var(--app-text)]">
              {pendingCartCount}
            </p>
            <p className="mt-1 text-xs text-[var(--app-muted)]">
              {isTh ? "รายการที่รอยืนยันเข้าคลัง" : "Waiting to checkout"}
            </p>
          </Link>
        </section>

        {/* Quick access */}
        <section className="app-panel rounded-lg p-4 sm:p-5">
          <div>
            <h2 className="text-lg font-bold text-[var(--app-text)]">
              {t.dashboard.quickAccess}
            </h2>
            <p className="mt-0.5 text-sm text-[var(--app-muted)]">
              {isTh ? "เลือกโหมดจัดการของใช้ที่ต้องการ" : "Choose an item workspace"}
            </p>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {quickLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="app-soft-panel group rounded-md p-4 transition hover:border-[var(--app-border-strong)] hover:bg-[var(--app-surface-muted)]"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`cute-icon grid size-10 shrink-0 place-items-center rounded ${link.tone}`}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[var(--app-text)]">
                        {link.label}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--app-muted)] sm:text-sm">
                        {link.description}
                      </p>
                    </div>
                    <ArrowRight
                      className="size-4 shrink-0 text-[var(--app-muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--app-text)]"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Recent items */}
        <section className="app-panel rounded-lg p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="inline-flex items-center gap-2 text-lg font-bold text-[var(--app-text)]">
              <span className="cute-icon tone-icon-blue grid size-8 place-items-center rounded">
                <Package className="size-4" aria-hidden="true" />
              </span>
              {t.dashboard.recentItems}
            </h2>
            <Link
              href="/items"
              className="text-sm font-semibold text-[var(--app-primary)] hover:underline"
            >
              {isTh ? "ดูทั้งหมด" : "View all"}
            </Link>
          </div>

          <div className="mt-4 divide-y divide-[var(--app-border)] rounded-md border border-[var(--app-border)] bg-[var(--app-surface-soft)] px-4">
            {recentItems.length > 0 ? (
              recentItems.map((item) => (
                <Link
                  key={item.id}
                  href="/items"
                  className="grid gap-1.5 py-3.5 transition hover:opacity-80 sm:grid-cols-[1fr_140px_120px] sm:items-center"
                >
                  <p className="font-medium text-[var(--app-text)]">{item.name}</p>
                  <p className="text-sm text-[var(--app-muted)]">{item.category}</p>
                  <p className="text-sm font-medium text-[var(--app-muted)]">
                    {item.status || "-"}
                  </p>
                </Link>
              ))
            ) : (
              <div className="py-4 text-sm text-[var(--app-muted)]">
                {isTh
                  ? "ยังไม่มีข้อมูลของใช้ เพิ่มรายการแรกได้จากหน้าคลังของใช้"
                  : "No items yet. Add your first item from the Items page."}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

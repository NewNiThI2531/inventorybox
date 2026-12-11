import Link from "next/link";
import { ArrowRight, Package, ShoppingBag, ShoppingCart, Sparkles } from "lucide-react";
import { LanguageToggle } from "../components/layout/language-toggle";
import { ThemeToggle } from "../components/layout/theme-toggle";
import { getServerDictionary } from "../i18n/server";

export default async function HomePage() {
  const { locale, t } = await getServerDictionary();
  const isTh = locale === "th";

  const previewStats = [
    {
      label: isTh ? "ของใช้ทั้งหมด" : "Total items",
      value: "13",
      tone: "tone-icon-blue",
      dot: "bg-[#4F8FAF]",
      icon: Package,
    },
    {
      label: isTh ? "ตะกร้าซื้อของ" : "Shop basket",
      value: "0",
      tone: "tone-icon-gold",
      dot: "bg-[#D9AD4A]",
      icon: ShoppingCart,
    },
    {
      label: isTh ? "รายการรอจ่าย" : "Pending cart",
      value: "0",
      tone: "tone-icon-orange",
      dot: "bg-[#D98A5F]",
      icon: ShoppingBag,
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

      <section className="mx-auto grid min-h-[calc(100svh-4.5rem)] max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:py-14">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--app-accent)]">
            <Sparkles className="size-3.5" aria-hidden="true" />
            {isTh ? "ระบบบันทึกของใช้ส่วนตัว" : "Personal Item Inventory"}
          </p>

          <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-tight tracking-tight text-[var(--app-text)] sm:text-5xl">
            {isTh
              ? "บันทึกของใช้และรายการซื้อของ ครบจบในที่เดียว"
              : "Track your everyday items and shopping list in one place"}
          </h1>

          <p className="mt-5 max-w-xl text-base leading-8 text-[var(--app-muted)] sm:text-lg">
            {isTh
              ? "เก็บรูปภาพ ราคา บาร์โค้ด หมวดหมู่ และตะกร้าซื้อของส่วนตัวไว้ดูได้ทุกที่ทุกเวลา"
              : "Keep photos, prices, barcodes, categories, and your shopping basket organized in a calm private workspace."}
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

        <section
          id="preview"
          className="w-full overflow-hidden rounded-xl border border-[var(--app-border)] bg-[var(--app-surface)] shadow-[var(--app-shadow-strong)] lg:max-w-[40rem] lg:justify-self-end"
        >
          <div className="flex items-center justify-between bg-[#162336] px-5 py-3.5 text-white">
            <div>
              <p className="text-sm font-semibold">InventoryBox</p>
              <p className="mt-0.5 text-xs text-slate-300">
                {isTh ? "ตัวอย่างพื้นที่บันทึกของใช้" : "Private items workspace"}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-white/30" />
              <span className="size-2 rounded-full bg-white/30" />
              <span className="size-2 rounded-full bg-white/30" />
            </div>
          </div>

          <div className="grid bg-[var(--app-surface-soft)] md:grid-cols-[120px_1fr]">
            <aside className="hidden bg-[#162336] px-3 py-5 text-white md:block">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Menu
              </p>
              <div className="mt-4 grid gap-1.5 text-[13px]">
                {["Items", "Shop Basket", "Pending Cart", "Shopping List"].map(
                  (item) => (
                    <div
                      key={item}
                      className={`rounded-md px-3 py-2 ${
                        item === "Items"
                          ? "bg-white/15 font-semibold text-white"
                          : "text-slate-300"
                      }`}
                    >
                      {item}
                    </div>
                  )
                )}
              </div>
            </aside>

            <div className="p-4 sm:p-5">
              <div className="grid gap-3 sm:grid-cols-3">
                {previewStats.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div
                      key={stat.label}
                      className="rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className={`cute-icon grid size-9 place-items-center rounded-md ${stat.tone}`}
                        >
                          <Icon className="size-4" aria-hidden="true" />
                        </div>
                        <span className={`mt-1 size-2 rounded-full ${stat.dot}`} />
                      </div>
                      <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-[var(--app-muted)]">
                        {stat.label}
                      </p>
                      <p className="mt-1 text-2xl font-bold leading-none tabular-nums text-[var(--app-text)]">
                        {stat.value}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-[var(--app-text)]">
                    {isTh ? "พร้อมใช้งานกับของใช้ของคุณ" : "Ready for your items"}
                  </p>
                  <span className="rounded-md bg-[var(--app-signal-info-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--app-signal-info)]">
                    Items Only
                  </span>
                </div>
                <p className="mt-2 text-xs leading-6 text-[var(--app-muted)]">
                  {isTh
                    ? "เพิ่มรายการ สแกนบาร์โค้ด อัปโหลดรูป และจัดการตะกร้าซื้อของได้ทันทีหลังเข้าสู่ระบบ"
                    : "Add items, scan barcodes, upload photos, and manage your shopping basket right after signing in."}
                </p>
              </div>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}
